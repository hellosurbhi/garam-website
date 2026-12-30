import { createHash } from "node:crypto";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

export const BLOCK_START = "<!-- pr-evidence:start -->";
export const BLOCK_END = "<!-- pr-evidence:end -->";
const CONCURRENCY = 6;
const ALWAYS_ROUTES = ["/", "/tickets"];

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
// WHY: these differ between two captures for reasons that are not the PR.
// The cookie banner and sticky bar depend on consent and scroll state, and the
// Instagram reel embeds are third-party widgets that finish loading at random
// (the first smoke test, live site against itself, reported them as changes).
const HIDDEN_SELECTORS = "#cookie-banner, #sticky-cta, .reel-embed, iframe";
const BAND_DEFAULTS = {
  minPixels: 3,
  mergeGap: 40,
  pad: 24,
};
export const VIEWPORTS = [
  { name: "mobile", width: 375, height: 812 },
  { name: "desktop", width: 1280, height: 800 },
];

export function shotFileName(route, viewport, band, side) {
  const slug = route === "/" ? "home" : route.slice(1).replaceAll("/", "-");
  // WHY the hash: "/about-us" and "/about/us" flatten to the same slug, so one
  // image silently overwrote the other. The hash of the full route keeps every
  // route's files distinct. Both the writer and the markdown use this helper.
  const id = createHash("sha1").update(route).digest("hex").slice(0, 6);
  return `${slug}-${id}-${viewport}-${band}-${side}.png`;
}

/**
 * Turn per-row changed-pixel counts into crop bands: rows with enough changed
 * pixels are merged when close together and padded. Never capped: every changed
 * area is returned, because a hidden change is a missed bug.
 * Pure so it can be tested without a browser.
 */
export function findChangedBands(rowDiffs, options = {}) {
  const { minPixels, mergeGap, pad } = {
    ...BAND_DEFAULTS,
    ...options,
  };
  const runs = [];
  rowDiffs.forEach((count, y) => {
    if (count < minPixels) return;
    const last = runs.at(-1);
    if (last && y - last.bottom <= mergeGap) last.bottom = y;
    else runs.push({ top: y, bottom: y });
  });
  const bands = runs.map(({ top, bottom }) => ({
    top: Math.max(0, top - pad),
    bottom: Math.min(rowDiffs.length, bottom + 1 + pad),
  }));
  return { bands };
}

/** A 404 means "this page does not exist on that side"; anything else non-OK is a real failure. */
export function classifyStatus(status) {
  if (status >= 200 && status < 300) return "ok";
  if (status === 404) return "missing";
  return "error";
}

const VIEWPORT_LABEL = { mobile: "Phone", desktop: "Desktop" };

