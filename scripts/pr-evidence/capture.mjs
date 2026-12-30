/** Photograph local builds and compose one BEFORE and AFTER picture per change. */
import { SKIP_SELECTOR, describeBlocks } from "./changes.mjs";
import { SRCSET_CANDIDATE } from "./css.mjs";

export const VIEWPORTS = [
  { name: "phone", width: 375, height: 812 },
  { name: "desktop", width: 1280, height: 800 },
];
// WHY: these differ between two captures for reasons that are not the PR.
// The cookie banner and sticky bar depend on consent and scroll state, the
// Instagram reel embeds are third-party widgets that finish loading at random
// (the first smoke test, live site against itself, reported them as changes),
// and the grain and cursor layers would force a looser pixel threshold.
const HIDDEN_SELECTORS =
  "#cookie-banner, #sticky-cta, .reel-embed, iframe, .grain-overlay, .cursor, .cursor-ring";

/**
 * WHY a hard guard: every request to the live site or a Vercel preview counts
 * against the monthly CDN request quota. The first version of this job opened
 * about 640 pages on both of them per push and used 375,000 of the 1,000,000
 * free requests in one day. Both sides are now builds served on this machine,
 * and this check makes that impossible to undo by a wrong environment value.
 */
export function assertLocalUrl(url) {
  const { hostname } = new URL(url);
  if (hostname !== "127.0.0.1" && hostname !== "localhost") {
    throw new Error(
      `${url} is not a local address; screenshots must never load the live site or a Vercel preview`,
    );
  }
}

/** A 404 means "this page does not exist on that side"; anything else non-OK is a real failure. */
export function classifyStatus(status) {
  if (status >= 200 && status < 300) return "ok";
  if (status === 404) return "missing";
  return "error";
}

/**
 * WHY retries: one slow network-idle wait would otherwise throw away the whole
 * run. Only timeouts retry; a wrong status is a real failure.
 */
export async function capture(browser, viewport, url, route, options = {}) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await captureOnce(browser, viewport, url, route, options);
    } catch (error) {
      if (attempt >= 3 || !/Timeout/i.test(String(error))) throw error;
    }
  }
}

// Properties that paint. Computed sizes and side margins follow the content, so
// only the declared limits are compared.
export const STYLE_PROPERTIES =
  "color background-color background-image font-family font-size font-weight font-style line-height letter-spacing text-transform text-decoration text-align border-top border-right border-bottom border-left border-radius box-shadow opacity visibility display padding margin-top margin-bottom order z-index text-shadow outline-style outline-width outline-color clip-path transform filter object-fit object-position row-gap column-gap flex-direction flex-wrap justify-content align-items position max-width min-height aspect-ratio background-position background-size background-repeat".split(
    " ",
  );

/**
 * Runs before the page's own scripts and marks what the markup comparison does
 * not count: elements skipped in the built HTML and elements scripts add later.
 * WHY: change paths are child positions in that HTML. A script that reveals a
 * [hidden] element, or CSS that shows one, would otherwise shift every sibling.
 */
export function stampExtras(skip) {
  // Wrappers a browser adds by itself, so they are never in the source tags.
  const implied = /^(HTML|HEAD|BODY|TBODY|COLGROUP)$/;
  // WHY a test for these two: a script can write them too. The browser's own
  // paragraph (from a stray </p>) is empty, and its own row holds source cells.
  const repaired = (el) => {
    if (el.tagName === "P") return !el.hasChildNodes();
    if (el.tagName === "TR") {
      return Boolean(el.firstElementChild?.hasAttribute("data-pr-src"));
    }
    return implied.test(el.tagName);
  };
  const seen = new WeakSet();
  let parsed = false;
  const stamp = (records) => {
    for (const { addedNodes } of records) {
      for (const node of addedNodes) {
        if (node.nodeType !== 1) continue;
        for (const el of [node, ...node.querySelectorAll("*")]) {
          if (seen.has(el)) continue;
          seen.add(el);
          // WHY the source mark too: a classic script inserts while the page is
          // still parsing, so timing alone counted its elements as markup.
          // Ignored when the page was not marked at all.
          const unsourced =
            document.documentElement.hasAttribute("data-pr-src") &&
            !el.hasAttribute("data-pr-src") &&
            !repaired(el);
          const added = parsed || unsourced;
          if (added) el.setAttribute("data-pr-added", "");
          if (added || el.matches(skip)) el.setAttribute("data-pr-extra", "");
        }
      }
    }
  };
  const observer = new MutationObserver(stamp);
  observer.observe(document, { childList: true, subtree: true });
  // WHY here: this fires when parsing ends and before any module script runs.
  document.addEventListener(
    "readystatechange",
    () => {
      stamp(observer.takeRecords());
      parsed = true;
    },
    { once: true },
  );
}

