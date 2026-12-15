import { execFileSync } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

export const BLOCK_START = "<!-- pr-evidence:start -->";
export const BLOCK_END = "<!-- pr-evidence:end -->";
const CONCURRENCY = 6;
const ALWAYS_ROUTES = ["/", "/tickets"];
export const BASELINE_URL = "https://garammasaladating.com";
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

/** Map one changed src/pages file to its public route, or null when it is dynamic, an API route or login-gated. */
export function routeForPageFile(file) {
  const match = /^src\/pages\/(.+)\.astro$/.exec(file);
  if (!match) return null;
  const segments = match[1].split("/");
  if (segments.some((s) => s.startsWith("[") || s === "api")) return null;
  if (segments[0] === "admin" || segments[0] === "contestant-prep") return null;
  if (segments.at(-1) === "index") segments.pop();
  return `/${segments.join("/")}`;
}

/**
 * Routes to screenshot: the two money pages always, every static page the PR
 * changed, and every static page that imports (directly or through other
 * files) something the PR changed. `importers` maps a file to the files that
 * import it; `allPages` is every static page file, used when a public asset
 * changes because nothing imports those.
 */
export function affectedFiles(
  changedFiles,
  importers = new Map(),
  allPages = [],
) {
  const seen = new Set();
  const queue = [...changedFiles];
  while (queue.length > 0) {
    const file = queue.pop();
    if (seen.has(file)) continue;
    seen.add(file);
    for (const parent of importers.get(file) ?? []) queue.push(parent);
    if (file.startsWith("public/")) {
      for (const page of allPages) queue.push(page);
    }
  }
  return seen;
}

export function selectRoutes(
  changedFiles,
  importers = new Map(),
  allPages = [],
) {
  const routes = new Set(ALWAYS_ROUTES);
  for (const file of affectedFiles(changedFiles, importers, allPages)) {
    const route = routeForPageFile(file);
    if (route) routes.add(route);
  }
  return [...routes];
}

/**
 * A template such as src/pages/cities/[slug].astro renders many concrete
 * pages. Returns the URL prefix ("/cities/") for each affected template that
 * has exactly one trailing [param] segment; the concrete routes come from the
 * preview's sitemap so none are skipped.
 */
export function dynamicPrefixForPageFile(file) {
  const match = /^src\/pages\/(.+)\.astro$/.exec(file);
  if (!match) return null;
  const segments = match[1].split("/");
  if (segments[0] === "api" || segments[0] === "admin") return null;
  const last = segments.pop();
  if (!/^\[[^\].]+\]$/.test(last)) return null;
  if (segments.some((seg) => seg.startsWith("["))) return null;
  return `/${segments.join("/")}/`.replace("//", "/");
}

export function selectDynamicPrefixes(
  changedFiles,
  importers = new Map(),
  allPages = [],
) {
  const prefixes = new Set();
  for (const file of affectedFiles(changedFiles, importers, allPages)) {
    const prefix = dynamicPrefixForPageFile(file);
    if (prefix) prefixes.add(prefix);
  }
  return [...prefixes];
}

/** Concrete routes under each prefix, read from sitemap <loc> entries. */
export function routesFromSitemap(xml, prefixes) {
  const routes = new Set();
  for (const match of xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)) {
    const pathname = new URL(match[1]).pathname.replace(/(.)\/$/, "$1");
    for (const prefix of prefixes) {
      const rest = pathname.slice(prefix.length);
      if (pathname.startsWith(prefix) && rest && !rest.includes("/")) {
        routes.add(pathname);
      }
    }
  }
  return [...routes];
}