/** Render the markdown that lives between the evidence markers in the PR description. */
export function buildEvidenceBlock({
  previewUrl,
  baseSha = "",
  imageBase,
  results,
  sha,
}) {
  const lines = [
    BLOCK_START,
    "## Preview and screenshots",
    "",
    ...(previewUrl
      ? [
          `**[Open the live preview](${previewUrl})** (sign in to Vercel if asked)`,
          "",
        ]
      : []),
  ];
  const routes = [...new Set(results.map((r) => r.route))];
  const changedRoutes = routes.filter((route) =>
    results.some(
      (r) => r.route === route && (r.state !== "changed" || r.bands.length > 0),
    ),
  );
  // WHY only changed pages are listed: a shared change is checked on hundreds
  // of pages, and a heading for every unchanged one buried the real changes.
  lines.push(
    changedRoutes.length === 0
      ? `Checked ${routes.length} pages at commit \`${sha.slice(0, 7)}\`: no visible change on any of them.`
      : `Checked ${routes.length} pages at commit \`${sha.slice(0, 7)}\`: ${changedRoutes.length} changed. Only the changed areas are shown. Left is the commit this PR started from${baseSha ? ` (\`${baseSha.slice(0, 7)}\`)` : ""}, right is this PR.`,
    "",
    // WHY a standing disclosure: the images come from local test builds, and
    // pages whose built files are identical are skipped, so the reader needs
    // to know what "checked" covers.
    "_Photographed from local builds with test data, not the live site. Pages whose built files are identical are skipped. When only a shared style or script changed, a page type with many pages (cities, events) shows up to 3 examples._",
    "",
  );
  // WHY a size budget, with the leftovers named: GitHub caps a PR description at
  // 65536 characters and one data change can alter hundreds of pages. Pages
  // that sit alone (home, one city) come first and the bulk template pages
  // (journal) last, and any page that no longer fits is listed by name, so
  // nothing is dropped silently and the publish step no longer fails.
  const folderOf = (route) => route.slice(0, route.lastIndexOf("/") + 1);
  const perFolder = new Map();
  for (const route of changedRoutes) {
    perFolder.set(folderOf(route), (perFolder.get(folderOf(route)) ?? 0) + 1);
  }
  const ordered = [...changedRoutes].sort(
    (x, y) =>
      perFolder.get(folderOf(x)) - perFolder.get(folderOf(y)) ||
      x.localeCompare(y),
  );
  const omitted = [];
  // Headroom under the 65536 cap for the rest of the description and the
  // closing "not shown" list.
  const BUDGET = 55000;
  let used = lines.join("\n").length;
  for (const route of ordered) {
    const section = [`### \`${route}\``, ""];
    for (const { viewport, bands, state } of results.filter(
      (r) => r.route === route,
    )) {
      if (state === "new" || state === "removed") {
        const side = state === "new" ? "after" : "before";
        section.push(
          `**${VIEWPORT_LABEL[viewport]}**: ${state === "new" ? "new page, no earlier version to compare" : "page removed by this PR, earlier version shown"}`,
          "",
          `![${side}](${imageBase}/${shotFileName(route, viewport, state, side)})`,
          "",
        );
        continue;
      }
      if (bands.length === 0) continue;
      section.push(
        `**${VIEWPORT_LABEL[viewport]}**`,
        "",
        "| Before | After |",
        "| --- | --- |",
      );
      bands.forEach((band, i) => {
        const file = (side) =>
          `${imageBase}/${shotFileName(route, viewport, i + 1, side)}`;
        section.push(
          `| ![before](${file("before")}) | ![after](${file("after")}) |`,
        );
      });
      section.push("");
    }
    const size = section.join("\n").length + 1;
    if (used + size > BUDGET) {
      omitted.push(route);
      continue;
    }
    used += size;
    lines.push(...section);
  }
  if (omitted.length > 0) {
    // WHY counts per folder, not every route: hundreds of names would
    // themselves overflow the description.
    const counts = new Map();
    for (const route of omitted) {
      counts.set(folderOf(route), (counts.get(folderOf(route)) ?? 0) + 1);
    }
    lines.push(
      `### Not shown here (${omitted.length} more changed pages)`,
      "",
      "The description has room for a limited number of images. These pages also changed with the same kind of edit as the pages above:",
      "",
      ...[...counts].map(([folder, n]) => `- \`${folder}\`: ${n} pages`),
      "",
    );
  }
  lines.push(BLOCK_END);
  return lines.join("\n");
}

/** Swap the evidence block in place, or append it. Everything outside the markers is left byte for byte. */
export function replaceEvidenceBlock(body, block) {
  const text = body ?? "";
  const start = text.indexOf(BLOCK_START);
  const end = text.indexOf(BLOCK_END);
  if (start !== -1 && end > start) {
    return text.slice(0, start) + block + text.slice(end + BLOCK_END.length);
  }
  return `${text.trimEnd()}\n\n${block}\n`;
}

/** In-browser helpers: decode two PNGs on a canvas, count changed pixels per row, crop. */
async function compareInBrowser(page, beforeB64, afterB64) {
  return page.evaluate(
    async ([a, b]) => {
      const load = async (b64) => {
        const img = new Image();
        img.src = `data:image/png;base64,${b64}`;
        await img.decode();
        const canvas = document.createElement("canvas");
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0);
        return { width: img.width, height: img.height, ctx };
      };
      const [x, y] = [await load(a), await load(b)];
      const width = Math.min(x.width, y.width);
      const height = Math.max(x.height, y.height);
      // Full-page shots include horizontal overflow, so a different width means
      // added or removed columns that the common-width compare cannot see.
      if (x.width !== y.width) {
        return new Array(height).fill(Math.max(x.width, y.width));
      }
      const rows = new Array(height).fill(0);
      const common = Math.min(x.height, y.height);
      const px = x.ctx.getImageData(0, 0, width, common).data;
      const py = y.ctx.getImageData(0, 0, width, common).data;
      for (let row = 0; row < common; row += 1) {
        for (let col = 0; col < width; col += 1) {
          const i = (row * width + col) * 4;
          const delta =
            Math.abs(px[i] - py[i]) +
            Math.abs(px[i + 1] - py[i + 1]) +
            Math.abs(px[i + 2] - py[i + 2]);
          if (delta > 48) rows[row] += 1;
        }
      }
      // Rows only one page has are new or removed content: all changed.
      for (let row = common; row < height; row += 1) rows[row] = width;
      return rows;
    },
    [beforeB64, afterB64],
  );
}

async function cropInBrowser(page, b64, top, bottom) {
  return page.evaluate(
    async ([data, from, to]) => {
      const img = new Image();
      img.src = `data:image/png;base64,${data}`;
      await img.decode();
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = to - from;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(
        img,
        0,
        from,
        img.width,
        to - from,
        0,
        0,
        img.width,
        to - from,
      );
      return canvas.toDataURL("image/png").split(",")[1];
    },
    [b64, top, bottom],
  );
}