// Comments, then raw text elements (only their opening tag counts), then tags.
// WHY no "<" outside quotes and "|$" on unclosed forms: a broken page tail made
// every "<" rescan the rest of the file, which stalls all captures.
const SOURCE_TAG =
  /<!--(?:>|->|[\s\S]*?(?:-->|--!>|$))|<(script|style|noscript|textarea|title|iframe|noembed|noframes|xmp)(?=[\s/>])([^'"<>]*(?:(?:"[^"]*"|'[^']*')[^'"<>]*)*)>([\s\S]*?(?:<\/\1\s*>|$))|<([a-zA-Z][^\s/<>]*)([^'"<>]*(?:(?:"[^"]*"|'[^']*')[^'"<>]*)*)>|<\/(main|template|select)(?=[\s/>])[^<>]*>/gi;

/** Mark every element written in the page source, so stampExtras can tell. */
export function stampSource(html) {
  // Answers inside <main> are numbered as written, from 0: a script may reorder
  // or remove some before openAnswers runs.
  let answers = 0;
  // WHY counted tag by tag: "<main" in a script or comment opens nothing, and
  // details kept in a <template> are not on the page.
  const open = { main: 0, template: 0, select: 0 };
  // WHY noted here: "<html>" in a comment or script is not the root tag.
  let root = false;
  const marked = html.replace(
    SOURCE_TAG,
    (all, raw, rawRest, body, tag, rest, closed) => {
      if (raw) return `<${raw} data-pr-src=""${rawRest}>${body}`;
      // WHY clamped: a stray closing tag closes nothing in a browser.
      const count = (name, by) => {
        if (name === "main" && open.template > 0) return;
        open[name] = Math.max(0, open[name] + by);
      };
      if (closed) count(closed.toLowerCase(), -1);
      if (tag) {
        const name = tag.toLowerCase();
        root ||= name === "html";
        if (name in open) count(name, 1);
        const asked =
          name === "details" && open.main > 0 && !open.template && !open.select;
        const number = asked ? ` data-pr-answer="${answers++}"` : "";
        return `<${tag} data-pr-src=""${number}${rest}>`;
      }
      return all;
    },
  );
  if (root) return marked;
  // WHY added: the tag is optional, and stampExtras reads the mark from it.
  return marked.replace(
    /^(\s*(?:<!--[\s\S]*?-->\s*)*(?:<!doctype[^>]*>)?)/i,
    '$1<html data-pr-src="">',
  );
}

/**
 * Open every FAQ answer. WHY the toggle listener: the site's accordions close
 * the other answers when one opens, which left every answer shut again.
 */
export function openAnswers(keep = []) {
  document.addEventListener(
    "toggle",
    (event) => event.stopImmediatePropagation(),
    true,
  );
  // WHY by the number written in the source: the question may be reworded by the
  // same change, or missing.
  for (const details of document.querySelectorAll("main details")) {
    details.removeAttribute("name");
    // WHY some are left alone: where the change is which answer starts open,
    // that one keeps its own state and every other answer still opens. A
    // script's own answer has no number.
    const at = details.getAttribute("data-pr-answer");
    if (at === null || !keep.includes(Number(at))) details.open = true;
  }
}

/** Where every block and its visible elements sit on the rendered page. */
async function measureBlocks(page, whole) {
  return page.evaluate(
    `(() => {
      const skip = ${JSON.stringify(SKIP_SELECTOR)};
      const describe = ${describeBlocks.toString()};
      // WHY: CSS can show an element that carries [hidden]. Only the ones that
      // really paint nothing are left out here.
      for (const el of document.querySelectorAll("[hidden]")) {
        if (!el.checkVisibility()) el.setAttribute("data-pr-unrendered", "");
      }
      const shownSkip = skip.replace("[hidden]", "[data-pr-unrendered]");
      // Clipped to what is on screen: a closed accordion's answer has a size
      // of its own but paints nothing.
      const rect = (el) => {
        const r = el.getBoundingClientRect();
        let [left, top, right, bottom] = [r.left, r.top, r.right, r.bottom];
        for (let up = el.parentElement; up && up !== document.body; up = up.parentElement) {
          const style = getComputedStyle(up);
          const box = up.getBoundingClientRect();
          if (style.overflowX !== "visible") {
            left = Math.max(left, box.left);
            right = Math.min(right, box.right);
          }
          if (style.overflowY !== "visible") {
            top = Math.max(top, box.top);
            bottom = Math.min(bottom, box.bottom);
          }
        }
        const shown = el.checkVisibility({ checkOpacity: false, checkVisibilityCSS: true });
        return {
          x: left + window.scrollX,
          y: top + window.scrollY,
          width: Math.max(0, right - left),
          height: shown ? Math.max(0, bottom - top) : 0,
        };
      };
      // WHY the strict ordinals are kept: the markup comparison never lists
      // [hidden] elements, and its references must still find their blocks.
      const strict = new Map(describe(document, "[data-pr-extra]", ${Boolean(whole)}).map((b) => [b.element, b.ordinal]));
      let extra = 1000;
      const found = describe(document, shownSkip, ${Boolean(whole)}).map((b) => ({
        ...b,
        ordinal: strict.get(b.element) ?? extra++,
      }));
      return found.map(({ key, ordinal, label, element }) => {
        // Addresses lose the build's port and file hash, which always differ.
        const styleOf = (el) => {
          const values = (computed) =>
            ${JSON.stringify(STYLE_PROPERTIES)}
              .map((name) => computed.getPropertyValue(name));
          // A ::before or ::after paints too, and only when it has content.
          const pseudo = ["::before", "::after"].flatMap((which) => {
            const computed = getComputedStyle(el, which);
            const content = computed.content;
            return content === "none" || content === "normal"
              ? []
              : [which, content, ...values(computed)];
          });
          return [...values(getComputedStyle(el)), ...pseudo]
            .join("\\n")
            .split(location.origin).join("")
            .replace(/(\\/_astro\\/[^"')]*?)\\.[A-Za-z0-9_-]{8}(?=\\.[a-z0-9]+["')])/g, "$1");
        };
        const lines = (el) =>
          [...el.childNodes]
            .filter((n) => n.nodeType === 3 && n.textContent.trim())
            .flatMap((n) => {
              const range = document.createRange();
              range.selectNodeContents(n);
              return [...range.getClientRects()].map((r) => ({
                x: r.left + window.scrollX,
                y: r.top + window.scrollY,
                width: r.width,
                height: r.height,
              }));
            });
        // WHY resolved: a replaced file is matched by its full path.
        const address = (value) => {
          if (!URL.canParse(value, document.baseURI)) return value;
          const url = new URL(value, document.baseURI);
          return url.origin === location.origin ? url.pathname : url.href;
        };
        const sources = (el) => {
          const src = el.getAttribute("src");
          const set = (el.getAttribute("srcset") ?? "")
            .match(${SRCSET_CANDIDATE})
            ?.map((candidate) => {
              const [url, size] = candidate.split(/[\\t\\n\\f\\r ]+/);
              return [address(url), size].filter(Boolean).join(" ");
            }) ?? [""];
          const poster = el.getAttribute("poster");
          // WHY: an svg names the file it draws in href.
          const href = /^(use|image)$/.test(el.localName)
            ? (el.getAttribute("href") ?? el.getAttribute("xlink:href"))
            : null;
          return [src && address(src), poster && address(poster), href && address(href), ...set];
        };
        const tree = (el) => ({
          tag: el.tagName,
          text: el.textContent.replace(/\\s+/g, " ").trim(),
          style: styleOf(el),
          media: [el, ...el.querySelectorAll("img, source, video, use, image")]
            .flatMap(sources)
            .filter(Boolean)
            .join(" ")
            .replace(/(\\/_astro\\/[^ ]*?)\\.[A-Za-z0-9_-]{8}(?=\\.[a-z0-9]+(?:[ ?#]|$))/g, "$1"),
          // WHY: what a script types into a field is in no attribute or style.
          state: JSON.stringify(
            [el, ...el.querySelectorAll("input, textarea, select")]
              .filter(
                (c) =>
                  c.matches("input, textarea, select") &&
                  c.type !== "hidden" &&
                  // WHY not width: a zero width box can drive a drawn control.
                  c.getClientRects().length > 0,
              )
              .map((c) => [c.value, c.checked]),
          ),
          rect: rect(el),
          extra: el.hasAttribute("data-pr-extra"),
          fixed: getComputedStyle(el).position === "fixed",
          // The written offsets of a box out of the flow; "auto" stays "auto".
          insets: /^(absolute|fixed)$/.test(getComputedStyle(el).position)
            ? ["top", "right", "bottom", "left", "margin-top", "margin-right", "margin-bottom", "margin-left"]
                .map((name) => el.computedStyleMap().get(name)?.toString())
                .join(" ")
            : undefined,
          lines: lines(el),
          // An element hidden by a script still holds its place in the paths.
          children: [...el.children]
            .filter((c) => !c.matches(shownSkip) || !c.hasAttribute("data-pr-extra"))
            .map(tree),
        });
        const node = tree(element);
        // WHY: text placed outside its section's box still paints. Only words
        // and pictures count, so a decorative glow never widens a picture.
        const content = [];
        const walk = (n) => {
          // Floating bars and 1px screen reader text are not part of the box.
          if (n !== node && n.fixed) return;
          const leaf = n.children.length === 0 && (n.text || n.media);
          const seen = n.rect.width >= 2 && n.rect.height >= 2;
          if (leaf && seen && n.rect.y >= 0) content.push(n.rect);
          n.children.forEach(walk);
        };
        walk(node);
        if (node.rect.height > 0 && content.length > 0) {
          const all = [node.rect, ...content];
          const width = document.documentElement.scrollWidth;
          const left = Math.max(0, Math.min(...all.map((r) => r.x)));
          const top = Math.min(...all.map((r) => r.y));
          node.rect = {
            x: left,
            y: top,
            width: Math.min(width, Math.max(...all.map((r) => r.x + r.width))) - left,
            height: Math.max(...all.map((r) => r.y + r.height)) - top,
          };
        }
        return {
          key, ordinal, label,
          fixed: ["fixed", "sticky"].includes(getComputedStyle(element).position),
          ...node,
        };
      });
    })()`,
  );
}

/**
 * WHY walked here: a browser follows a redirect without asking the request
 * guard again, so one could leave this build. Every hop is checked first, and
 * the last answer is the one handed over, so no second chain is ever asked for.
 * Null when a hop leaves the build or the chain does not end.
 */
export async function followRedirects(route, response, from, allowed) {
  let [current, address] = [response, from];
  for (let hop = 0; hop < 10; hop += 1) {
    const { location } = current.headers();
    if (current.status() < 300 || current.status() >= 400 || !location) {
      return { response: current, address };
    }
    const next = new URL(location, address);
    if (!allowed(next)) return null;
    address = next.href;
    current = await route.fetch({ url: address, maxRedirects: 0 });
  }
  return null;
}

// WHY: the answer of a redirect's last hop is shown at the first address, so
// relative addresses on it would be read from the wrong folder.
const atAddress = (html, address) => {
  const { pathname, search, hash } = new URL(address);
  const move = `history.replaceState(null,"",${JSON.stringify(pathname + search + hash)})`;
  // WHY before the first element: a search for the head tag also found one
  // written in a comment. The parser moves this script into the head.
  return html.replace(
    /^\s*(?:(?:<!--[\s\S]*?-->|<!doctype[^>]*>)\s*)*/i,
    (lead) => `${lead}<script>${move}</script>`,
  );
};

async function captureOnce(
  browser,
  viewport,
  url,
  route,
  { keepAnswers, whole },
) {
  const context = await browser.newContext({
    viewport: { width: viewport.width, height: viewport.height },
    reducedMotion: "reduce",
  });
  const origin = new URL(url).origin;
  try {
    // WHY /api/geo blocked: the page fills the city field from the visitor's
    // IP when that call answers, and it answers at a random moment, so one
    // capture shows "New York City" and the other the placeholder. That is a
    // false difference (seen on /cities/boston), not a change by the PR.
    // WHY only this build's own origin is allowed: the pages also call Google
    // Tag Manager, Meta Pixel and PostHog. Letting them load made captures
    // differ at random and sent hundreds of needless requests from the runner.
    const allowed = (target) =>
      target.origin === origin && target.pathname !== "/api/geo";
    await context.route("**/*", async (route) => {
      const request = route.request();
      const target = new URL(request.url());
      if (!allowed(target)) return route.abort();
      try {
        let source = await route.fetch({ maxRedirects: 0 });
        let address = request.url();
        if (source.status() >= 300 && source.status() < 400) {
          // A build takes no writes, so only a read is followed.
          // WHY only pages: a fulfilled stylesheet or module keeps its first
          // address, so what it names would be read from the wrong folder, and
          // handing the redirect to the browser leaves its target unchecked.
          // A build redirects pages only.
          const last =
            request.resourceType() === "document" &&
            /^(GET|HEAD)$/.test(request.method())
              ? await followRedirects(route, source, address, allowed)
              : null;
          if (!last) {
            process.stderr.write(`${target.pathname}: redirect refused\n`);
            return await route.abort();
          }
          ({ response: source, address } = last);
        }
        // WHY by content type: an SVG in <object> is a "document" request too,
        // and marking it up as HTML broke the picture.
        const type = source.headers()["content-type"] ?? "";
        if (
          request.resourceType() !== "document" ||
          !/text\/html/i.test(type)
        ) {
          return await route.fulfill({ response: source });
        }
        const html = stampSource(await source.text());
        return await route.fulfill({
          response: source,
          body: address === request.url() ? html : atAddress(html, address),
        });
      } catch (error) {
        // WHY caught: thrown from a handler it ends the whole run. Aborting
        // fails this page's load, which is reported for this page alone.
        process.stderr.write(`${target.pathname}: ${error.message}\n`);
        return route.abort("failed").catch(() => {});
      }
    });
    await context.addInitScript(stampExtras, SKIP_SELECTOR);
    const page = await context.newPage();
    const response = await page.goto(new URL(route, url).href, {
      waitUntil: "networkidle",
    });
    const status = response?.status() ?? 0;
    // WHY: the 404 page itself answers 404 by design, so that status is the
    // expected result for it, not a missing page.
    const kind =
      route === "/404" && status === 404 ? "ok" : classifyStatus(status);
    if (kind !== "ok") {
      throw new Error(`${origin}${route} answered ${status || "nothing"}`);
    }
    await page.addStyleTag({
      // WHY canvas is only made invisible: the hero and 404 shader draws a
      // new frame on every load, which reads as a change on every run. Removing
      // it from layout would move everything under it.
      content: `${HIDDEN_SELECTORS} { display: none !important; } canvas { visibility: hidden !important; }`,
    });
    // WHY answers are opened: a reworded FAQ answer is otherwise never in a
    // picture. Not where the change is which answer starts open.
    await page.evaluate(openAnswers, keepAnswers ?? []);
    // WHY scroll the whole page first: a full-page screenshot never scrolls, so
    // sections that reveal on scroll stay blurred or blank and CSS background
    // photos further down never start loading (the sponsorship stats section
    // showed an unloaded background on the PR side).
    await page.evaluate(async () => {
      const step = Math.max(200, Math.floor(window.innerHeight / 2));
      for (let y = 0; y < document.body.scrollHeight; y += step) {
        window.scrollTo(0, y);
        await new Promise((resolve) => setTimeout(resolve, 120));
      }
      window.scrollTo(0, 0);
    });
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(500);
    // WHY eager images: full-page screenshots do not scroll, so lazy images
    // below the fold stay blank and look like differences or hide real ones.
    await page.evaluate(async () => {
      const images = [...document.querySelectorAll("img")];
      for (const img of images) img.loading = "eager";
      await Promise.all(
        images.map((img) =>
          img.complete ? undefined : img.decode().catch(() => undefined),
        ),
      );
      await document.fonts.ready;
    });
    // WHY animations disabled: the ticket cards fade in with staggered delays,
    // and a capture mid-fade reports a false difference.
    const png = await page.screenshot({
      fullPage: true,
      animations: "disabled",
    });
    return {
      png: png.toString("base64"),
      blocks: await measureBlocks(page, whole),
    };
  } finally {
    await context.close();
  }
}

export const findBlock = (blocks, ref) =>
  ref
    ? (blocks.find((b) => b.key === ref.key && b.ordinal === ref.ordinal) ??
      null)
    : null;

/** The element a child index path points at, or null when it is not there. */
export function findNode(block, path) {
  let node = block;
  for (const index of path) {
    node = node.children.filter((child) => !child.extra)[index];
    if (!node) return null;
  }
  return node;
}

/** The element a child index path points at, or the deepest one on the way. */
export function nodeAt(block, path) {
  for (let depth = path.length; depth > 0; depth -= 1) {
    const node = findNode(block, path.slice(0, depth));
    if (node) return node;
  }
  return block;
}

/**
 * The changes to frame on one side. WHY: an added element has no place in the
 * old page. Its path there points at the sibling it follows, or at the list
 * itself when it is first, and framing all of that showed unchanged rows. So
 * only the insertion point is framed, unless the side has a change of its own.
 */
export function focusable(located, absent) {
  const present = located.filter((l) => l.type !== absent);
  if (present.length > 0) return present;
  return located.map((l) => ({
    ...l,
    rect: {
      ...l.rect,
      y: l.rect.y + (l.first ? 0 : l.rect.height),
      height: 1,
    },
  }));
}

export const rectAt = (block, path) => nodeAt(block, path).rect;

// Rows compared together, and the rows either side that pick their shift.
const STRIP = 4;
const CONTEXT = 2;

/**
 * Count the pixels that differ between two equally sized RGBA blocks. `rights`
 * holds the second block read at each tried vertical shift.
 * WHY a shift per strip and not per block: text moved by a fraction of a pixel
 * rounds up in some lines and not in others, so no single shift matched and
 * every letter of an unchanged section counted as changed (/links).
 * WHY the context rows: chosen on the strip alone, a shift could slide an added
 * 1px line out of view. Self-contained: it also runs inside the page.
 */
export function differingPixels(left, rights, width, height, covered, size) {
  const { strip, context } = size;
  // The two rows at the top and at the bottom are compared on their own.
  const rim = [...new Set([0, 1, height - 2, height - 1])].filter(
    (row) => row >= 0 && row < height,
  );
  const edge = height > 4 ? 1 : 0;
  const gap = (a, i, b, j) =>
    Math.abs(a[i] - b[j]) +
    Math.abs(a[i + 1] - b[j + 1]) +
    Math.abs(a[i + 2] - b[j + 2]);
  const differs = (right, row, col) => {
    const i = (row * width + col) * 4;
    return gap(left, i, right, i) > 24 && !covered(row, col);
  };
  // WHY one shift for the rim, chosen on the rows inside it: letting each rim
  // pixel find its own neighbour hid a 1px border that became 2px. Never read
  // outside the block, where a shift slid a thin border out of view.
  // WHY two candidates past the edge: that row is outside the block, and either
  // one alone reported an unchanged block as changed.
  const partners = (row, shift) =>
    row + shift >= 0 && row + shift < height
      ? [row + shift]
      : [row, row - shift];
  const rimShift = (from, to) => {
    let chosen = 0;
    let fewest = Infinity;
    // rights[] is read at these shifts, in this order.
    [0, -1, 1].slice(0, rights.length).forEach((shift, i) => {
      let count = 0;
      for (let row = from; row < to; row += 1) {
        for (let col = 0; col < width; col += 1) {
          if (differs(rights[i], row, col)) count += 1;
        }
      }
      if (count < fewest) [chosen, fewest] = [shift, count];
    });
    return chosen;
  };
  const shifts = [
    rimShift(2, Math.min(height - 2, 2 + strip)),
    rimShift(Math.max(2, height - 2 - strip), height - 2),
  ];
  const lost = (row, col) => {
    const shift = shifts[row < 2 ? 0 : 1];
    const at = (r) => (r * width + col) * 4;
    const unmatched = (one, other, by) =>
      partners(row, by).every((r) => gap(one, at(row), other, at(r)) > 24);
    return (
      unmatched(left, rights[0], shift) || unmatched(rights[0], left, -shift)
    );
  };
  // WHY measured: the one shift lets two rows of a thicker border both match
  // the old single one. Only thin runs count, padding rounds by a pixel.
  const run = (data, from, step) => {
    let length = 1;
    const same = (row) => {
      for (let col = 0; col < width; col += 1) {
        const at = (r) => (r * width + col) * 4;
        if (gap(data, at(from), data, at(row)) > 24) return false;
      }
      return true;
    };
    while (length < 5 && length < height && same(from + step * length)) {
      length += 1;
    }
    return length;
  };
  // WHY only where both blocks start at the same fraction of a pixel: otherwise
  // the browser rounds plain padding to one row more or less.
  const thickened = (
    size.aligned === false
      ? []
      : [
          [0, 1],
          [height - 1, -1],
        ]
  ).flatMap(([from, step]) => {
    const [a, b] = [run(left, from, step), run(rights[0], from, step)];
    const alike =
      gap(left, from * width * 4, rights[0], from * width * 4) <= 24;
    return height > 8 && alike && a !== b && a <= 4 && b <= 4
      ? [from + step * Math.min(a, b)]
      : [];
  });
  let differing = 0;
  let densest = 0;
  let first = null;
  let widestRow = 0;
  const squares = new Map();
  // The passes overlap: a pixel counts once, whichever finds it first.
  // WHY a bitmap: a Set throws past 16.8 million, which one repainted section
  // of 1280 by 13,000 pixels exceeds.
  const seen = new Uint8Array(width * height);
  const rows = new Map();
  const count = (row, isDifferent) => {
    for (let col = 0; col < width; col += 1) {
      const pixel = row * width + col;
      if (seen[pixel] || !isDifferent(col)) continue;
      seen[pixel] = 1;
      differing += 1;
      rows.set(row, (rows.get(row) ?? 0) + 1);
      widestRow = Math.max(widestRow, rows.get(row));
      if (first === null || row < first) first = row;
      const square = (row >> 4) * 4096 + (col >> 4);
      const inSquare = (squares.get(square) ?? 0) + 1;
      squares.set(square, inSquare);
      densest = Math.max(densest, inSquare);
    }
  };
  for (const row of rim) {
    count(row, (col) => !covered(row, col) && lost(row, col));
  }
  for (const row of thickened) {
    // Only pixels that do differ.
    count(row, (col) => differs(rights[0], row, col));
  }
  for (let start = 2; start < height - 2; start += strip) {
    const end = Math.min(start + strip, height - 2);
    const from = Math.max(edge, start - context);
    const to = Math.min(height - edge, end + context);
    let chosen = rights[0];
    let fewest = Infinity;
    for (const right of rights) {
      let count = 0;
      for (let row = from; row < to && count < fewest; row += 1) {
        for (let col = 0; col < width; col += 1) {
          if (differs(right, row, col)) count += 1;
        }
      }
      if (count < fewest) [chosen, fewest] = [right, count];
      if (count === 0) break;
    }
    if (fewest === 0) continue;
    for (let row = start; row < end; row += 1) {
      count(row, (col) => differs(chosen, row, col));
    }
  }
  return { differing, densest, widestRow, first };
}

/**
 * For each pair of block rectangles, the first row that differs, or null when
 * they look the same. WHY per block and not per page: each side is cut out at
 * its own position, so content added higher up moves a block without marking
 * it changed.
 * WHY differences must be dense or many: the same round photo resampled after
 * moving down the page differs in scattered edge pixels (97 of them, at most
 * 20 in any 16 pixel square, on the home page hosts section). Counting any 12
 * pixels reported that unchanged section as changed. Real text and colour
 * changes fill a square; thin lines add up to hundreds.
 */
// How far a colour may fall outside what surrounds it in the other picture.
const DRIFT = 8;
// The side of one averaged square, and how far its colour may move in total.
const CELL = 8;
const AVERAGE_DRIFT = 64;
// How far the pixels of one square may sit from the other picture's on average,
// summed over the three colours.
const SPREAD_DRIFT = 96;
// How much the steps between neighbouring pixels may differ on average.
const TEXTURE_DRIFT = 96;

/**
 * The first row where two equally sized RGBA blocks hold colours the other has
 * nowhere near, or null. WHY the neighbourhood: a picture drawn a fraction of a
 * pixel lower is resampled, so its edge pixels take values between their
 * neighbours. An unchanged footer was listed for its logo. Averaging squares
 * instead let a moved stripe cancel itself out.
 * WHY squares are averaged as well: a pattern that changes only its mix of
 * colours (two dark columns in three becoming one) holds no new value near any
 * pixel. WHY pixel for pixel too: stripes turned from upright to level keep
 * both. A square passes if it fits at some offset up to a row either way.
 * WHY that test reads two rows at a time, on both sides: a picture drawn half a
 * pixel lower turns fine rows into grey, whichever side it happens on.
 * WHY steps along a row as well: that averaging turns a fine checkerboard and
 * level stripes into the same grey, and only one of them changes sideways.
 * WHY the flatter side must still change downwards: resampling blurs both
 * directions alike, so a checkerboard drawn half a pixel off is flat both ways
 * and passes. Stripes stay sharp one way. A checkerboard turned into flat grey
 * looks the same as that blur, so it is not reported.
 * `redrawn` marks pictures: their pixels skip the first test, so a changed
 * backdrop behind a see through one still shows in the squares. Only their
 * "rim", where coverage of the background changes, skips both.
 * Self-contained: it also runs inside the page.
 */
export function firstStrayRow(
  left,
  right,
  width,
  height,
  covered,
  size,
  redrawn = () => false,
) {
  const { drift, cell = 8, average = 64, spread = 96, texture = 96 } = size;
  // How far one square's colour sits from the other picture's, `dy` rows away.
  const apart = (top, start, dy) => {
    const sum = [0, 0, 0];
    let total = 0;
    // Steps sideways and downwards, on the left and on the right.
    const h = [0, 0];
    const v = [0, 0];
    let count = 0;
    const clamp = (row) => Math.min(height - 1, Math.max(0, row));
    for (let row = top; row < Math.min(height, top + cell); row += 1) {
      const above = clamp(Math.floor(row + dy));
      const below = clamp(Math.ceil(row + dy));
      for (let col = start; col < Math.min(width, start + cell); col += 1) {
        if (covered(row, col) || redrawn(row, col) === "rim") continue;
        const i = (row * width + col) * 4;
        const j = (above * width + col) * 4;
        const l = (below * width + col) * 4;
        const under = (y) =>
          y + 1 < height && !covered(y + 1, col) ? width * 4 : 0;
        const [di, dj, dl] = [under(row), under(above), under(below)];
        const next = col + 1 < width && !covered(row, col + 1) ? 4 : 0;
        for (let k = 0; k < 3; k += 1) {
          sum[k] += left[i + k] - (right[j + k] + right[l + k]) / 2;
          // WHY each row's steps apart: blending two checkerboard rows first
          // would leave none.
          h[0] += Math.abs(left[i + next + k] - left[i + k]);
          h[1] +=
            (Math.abs(right[j + next + k] - right[j + k]) +
              Math.abs(right[l + next + k] - right[l + k])) /
            2;
          v[0] += Math.abs(left[i + di + k] - left[i + k]);
          v[1] +=
            (Math.abs(right[j + dj + k] - right[j + k]) +
              Math.abs(right[l + dl + k] - right[l + k])) /
            2;
          total += Math.abs(
            (left[i + k] + left[i + di + k]) / 2 -
              (right[j + k] +
                right[j + dj + k] +
                right[l + k] +
                right[l + dl + k]) /
                4,
          );
        }
        count += 1;
      }
    }
    const mix = sum.reduce((all, n) => all + Math.abs(n), 0);
    const flat = h[0] < h[1] ? 0 : 1;
    const turned =
      Math.abs(h[0] - h[1]) > texture * count &&
      v[flat] - h[flat] > texture * count;
    return mix > average * count || total > spread * count || turned;
  };
  const shifted = () => {
    for (let top = 0; top < height; top += cell) {
      for (let start = 0; start < width; start += cell) {
        // WHY up to one row either way: a sharp edge rounds onto the next row,
        // and a picture lands between two.
        const offsets = [0, -0.5, 0.5, -1, 1];
        if (offsets.every((dy) => apart(top, start, dy))) return top;
      }
    }
    return null;
  };
  const strays = (a, b, row, col) => {
    const i = (row * width + col) * 4;
    for (let k = 0; k < 3; k += 1) {
      const value = a[i + k];
      if (Math.abs(value - b[i + k]) <= drift) continue;
      let low = 255;
      let high = 0;
      for (let y = row - 1; y <= row + 1; y += 1) {
        for (let x = col - 1; x <= col + 1; x += 1) {
          if (y < 0 || y >= height || x < 0 || x >= width) continue;
          const near = b[(y * width + x) * 4 + k];
          low = Math.min(low, near);
          high = Math.max(high, near);
        }
      }
      if (value < low - drift || value > high + drift) return true;
    }
    return false;
  };
  let count = 0;
  let first = null;
  for (let row = 0; row < height; row += 1) {
    for (let col = 0; col < width; col += 1) {
      if (covered(row, col) || redrawn(row, col)) continue;
      if (!strays(left, right, row, col) && !strays(right, left, row, col)) {
        continue;
      }
      first ??= row;
      count += 1;
      if (count === 4) return Math.min(first, shifted() ?? first);
    }
  }
  return shifted();
}

/**
 * Where a block draws a picture from a file. WHY img alone: a script can redraw
 * an SVG path or seek a video in place, and no source or file shows that.
 */
export const pictureRects = (node) =>
  /^img$/i.test(node.tag) ? [node.rect] : node.children.flatMap(pictureRects);

/**
 * Whether a page pixel is "inside" one of the pictures, on its two pixel "rim"
 * or neither. WHY no rim on a picture 4px thin: it would be all rim, and a
 * changed backdrop behind it went uncompared.
 * Self-contained: it also runs inside the page.
 */
export function pictureZone(rects, x, y) {
  const within = (r, by) =>
    x >= r.x - by &&
    x < r.x + r.width + by &&
    y >= r.y - by &&
    y < r.y + r.height + by;
  const hit = rects.find((r) => within(r, 2));
  if (!hit) return false;
  const thin = Math.min(hit.width, hit.height) <= 4;
  return within(hit, thin ? 0 : -2) ? "inside" : "rim";
}

export async function compareBlocks(canvasPage, beforePng, afterPng, pairs) {
  await canvasPage.evaluate(
    `globalThis.differingPixels = ${differingPixels.toString()}`,
  );
  await canvasPage.evaluate(
    `globalThis.firstStrayRow = ${firstStrayRow.toString()}`,
  );
  await canvasPage.evaluate(
    `globalThis.pictureZone = ${pictureZone.toString()}`,
  );
  return canvasPage.evaluate(
    async ({ a, b, pairs, size }) => {
      const load = async (data) => {
        const img = new Image();
        img.src = `data:image/png;base64,${data}`;
        await img.decode();
        const canvas = document.createElement("canvas");
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        ctx.drawImage(img, 0, 0);
        return ctx;
      };
      const [x, y] = [await load(a), await load(b)];
      const firstDifference = ({
        before,
        after,
        ignore,
        exact,
        explained,
        bordered,
        identical,
        still = [],
      }) => {
        const width = Math.round(before.width);
        const heights = [before, after].map((r) => Math.round(r.height));
        if (width !== Math.round(after.width)) return 0;
        // WHY the shared height is still compared: row 0 showed the top of a
        // tall block when the words that grew it were far below.
        const grown = Math.abs(heights[0] - heights[1]) > 1;
        // WHY one row counts for a border: a bottom border that grew by 1px
        // adds its row below everything the two have in common.
        const resized =
          (grown && !explained) || (bordered && heights[0] !== heights[1]);
        const height = grown ? Math.min(...heights) : heights[0];
        if (width < 1 || height < 1) return null;
        const at = (ctx, r, dy) =>
          ctx.getImageData(Math.round(r.x), Math.round(r.y) + dy, width, height)
            .data;
        const part = (n) => n - Math.floor(n);
        const apart = (key) => Math.abs(part(before[key]) - part(after[key]));
        // WHY not for a changed border: its extra row is the change.
        const aligned =
          bordered ||
          ["y", "height"].every(
            (key) => Math.min(apart(key), 1 - apart(key)) < 0.01,
          );
        const covered = (row, col) => {
          const pageX = Math.round(after.x) + col;
          const pageY = Math.round(after.y) + row;
          return ignore.some(
            (r) =>
              pageX >= r.x &&
              pageX < r.x + r.width &&
              pageY >= r.y &&
              pageY < r.y + r.height,
          );
        };
        if (identical && !aligned) {
          // WHY: a photo or logo drawn a fraction lower is redrawn a row off,
          // thousands of pixels apart. The block's sources and places are
          // equal, and a replaced file is found by its bytes.
          const redrawn = (row, col) =>
            globalThis.pictureZone(
              still,
              Math.round(after.x) + col,
              Math.round(after.y) + row,
            );
          return globalThis.firstStrayRow(
            at(x, before, 0),
            at(y, after, 0),
            width,
            height,
            covered,
            size,
            redrawn,
          );
        }
        const { differing, densest, widestRow, first } =
          globalThis.differingPixels(
            at(x, before, 0),
            [0, -1, 1].map((dy) => at(y, after, dy)),
            width,
            height,
            covered,
            { ...size, aligned },
          );
        // A line across half the block is a divider or border, not noise.
        const noise = exact
          ? differing < 4
          : densest < 28 && differing < 500 && widestRow < width / 2;
        // A grown block's first real difference is its new tail.
        if (noise) return resized ? height - 1 : null;
        // Nothing differs in the shared part: the change is the added tail.
        return first ?? (resized ? height - 1 : null);
      };
      return pairs.map(firstDifference);
    },
    {
      a: beforePng,
      b: afterPng,
      pairs,
      size: {
        strip: STRIP,
        context: CONTEXT,
        drift: DRIFT,
        cell: CELL,
        average: AVERAGE_DRIFT,
        spread: SPREAD_DRIFT,
        texture: TEXTURE_DRIFT,
      },
    },
  );
}

export const MAX_HEIGHT = 900;
const MIN_HEIGHT = 200;
const PAD = 60;
// WHY smaller outside the block: more shows an unchanged footer or neighbour.
const EDGE = 16;

/**
 * Make a crop `height` tall without leaving its block: downward first, then
 * upward. WHY bounded: growing past the block showed an unchanged footer.
 */
export function growCrop(crop, height, block, pageHeight = Infinity) {
  const top = block.y - EDGE;
  const bottom = block.y + block.height + EDGE;
  const to = Math.min(bottom, Math.max(crop.to, crop.from + height));
  const from = Math.max(top, Math.min(crop.from, to - height));
  return {
    from: Math.max(0, Math.round(from)),
    to: Math.min(pageHeight, Math.round(to)),
  };
}

// Changes further apart than this do not belong in one picture.
const CLUSTER_GAP = 300;

/** The topmost changes that sit close together. */
export function firstCluster(rects) {
  const sorted = [...rects].sort((a, b) => a.y - b.y);
  let end = -Infinity;
  return sorted.filter((r, i) => {
    if (i > 0 && r.y > end + CLUSTER_GAP) return false;
    end = Math.max(end, r.y + r.height);
    return true;
  });
}

const SNAP = 120;

/** Move a crop's edges off the middle of a line of text or a small element. */
export function snapCrop(tree, crop) {
  const boxes = [];
  const walk = (node) => {
    for (const { y, height } of [node.rect, ...(node.lines ?? [])]) {
      if (height > 0 && height <= SNAP) boxes.push([y, y + height]);
    }
    node.children.forEach(walk);
  };
  walk(tree);
  const cut = (edge) => boxes.find(([top, end]) => top < edge && end > edge);
  let { from, to } = crop;
  // WHY repeated: moving an edge can land it inside the next element.
  for (let pass = 0; pass < 5; pass += 1) {
    const [above, below] = [cut(from), cut(to)];
    if (!above && !below) break;
    if (above) from = Math.max(0, Math.round(above[0] - 4));
    if (below) to = Math.round(below[1] + 4);
  }
  if (to - from > MAX_HEIGHT) {
    to = from + MAX_HEIGHT;
    // Repeated: the line above the one just avoided can sit on the new edge.
    for (let last = cut(to); last && last[0] - 4 > from; last = cut(to)) {
      to = Math.round(last[0] - 4);
    }
  }
  return { from, to };
}

/**
 * The slice of the page to show for one side: around the changed elements,
 * never taller than MAX_HEIGHT, never far outside the block.
 */
export function cropRegion(blockRect, changeRects, pageHeight) {
  const top = blockRect.y - EDGE;
  const bottom = blockRect.y + blockRect.height + EDGE;
  let from = top;
  let to = bottom;
  if (changeRects.length > 0) {
    from = Math.max(top, Math.min(...changeRects.map((r) => r.y)) - PAD);
    to = Math.min(
      bottom,
      Math.max(...changeRects.map((r) => r.y + r.height)) + PAD,
    );
  }
  to = Math.min(to, from + MAX_HEIGHT);
  return growCrop({ from, to }, MIN_HEIGHT, blockRect, pageHeight);
}

/**
 * Draw BEFORE and AFTER into one labelled picture, with the changed elements
 * outlined. Phone sides sit next to each other, desktop sides are stacked.
 */
export async function compose(canvasPage, { sides, stacked, maxBytes }) {
  return canvasPage.evaluate(
    async ({ sides, stacked, maxHeight, maxBytes }) => {
      const images = [];
      for (const side of sides) {
        let img = null;
        if (side.png) {
          img = new Image();
          img.src = `data:image/png;base64,${side.png}`;
          await img.decode();
        }
        images.push(img);
      }
      const LABEL = 32;
      const GAP = 16;
      const sizes = sides.map((side, i) => ({
        width: images[i]?.width ?? 0,
        height: images[i]
          ? Math.min(maxHeight, Math.min(side.to, images[i].height) - side.from)
          : 0,
      }));
      const shown = sizes.filter((s) => s.width > 0);
      const widest = Math.max(...shown.map((s) => s.width));
      const tallest = Math.max(...shown.map((s) => s.height));
      const canvas = document.createElement("canvas");
      canvas.width = stacked ? widest : shown.length * (widest + GAP) - GAP;
      canvas.height = stacked
        ? shown.reduce(
            (sum, s) => sum + s.height + LABEL,
            GAP * (shown.length - 1),
          )
        : tallest + LABEL;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#d0d0d0";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      let x = 0;
      let y = 0;
      sides.forEach((side, i) => {
        const img = images[i];
        if (!img) return;
        const { height } = sizes[i];
        ctx.fillStyle = "#111111";
        ctx.fillRect(x, y, widest, LABEL);
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 18px sans-serif";
        ctx.fillText(side.label, x + 12, y + 22);
        ctx.drawImage(
          img,
          0,
          side.from,
          img.width,
          height,
          x,
          y + LABEL,
          img.width,
          height,
        );
        ctx.strokeStyle = "#ff00aa";
        ctx.lineWidth = 3;
        for (const r of side.outlines) {
          const top = Math.max(r.y, side.from);
          const bottom = Math.min(r.y + r.height, side.from + height);
          if (bottom <= top || r.height > height * 0.9) continue;
          // Drawn outside the element so the line never covers its letters.
          const left = Math.max(1, r.x - 4);
          ctx.strokeRect(
            x + left,
            y + LABEL + top - side.from - 3,
            Math.min(img.width - 1, r.x + r.width + 4) - left,
            bottom - top + 6,
          );
        }
        if (stacked) y += height + LABEL + GAP;
        else x += widest + GAP;
      });
      // WHY shrunk and not rejected: the publisher refuses an oversized file,
      // and one noisy photo would then fail the whole run.
      let out = canvas;
      let data = out.toDataURL("image/png").split(",")[1];
      while (maxBytes && (data.length * 3) / 4 > maxBytes && out.width > 100) {
        const small = document.createElement("canvas");
        small.width = Math.round(out.width * 0.75);
        small.height = Math.round(out.height * 0.75);
        small.getContext("2d").drawImage(out, 0, 0, small.width, small.height);
        out = small;
        data = out.toDataURL("image/png").split(",")[1];
      }
      return data;
    },
    { sides, stacked, maxHeight: MAX_HEIGHT, maxBytes },
  );
}