const IMPORT_PATTERN = /(?:from|import)\s*\(?\s*["']([^"']+)["']/g;

/** Resolve an import specifier written in `fromFile` to a repo path, or null for packages. */
export function resolveImport(fromFile, specifier, existing) {
  let base;
  if (specifier.startsWith("@/")) base = `src/${specifier.slice(2)}`;
  else if (specifier.startsWith(".")) {
    base = path.posix.normalize(
      path.posix.join(path.posix.dirname(fromFile), specifier),
    );
  } else return null;
  const candidates = [
    base,
    ...[".ts", ".tsx", ".astro", ".css", ".js", ".mjs"].map((e) => base + e),
    ...["index.ts", "index.tsx", "index.astro"].map((e) => `${base}/${e}`),
  ];
  return candidates.find((c) => existing.has(c)) ?? null;
}

/** Build file -> importing files from the contents of every source file. */
export function buildImporters(sources) {
  const existing = new Set(Object.keys(sources));
  const importers = new Map();
  for (const [file, text] of Object.entries(sources)) {
    for (const match of text.matchAll(IMPORT_PATTERN)) {
      const target = resolveImport(file, match[1], existing);
      if (!target) continue;
      if (!importers.has(target)) importers.set(target, new Set());
      importers.get(target).add(file);
    }
  }
  return importers;
}

export function shotFileName(route, viewport, band, side) {
  const slug = route === "/" ? "home" : route.slice(1).replaceAll("/", "-");
  return `${slug}-${viewport}-${band}-${side}.png`;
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
export function buildEvidenceBlock({ previewUrl, imageBase, results, sha }) {
  const lines = [
    BLOCK_START,
    "## Preview and screenshots",
    "",
    `**[Open the live preview](${previewUrl})** (sign in to Vercel if asked)`,
    "",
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
      : `Checked ${routes.length} pages at commit \`${sha.slice(0, 7)}\`: ${changedRoutes.length} changed. Only the changed areas are shown. Left is live now, right is this PR.`,
    "",
  );
  for (const route of changedRoutes) {
    const shots = results.filter((r) => r.route === route);
    lines.push(`### \`${route}\``, "");
    for (const { viewport, bands, state } of shots) {
      if (state === "new" || state === "removed") {
        const side = state === "new" ? "after" : "before";
        lines.push(
          `**${VIEWPORT_LABEL[viewport]}**: ${state === "new" ? "new page, no live version to compare" : "page removed by this PR, live version shown"}`,
          "",
          `![${side}](${imageBase}/${shotFileName(route, viewport, state, side)})`,
          "",
        );
        continue;
      }
      if (bands.length === 0) continue;
      lines.push(
        `**${VIEWPORT_LABEL[viewport]}**`,
        "",
        "| Before | After |",
        "| --- | --- |",
      );
      bands.forEach((band, i) => {
        const file = (side) =>
          `${imageBase}/${shotFileName(route, viewport, i + 1, side)}`;
        lines.push(
          `| ![before](${file("before")}) | ![after](${file("after")}) |`,
        );
      });
      lines.push("");
    }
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
async function capture(browser, viewport, url, route, headers) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await captureOnce(browser, viewport, url, route, headers);
    } catch (error) {
      if (attempt >= 3 || !/Timeout/i.test(String(error))) throw error;
    }
  }
}

async function captureOnce(browser, viewport, url, route, headers) {
  const context = await browser.newContext({
    viewport: { width: viewport.width, height: viewport.height },
    reducedMotion: "reduce",
  });
  const origin = new URL(url).origin;
  try {
    if (Object.keys(headers).length > 0) {
      // WHY one request with no redirects instead of extraHTTPHeaders or
      // route.continue: both attach the Vercel bypass secret to every request
      // the page makes, including Google Tag Manager and Meta Pixel, and
      // route.continue overrides also survive cross-origin redirects. Vercel
      // answers this single request with a cookie scoped to the preview host,
      // and that cookie alone authorises the browsing that follows.
      // WHY "/" and not the route being captured: some routes redirect on
      // purpose (/stage-waiver goes to /waiver), and a stable root keeps that
      // from looking like a failed bypass.
      const bypass = await context.request.get(new URL("/", url).href, {
        headers,
        maxRedirects: 0,
      });
      // WHY same-origin redirects pass: with x-vercel-set-bypass-cookie Vercel
      // answers 307 back to the same address and sets the cookie on that
      // response (seen on the first real preview run). Only a redirect to
      // another host, such as the Vercel login page, means the secret failed.
      const location = bypass.headers().location;
      const leavesPreview =
        bypass.status() >= 300 &&
        bypass.status() < 400 &&
        new URL(location ?? "/", origin).origin !== origin;
      if (leavesPreview || bypass.status() >= 400) {
        throw new Error(
          `${origin}/ answered ${bypass.status()}${location ? ` and redirected to ${location}` : ""}; check VERCEL_AUTOMATION_BYPASS_SECRET`,
        );
      }
    }
    // WHY /api/geo blocked: the page fills the city field from the visitor's
    // IP when that call answers, and it answers at a random moment, so one
    // capture shows "New York City" and the other the placeholder. That is a
    // false difference (seen on /cities/boston), not a change by the PR.
    await context.route("**/api/geo", (blocked) => blocked.abort());
    const page = await context.newPage();
    const response = await page.goto(new URL(route, url).href, {
      waitUntil: "networkidle",
    });
    // WHY only the Vercel login host fails: a refused bypass lands on
    // vercel.com's login page, which answers 200 and would be screenshotted as
    // if it were the site. Redirects the site makes on purpose, including to
    // its own production domain (/sponsorship), are normal and captured as is.
    const landedOn = new URL(page.url()).hostname;
    if (/(^|\.)vercel\.com$/.test(landedOn)) {
      throw new Error(
        `${origin}${route} sent the browser to ${landedOn}; check VERCEL_AUTOMATION_BYPASS_SECRET`,
      );
    }
    const status = response?.status() ?? 0;
    // WHY: the 404 page itself answers 404 by design, so that status is the
    // expected result for it, not a missing page.
    const kind =
      route === "/404" && status === 404 ? "ok" : classifyStatus(status);
    if (kind === "missing") return { missing: true };
    if (kind === "error") {
      throw new Error(
        `${origin}${route} answered ${status || "nothing"}${Object.keys(headers).length ? "; check VERCEL_AUTOMATION_BYPASS_SECRET" : ""}`,
      );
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

/** Every concrete route under the given template prefixes, from the preview's own sitemap. */
async function sitemapRoutes(baseUrl, headers, prefixes) {
  const get = async (pathname) => {
    // redirect: "manual" so the secret never follows a redirect off the host.
    const response = await fetch(new URL(pathname, baseUrl), {
      headers,
      redirect: "manual",
    });
    if (!response.ok) {
      throw new Error(
        `${new URL(pathname, baseUrl).href} answered ${response.status}${Object.keys(headers).length ? "; check VERCEL_AUTOMATION_BYPASS_SECRET" : ""}`,
      );
    }
    return response.text();
  };
  const index = await get("/sitemap-index.xml");
  const found = new Set();
  for (const match of index.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)) {
    const child = new URL(match[1]).pathname;
    for (const route of routesFromSitemap(await get(child), prefixes)) {
      found.add(route);
    }
  }
  return [...found];
}

/**
 * WHY both sitemaps: a page this PR deletes is gone from the preview's
 * sitemap, so only the live site's sitemap still lists it for the
 * removed-page comparison. The live sitemap is public and gets no secret.
 */
async function dynamicRoutes(previewUrl, bypass, prefixes) {
  if (prefixes.length === 0) return [];
  const [after, before] = await Promise.all([
    sitemapRoutes(
      previewUrl,
      { "x-vercel-protection-bypass": bypass },
      prefixes,
    ),
    sitemapRoutes(BASELINE_URL, {}, prefixes),
  ]);
  return [...new Set([...after, ...before])];
}

async function shoot({
  previewUrl,
  bypass,
  routes: staticRoutes,
  prefixes,
  outDir,
}) {
  const routes = [
    ...new Set([
      ...staticRoutes,
      ...(await dynamicRoutes(previewUrl, bypass, prefixes)),
    ]),
  ];
  // WHY dynamic import: unit tests import this file for the pure helpers and
  // must not need a Playwright browser installed.
  const { chromium } = await import("@playwright/test");
  await mkdir(outDir, { recursive: true });
  const browser = await chromium.launch();
  const results = [];
  try {
    // A blank page is only used as a canvas to compare and crop PNGs, so no
    // image library is added to the project.
    // WHY a worker pool: a shared change (copy.ts, a layout) reaches about 300
    // pages, two screen sizes, two sites each. One at a time that outlasted the
    // 90 minute job. Every page is still captured; only the waiting overlaps.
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
    // WHY the bypass header + set-cookie on the preview only: previews are
    // behind Vercel Deployment Protection (they share production secrets),
    // so a bare request is redirected to the Vercel login page. The live
    // site is public and must not receive the secret.
    const shootOne = async (canvasPage, viewport, route) => {
      const afterShot = await capture(browser, viewport, previewUrl, route, {
        "x-vercel-protection-bypass": bypass,
        "x-vercel-set-bypass-cookie": "true",
      });
      const beforeShot = await capture(
        browser,
        viewport,
        BASELINE_URL,
        route,
        {},
      );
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
  const changed = (await readFile(requireEnv("CHANGED_FILES_PATH"), "utf8"))
    .split("\n")
    .filter(Boolean);
  // WHY an import graph: a change to a shared component or stylesheet shows up
  // on every page that uses it, not only on the two always-captured pages.
  const tracked = execFileSync("git", ["ls-files", "src"], { encoding: "utf8" })
    .split("\n")
    .filter((f) => /\.(astro|tsx?|css|m?js)$/.test(f));
  const allPageFiles = tracked.filter((f) => f.startsWith("src/pages/"));
  const sources = {};
  for (const file of tracked) sources[file] = await readFile(file, "utf8");
  const routes = selectRoutes(changed, buildImporters(sources), allPageFiles);
  const prefixes = selectDynamicPrefixes(
    changed,
    buildImporters(sources),
    allPageFiles,
  );
  if (command === "shoot") {
    await shoot({
      previewUrl: requireEnv("PREVIEW_URL"),
      bypass: requireEnv("VERCEL_AUTOMATION_BYPASS_SECRET"),
      routes,
      prefixes,
      outDir: requireEnv("OUT_DIR"),
    });
    return;
  }
  if (command === "body") {
    const repo = requireEnv("REPO");
    const sha = requireEnv("SHA");
    const block = buildEvidenceBlock({
      previewUrl: requireEnv("PREVIEW_URL"),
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