/**
 * WHY retries: with every city page captured, one slow network-idle wait would
 * otherwise throw away the whole run. Only timeouts retry; a wrong status or a
 * rejected secret is a real failure and surfaces immediately.
 */
async function capture(browser, viewport, url, route) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await captureOnce(browser, viewport, url, route);
    } catch (error) {
      if (attempt >= 3 || !/Timeout/i.test(String(error))) throw error;
    }
  }
}

async function captureOnce(browser, viewport, url, route) {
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
    await context.route("**/*", (request) => {
      const target = new URL(request.request().url());
      return target.origin === origin && target.pathname !== "/api/geo"
        ? request.continue()
        : request.abort();
    });
    const page = await context.newPage();
    const response = await page.goto(new URL(route, url).href, {
      waitUntil: "networkidle",
    });
    const status = response?.status() ?? 0;
    // WHY: the 404 page itself answers 404 by design, so that status is the
    // expected result for it, not a missing page.
    const kind =
      route === "/404" && status === 404 ? "ok" : classifyStatus(status);
    if (kind === "missing") return { missing: true };
    if (kind === "error") {
      throw new Error(`${origin}${route} answered ${status || "nothing"}`);
    }
    await page.addStyleTag({
      content: `${HIDDEN_SELECTORS} { display: none !important; }`,
    });
    // WHY scroll the whole page first: a full-page screenshot never scrolls, so
    // sections that reveal on scroll stay blurred or blank and CSS background
    // photos further down never start loading (the sponsorship stats section
    // showed an unloaded background on the PR side). Scrolling top to bottom
    // triggers both, the same on each side, then we wait for the network.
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
    });
    // WHY animations disabled: the ticket cards fade in with staggered delays,
    // and a capture mid-fade reports a false difference.
    const png = await page.screenshot({
      fullPage: true,
      animations: "disabled",
    });
    return { png: png.toString("base64") };
  } finally {
    await context.close();
  }
}

/**
 * WHY compare the two builds as files before opening a browser: a shared edit
 * (copy.ts, a layout) reaches about 300 city and event pages, but a given PR
 * usually changes the rendered output of only a few. Chromatic's TurboSnap and
 * Percy likewise photograph only what a change affects. Opening every page
 * took 28 minutes and 1,280 photos for a three-page change.
 */
// WHY images and fonts too, not only /_astro/: a replaced file in public/ keeps
// its name, so the page markup is identical and only the file's bytes tell the
// change apart. The lookbehind skips absolute URLs such as https://host/a.png.
const ASSET_REFERENCE =
  /(?<=["'(\s,=])\/(?:_astro\/[^"'\s)?#,]+|[^"'\s)?#,]+\.(?:png|jpe?g|webp|avif|gif|svg|ico|woff2?|mp4|webm|css|m?js))/g;
const HASHED_ASSET = /^(\/_astro\/.+?)\.[A-Za-z0-9_-]{8}\.(css|m?js)$/;
const SAMPLE_PER_TEMPLATE = 3;

const VERBATIM_BLOCK =
  /(<(pre|textarea|script|style)\b[^>]*>)([\s\S]*?)(<\/\2>)/gi;
const TAG_GAP =
  /(<\/?([a-z][a-z0-9-]*)\b[^>]*>)\s+(?=<\/?([a-z][a-z0-9-]*)\b)/gi;
// Whitespace beside one of these renders as nothing; beside inline tags it
// renders as one space.
const BLOCK_TAGS = new Set(
  (
    "html head body title meta link div p ul ol li dl dt dd " +
    "section article header footer nav main aside h1 h2 h3 h4 h5 h6 table thead tbody tfoot " +
    "tr td th caption form fieldset legend figure figcaption blockquote pre hr br details " +
    "summary address option optgroup"
  ).split(" "),
);

/**
 * WHY the gap rule follows rendering: a formatter pass re-indents the built HTML
 * on hundreds of pages without changing a pixel, and every one of them would
 * then be photographed as "changed". Whitespace between two tags only paints
 * when neither is a block-level tag, and then as exactly one space however many
 * spaces or newlines it holds. So a gap beside a block tag is dropped, any other
 * gap becomes one space, and `<a>x</a><a>y</a>` stays different from
 * `<a>x</a> <a>y</a>`. The text inside <pre>, <textarea>, <script> and <style>
 * is kept as written (only the tags around it are normalized). What breaks if
 * this is loosened: a page whose only change is an inline space or a <pre>
 * re-indent is classed "same" and ships with no screenshot.
 */
function normalizeWhitespace(rawHtml) {
  const verbatim = [];
  const masked = rawHtml.replace(
    VERBATIM_BLOCK,
    (_, open, _name, body, close) => {
      verbatim.push(body);
      return `${open}\u0000${verbatim.length - 1}\u0000${close}`;
    },
  );
  // WHY <head> gaps are dropped outright: nothing in the head paints, so
  // indentation between head scripts and metas never changes a pixel.
  const bodyOnly = masked.replace(/<head\b[\s\S]*?<\/head>/i, (head) =>
    head.replace(/>\s+</g, "><"),
  );
  return bodyOnly
    .replace(TAG_GAP, (_, left, leftName, rightName) =>
      BLOCK_TAGS.has(leftName.toLowerCase()) ||
      BLOCK_TAGS.has(rightName.toLowerCase())
        ? left
        : `${left} `,
    )
    .replace(/\s+/g, " ")
    .replace(/\u0000(\d+)\u0000/g, (_, i) => verbatim[Number(i)]);
}

/**
 * Two views of one built page. `structure` swaps each hashed asset name for
 * its unhashed name, so it differs only when the page's own markup differs.
 * `withAssets` swaps each reference for the asset's content hash, so it also
 * differs when a stylesheet or script the page loads changed.
 */
export function pageFingerprint(rawHtml, readAsset) {
  const html = normalizeWhitespace(rawHtml);
  const structure = html.replace(ASSET_REFERENCE, (ref) =>
    ref.replace(HASHED_ASSET, "$1.$2"),
  );
  const assets = new Map();
  const withAssets = html.replace(ASSET_REFERENCE, (ref) => {
    const content = readAsset(ref);
    if (content === null) return ref;
    const hash = createHash("sha1").update(content).digest("hex");
    assets.set(ref.replace(HASHED_ASSET, "$1.$2"), hash);
    return hash;
  });
  // WHY the class names: a sold-out city page and an open one use different
  // classes, so a style change may touch only one kind. Grouping by the class
  // set makes the sample include each kind.
  const classes = new Set(
    [...html.matchAll(/class="([^"]*)"/g)].flatMap((m) => m[1].split(/\s+/)),
  );
  const shape = createHash("sha1")
    .update([...classes].sort().join(" "))
    .digest("hex");
  return { structure, withAssets, assets, shape };
}

/**
 * WHY an edit signature: a data change that reaches a whole template (adding a
 * show adds one city link to 288 journal pages and 308 city pages) edits every
 * page in the same way, so photographing all of them proves nothing the first
 * few do not. Pages that received the identical added and removed lines share a
 * signature and are sampled; a page with its own distinct edit has its own
 * signature and is still photographed. Lines are split on tag boundaries so the
 * minified one-line HTML still diffs.
 */
export function markupEditSignature(beforeHtml, afterHtml, route = "") {
  // WHY the page's own slug is masked: tracking attributes such as
  // data-article-slug carry it, so the same added link would otherwise look
  // different on every page and nothing would ever group.
  const slug = route.slice(route.lastIndexOf("/") + 1);
  const mask = (line) =>
    slug.length > 2 ? line.replaceAll(slug, "{page}") : line;
  const split = (html) => html.replace(/></g, ">\n<").split("\n");
  const ops = diffLines(split(beforeHtml), split(afterHtml));
  // WHY a content hash past the cap: an empty edit list would give every wildly
  // different page the same signature and sample them down to three. Their own
  // hash keeps each one photographed.
  const edits = ops
    ? ops.map((op) => `${op.sign}${mask(op.line)}`)
    : [
        `!${createHash("sha1").update(beforeHtml).digest("hex")}`,
        `!${createHash("sha1").update(afterHtml).digest("hex")}`,
      ];
  return createHash("sha1").update(edits.join("\n")).digest("hex");
}

/**
 * The layout of a markup edit: which elements were added and removed, without
 * their words or attribute values. WHY: a redesigned city page block names its
 * city ("Tell me when Austin has a date", "?state=TX"), so hundreds of pages
 * got hundreds of exact signatures, all were photographed and the capture job
 * passed its 30 minute limit. Returns null past MAX_DIFF_LINES.
 */
export function markupEditShape(beforeHtml, afterHtml, route) {
  // WHY styles stay on one line: their rules decide what is drawn, so they
  // travel with the <style> tag instead of reading as words.
  const split = (html) =>
    html
      .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, (css) =>
        css.replace(/\s*\n\s*/g, " "),
      )
      .replace(/></g, ">\n<")
      .split("\n");
  const ops = diffLines(split(beforeHtml), split(afterHtml));
  if (!ops) return null;
  // WHY moves cancel: a box inserted mid-article moves a different number of
  // untouched paragraphs on every article, which is not part of the change.
  const net = new Map();
  for (const { sign, line } of ops) {
    net.set(line, (net.get(line) ?? 0) + (sign === "+" ? 1 : -1));
  }
  const slug = route.split("/").filter(Boolean).pop();
  const describeTag = (tagHtml) => {
    const tag = tagHtml.match(/^<\/?[a-z][a-z0-9-]*/i)[0];
    const classes = tagHtml.match(/\sclass="([^"]*)"/)?.[1] ?? "";
    // WHY these values are kept: they change what is drawn, so a swapped
    // picture on one page must not hide behind another page's swap.
    let drawn = [
      ...tagHtml.matchAll(
        /\s(?:src|srcset|sizes|width|height|poster|style)="[^"]*"/g,
      ),
    ]
      .map((match) => match[0])
      .join("");
    if (slug) drawn = drawn.replaceAll(slug, "{slug}");
    return `${tag}.${classes}${drawn}`;
  };
  // WHY every tag: "<p>Meet <span class=..>" is one line, and the nested
  // element is part of the layout too.
  const describe = (line) => {
    const tags = line.match(/<\/?[a-z][a-z0-9-]*[^>]*>/gi) ?? [];
    const css = line.match(/<style\b[^>]*>([\s\S]*?)<\/style>/i)?.[1] ?? "";
    return tags.map(describeTag).join("") + css;
  };
  // WHY the ops are walked in order: the same blocks added in another order are
  // another layout. The count stays: a block that appears twice is its own.
  const left = new Map(net);
  const shape = [];
  for (const { sign, line } of ops) {
    const count = left.get(line);
    if (!count || count > 0 !== (sign === "+")) continue;
    left.set(line, count - Math.sign(count));
    shape.push(`${sign}${describe(line)}`);
  }
  // WHY moves are listed once per kind: a page that reorders something the
  // others leave alone must not share their shape, however many lines moved.
  // WHY closing tags are ignored: "</div>" moves with any edit around it.
  const moved = new Set();
  for (const [line, count] of net) {
    if (count === 0 && !line.startsWith("</")) moved.add(`~${describe(line)}`);
  }
  const all = [...shape, ...[...moved].sort()];
  if (all.length === 0) return null;
  return createHash("sha1").update(all.join("\n")).digest("hex");
}

// WHY a cap: the diff runs on every page of a template. Past this many changed
// lines the page differs wildly from its base and is photographed anyway, so
// the exact script is not worth its memory.
const MAX_DIFF_LINES = 1500;

/**
 * Ordered line edits (Myers diff) that turn `before` into `after`, or null past
 * MAX_DIFF_LINES changes. WHY a real diff and not a set or count comparison:
 * a duplicated card, a reordered list and a repeated line all leave the set of
 * distinct lines unchanged, and any heuristic over retained lines misreads
 * repeated tags such as "</li>" once a shared insertion shifts them. An edit
 * script has no such ambiguity, and pages given the identical edit still yield
 * the identical script.
 */
export function diffLines(before, after) {
  let start = 0;
  while (
    start < before.length &&
    start < after.length &&
    before[start] === after[start]
  ) {
    start += 1;
  }
  let end = 0;
  while (
    end < before.length - start &&
    end < after.length - start &&
    before[before.length - 1 - end] === after[after.length - 1 - end]
  ) {
    end += 1;
  }
  const a = before.slice(start, before.length - end);
  const b = after.slice(start, after.length - end);
  if (a.length === 0 && b.length === 0) return [];
  const n = a.length;
  const m = b.length;
  const max = Math.min(n + m, MAX_DIFF_LINES);
  const offset = max + 1;
  const v = new Int32Array(2 * max + 3);
  const trace = [];
  for (let d = 0; d <= max; d += 1) {
    for (let k = -d; k <= d; k += 2) {
      let x =
        k === -d || (k !== d && v[offset + k - 1] < v[offset + k + 1])
          ? v[offset + k + 1]
          : v[offset + k - 1] + 1;
      let y = x - k;
      while (x < n && y < m && a[x] === b[y]) {
        x += 1;
        y += 1;
      }
      v[offset + k] = x;
      if (x >= n && y >= m) {
        trace.push(v.slice());
        return backtrackEdits(a, b, trace, offset);
      }
    }
    trace.push(v.slice());
  }
  return null;
}

function backtrackEdits(a, b, trace, offset) {
  const ops = [];
  let x = a.length;
  let y = b.length;
  for (let d = trace.length - 1; d > 0; d -= 1) {
    const prev = trace[d - 1];
    const k = x - y;
    const prevK =
      k === -d || (k !== d && prev[offset + k - 1] < prev[offset + k + 1])
        ? k + 1
        : k - 1;
    const prevX = prev[offset + prevK];
    const prevY = prevX - prevK;
    while (x > prevX && y > prevY) {
      x -= 1;
      y -= 1;
    }
    if (x === prevX) ops.push({ sign: "+", line: b[prevY] });
    else ops.push({ sign: "-", line: a[prevX] });
    x = prevX;
    y = prevY;
  }
  return ops.reverse();
}

/** The asset files whose bytes differ, by unhashed name. Empty unless "assets". */
export function changedAssetNames(before, after) {
  const names = new Set([...before.assets.keys(), ...after.assets.keys()]);
  return [...names]
    .filter((name) => before.assets.get(name) !== after.assets.get(name))
    .sort();
}

/** new and removed pages always count; "html" means the markup itself differs. */
export function classifyPageChange(before, after) {
  if (!before && !after) return "same";
  if (!before) return "new";
  if (!after) return "removed";
  if (before.structure !== after.structure) return "html";
  if (before.withAssets !== after.withAssets) return "assets";
  return "same";
}

/** Evenly spaced picks so a sample spans the template, not just its first pages. */
export function sampleRoutes(routes, count = SAMPLE_PER_TEMPLATE) {
  const sorted = [...routes].sort();
  if (sorted.length <= count) return sorted;
  const picks = new Set();
  for (let i = 0; i < count; i += 1) {
    picks.add(sorted[Math.round((i * (sorted.length - 1)) / (count - 1))]);
  }
  return [...picks];
}

/**
 * Pages to photograph. New and removed pages and the always pages are
 * photographed in full, as is a page whose markup edit is unlike its
 * template's others. Template pages that received the identical markup edit are
 * sampled, like those that differ only because a shared
 * stylesheet or script changed is photographed for static pages, but for a
 * template with many instances (cities, events) only a sample is, since they
 * share one layout and the same style change shows on all of them alike.
 */
export function selectRoutesToShoot({
  changes,
  templateOf,
  always,
  signatures = new Map(),
  shapes = new Map(),
}) {
  const chosen = new Set(always);
  const shapeKey = (route) => `${templateOf(route)}|${shapes.get(route)}`;
  const shapeCounts = new Map();
  for (const route of shapes.keys()) {
    shapeCounts.set(
      shapeKey(route),
      (shapeCounts.get(shapeKey(route)) ?? 0) + 1,
    );
  }
  const assetOnlyByTemplate = new Map();
  for (const [route, kind] of changes) {
    if (kind === "same") continue;
    const prefix = templateOf(route);
    if ((kind === "assets" || kind === "html") && prefix) {
      // WHY grouped by which files changed: pages that differ by the same
      // stylesheet look alike, so a sample covers them. Pages that differ by
      // different files (four event images replaced) each need their own photo.
      // WHY the threshold: the same layout edit on a template's worth of pages
      // is one template change. Fewer than that are compared word for word, so
      // a handful of separate content edits is still photographed in full.
      const edit =
        shapes.has(route) &&
        shapeCounts.get(shapeKey(route)) >= TEMPLATE_MIN_PAGES
          ? `shape:${shapes.get(route)}`
          : (signatures.get(route) ?? "");
      const group = `${prefix}|${kind}|${edit}`;
      assetOnlyByTemplate.set(group, [
        ...(assetOnlyByTemplate.get(group) ?? []),
        route,
      ]);
    } else {
      chosen.add(route);
    }
  }
  for (const routes of assetOnlyByTemplate.values()) {
    for (const route of sampleRoutes(routes)) chosen.add(route);
  }
  return [...chosen];
}

/** Where a reference found inside a stylesheet or script points, as a path under the build folder. */
function resolveReference(from, reference) {
  if (/^(?:[a-z][a-z0-9+.-]*:|\/\/|data:|#)/i.test(reference)) return null;
  const clean = reference.split(/[?#]/)[0];
  return clean.startsWith("/")
    ? clean
    : path.posix.join(path.posix.dirname(from), clean);
}

// WHY follow references inside stylesheets and scripts, to a depth: a font or
// image replaced in place under public/ changes neither the page markup nor
// the stylesheet or script that points at it. A file that cannot be read is
// recorded as missing, so a file present on one side only counts as a change.
async function readAssetDeep(dir, ref, seen = new Set(), depth = 0) {
  if (seen.has(ref)) return Buffer.alloc(0);
  seen.add(ref);
  let content;
  try {
    content = await readFile(path.join(dir, ref));
  } catch {
    return Buffer.from(`missing:${ref}`);
  }
  if (depth >= 3 || !/\.(?:css|m?js)$/.test(ref)) return content;
  const text = content.toString("utf8");
  const found = new Set();
  for (const m of text.matchAll(/url\(\s*["']?([^)"'\s]+)/g)) found.add(m[1]);
  for (const m of text.matchAll(/@import\s+["']([^"']+)/g)) found.add(m[1]);
  for (const m of text.matchAll(ASSET_REFERENCE)) found.add(m[0]);
  const parts = [content];
  for (const reference of found) {
    const target = resolveReference(ref, reference);
    if (target) parts.push(await readAssetDeep(dir, target, seen, depth + 1));
  }
  return Buffer.concat(parts);
}

/** Every built page under a build folder, as the public route it is served at. */
export async function listRoutes(dir) {
  const routes = new Set();
  const walk = async (relative) => {
    for (const entry of await readdir(path.join(dir, relative), {
      withFileTypes: true,
    })) {
      const child = path.posix.join(relative, entry.name);
      if (entry.isDirectory()) await walk(child);
      else if (entry.name.endsWith(".html")) {
        const route =
          "/" +
          child
            .replace(/\.html$/, "")
            .replace(/(?:^|\/)index$/, "")
            .replace(/\/$/, "");
        routes.add(route);
      }
    }
  };
  await walk("");
  return [...routes];
}

/**
 * WHY pages sharing a folder are one template: cities and events render
 * hundreds of pages from one layout. A folder holding this many pages is
 * treated as a template, so a style-only change shows a sample, not all.
 */
const TEMPLATE_MIN_PAGES = 8;
export function templateFinder(routes) {
  const perFolder = new Map();
  for (const route of routes) {
    const folder = route.slice(0, route.lastIndexOf("/") + 1);
    if (folder !== "/") perFolder.set(folder, (perFolder.get(folder) ?? 0) + 1);
  }
  return (route) => {
    const folder = route.slice(0, route.lastIndexOf("/") + 1);
    return (perFolder.get(folder) ?? 0) >= TEMPLATE_MIN_PAGES ? folder : null;
  };
}

// Admin and contestant pages sit behind a login, so a photo would only show
// the login screen on both sides.
const NOT_PHOTOGRAPHED = /^\/(?:admin|contestant-prep)(?:\/|$)/;

async function fingerprintRoute(dir, route) {
  const candidates =
    route === "/"
      ? ["index.html"]
      : [`${route.slice(1)}/index.html`, `${route.slice(1)}.html`];
  for (const relative of candidates) {
    let html;
    try {
      html = await readFile(path.join(dir, relative), "utf8");
    } catch {
      continue;
    }
    const assets = new Map();
    for (const ref of html.match(ASSET_REFERENCE) ?? []) {
      assets.set(ref, await readAssetDeep(dir, ref));
    }
    return pageFingerprint(html, (ref) => assets.get(ref) ?? null);
  }
  return null;
}

async function changedRoutes({ beforeDir, afterDir, routes, templateOf }) {
  const changes = new Map();
  const signatures = new Map();
  const shapes = new Map();
  for (const route of routes) {
    const before = await fingerprintRoute(beforeDir, route);
    const after = await fingerprintRoute(afterDir, route);
    const kind = classifyPageChange(before, after);
    changes.set(route, kind);
    if (kind === "html") {
      signatures.set(
        route,
        markupEditSignature(before.structure, after.structure, route),
      );
      const shape = markupEditShape(before.structure, after.structure, route);
      if (shape) shapes.set(route, shape);
    } else if (kind === "assets") {
      signatures.set(
        route,
        `${changedAssetNames(before, after).join(",")}|${after.shape}`,
      );
    }
  }
  return selectRoutesToShoot({
    changes,
    templateOf,
    always: ALWAYS_ROUTES,
    signatures,
    shapes,
  });
}

async function shoot({ beforeUrl, afterUrl, beforeDir, afterDir, outDir }) {
  assertLocalUrl(beforeUrl);
  assertLocalUrl(afterUrl);
  // WHY every page of both builds, not a guess from which source files
  // changed: the built output is the truth. A change to a data file, a
  // dependency or a build config shows up here even when no import points at it.
  const candidates = [
    ...new Set([
      ...(await listRoutes(beforeDir)),
      ...(await listRoutes(afterDir)),
    ]),
  ].filter((route) => !NOT_PHOTOGRAPHED.test(route));
  const routes = await changedRoutes({
    beforeDir,
    afterDir,
    routes: candidates,
    templateOf: templateFinder(candidates),
  });
  process.stdout.write(
    `${routes.length} of ${candidates.length} pages changed between the two builds\n`,
  );
  // WHY dynamic import: unit tests import this file for the pure helpers and
  // must not need a Playwright browser installed.
  const { chromium } = await import("@playwright/test");
  await mkdir(outDir, { recursive: true });
  const browser = await chromium.launch();
  const results = [];
  try {
    // A blank page is only used as a canvas to compare and crop PNGs, so no
    // image library is added to the project.
    // WHY a worker pool: pages and screen sizes are independent, so only the
    // waiting overlaps; every selected page is still captured.
    // Each worker owns a canvas page because compare and crop share page state.
    const tasks = VIEWPORTS.flatMap((viewport) =>
      routes.map((route) => ({ viewport, route })),
    );
    const slots = new Array(tasks.length);
    let next = 0;
    let failure = null;
    const worker = async () => {
      const canvasPage = await (await browser.newContext()).newPage();
      while (failure === null && next < tasks.length) {
        const index = next++;
        const { viewport, route } = tasks[index];
        try {
          slots[index] = await shootOne(canvasPage, viewport, route);
        } catch (error) {
          failure ??= error;
        }
      }
    };
    const shootOne = async (canvasPage, viewport, route) => {
      const afterShot = await capture(browser, viewport, afterUrl, route);
      const beforeShot = await capture(browser, viewport, beforeUrl, route);
      // A page that exists on only one side is a new or removed page. Record
      // it and keep going so the other routes still publish.
      const lone = afterShot.missing
        ? beforeShot
        : beforeShot.missing
          ? afterShot
          : null;
      // WHY throw: a page this PR changed that answers 404 on both sides is
      // a broken page or a wrong route mapping, and skipping it would hide that.
      if (afterShot.missing && beforeShot.missing) {
        throw new Error(
          `${route} answered 404 on the preview and on the live site`,
        );
      }
      if (lone) {
        const state = beforeShot.missing ? "new" : "removed";
        const side = state === "new" ? "after" : "before";
        await writeFile(
          path.join(outDir, shotFileName(route, viewport.name, state, side)),
          Buffer.from(lone.png, "base64"),
        );
        return { route, viewport: viewport.name, state, bands: [] };
      }
      const before = beforeShot.png;
      const after = afterShot.png;
      const rows = await compareInBrowser(canvasPage, before, after);
      const { bands } = findChangedBands(rows);
      for (const [i, band] of bands.entries()) {
        for (const [side, data] of [
          ["before", before],
          ["after", after],
        ]) {
          const png = await cropInBrowser(
            canvasPage,
            data,
            band.top,
            band.bottom,
          );
          await writeFile(
            path.join(outDir, shotFileName(route, viewport.name, i + 1, side)),
            Buffer.from(png, "base64"),
          );
        }
      }
      return {
        route,
        viewport: viewport.name,
        state: "changed",
        bands,
      };
    };
    await Promise.all(Array.from({ length: CONCURRENCY }, worker));
    if (failure !== null) throw failure;
    results.push(...slots);
  } finally {
    await browser.close();
  }
  await writeFile(path.join(outDir, "results.json"), JSON.stringify(results));
}

async function updatePrBody({ repo, pr, token, block }) {
  const url = `https://api.github.com/repos/${repo}/pulls/${pr}`;
  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  const current = await fetch(url, { headers });
  if (!current.ok) throw new Error(`Read PR failed: ${current.status}`);
  const { body } = await current.json();
  const next = replaceEvidenceBlock(body, block);
  // WHY: GitHub rejects PR descriptions over 65536 characters. Failing loudly
  // beats silently dropping changed areas, which is the bug this tool exists
  // to prevent.
  if (next.length > 65536) {
    throw new Error(
      `Evidence block makes the PR description ${next.length} characters; GitHub allows 65536. Too many changed areas to list.`,
    );
  }
  const update = await fetch(url, {
    method: "PATCH",
    headers,
    body: JSON.stringify({ body: next }),
  });
  if (!update.ok) throw new Error(`Update PR failed: ${update.status}`);
}

function requireEnv(name) {
  const value = process.env[name];
  if (!value) throw new Error(`Missing ${name}`);
  return value;
}

async function main(command) {
  if (command === "shoot") {
    await shoot({
      beforeUrl: requireEnv("BEFORE_URL"),
      afterUrl: requireEnv("AFTER_URL"),
      beforeDir: requireEnv("BEFORE_DIR"),
      afterDir: requireEnv("AFTER_DIR"),
      outDir: requireEnv("OUT_DIR"),
    });
    return;
  }
  if (command === "body") {
    const repo = requireEnv("REPO");
    const sha = requireEnv("SHA");
    const block = buildEvidenceBlock({
      previewUrl: process.env.PREVIEW_URL || null,
      baseSha: requireEnv("BASE_SHA"),
      imageBase: `https://raw.githubusercontent.com/${repo}/pr-screenshots/pr-${requireEnv("PR_NUMBER")}/${sha.slice(0, 7)}`,
      results: JSON.parse(
        await readFile(
          path.join(requireEnv("OUT_DIR"), "results.json"),
          "utf8",
        ),
      ),
      sha,
    });
    await updatePrBody({
      repo,
      pr: requireEnv("PR_NUMBER"),
      token: requireEnv("GITHUB_TOKEN"),
      block,
    });
    return;
  }
  throw new Error(`Unknown command: ${command}`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  main(process.argv[2]).catch((error) => {
    process.stderr.write(`${error.message}\n`);
    process.exit(1);
  });
}
