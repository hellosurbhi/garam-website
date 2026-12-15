import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

export const BLOCK_START = "<!-- pr-evidence:start -->";
export const BLOCK_END = "<!-- pr-evidence:end -->";
const ALWAYS_ROUTES = ["/", "/tickets"];
const MAX_ROUTES = 6;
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
  maxBandHeight: 900,
  maxBands: 3,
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

/** Routes to screenshot: the two money pages always, plus every static page the PR changed. */
export function selectRoutes(changedFiles) {
  const routes = new Set(ALWAYS_ROUTES);
  for (const file of changedFiles) {
    const route = routeForPageFile(file);
    if (route) routes.add(route);
  }
  return [...routes].slice(0, MAX_ROUTES);
}

export function shotFileName(route, viewport, band, side) {
  const slug = route === "/" ? "home" : route.slice(1).replaceAll("/", "-");
  return `${slug}-${viewport}-${band}-${side}.png`;
}

/**
 * Turn per-row changed-pixel counts into crop bands: rows with enough changed
 * pixels are merged when close together, padded, and capped in height and count.
 * Pure so it can be tested without a browser.
 */
export function findChangedBands(rowDiffs, options = {}) {
  const { minPixels, mergeGap, pad, maxBandHeight, maxBands } = {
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
  const bands = runs.map(({ top, bottom }) => {
    const paddedTop = Math.max(0, top - pad);
    const paddedBottom = Math.min(rowDiffs.length, bottom + 1 + pad);
    const truncated = paddedBottom - paddedTop > maxBandHeight;
    return {
      top: paddedTop,
      bottom: truncated ? paddedTop + maxBandHeight : paddedBottom,
      truncated,
    };
  });
  return {
    bands: bands.slice(0, maxBands),
    omitted: Math.max(0, bands.length - maxBands),
  };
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
    `Only the areas that differ from the live site, at commit \`${sha.slice(0, 7)}\`. Left is live now, right is this PR.`,
    "",
  ];
  const routes = [...new Set(results.map((r) => r.route))];
  for (const route of routes) {
    const shots = results.filter((r) => r.route === route);
    lines.push(`### \`${route}\``, "");
    if (shots.every((r) => r.bands.length === 0)) {
      lines.push("No visible change.", "");
      continue;
    }
    for (const { viewport, bands, omitted } of shots) {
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
      const notes = [];
      if (bands.some((b) => b.truncated))
        notes.push("a tall area is cut short, the layout shifted below it");
      if (omitted > 0)
        notes.push(
          `${omitted} more changed area${omitted === 1 ? "" : "s"} not shown`,
        );
      lines.push("", ...(notes.length ? [`_${notes.join("; ")}_`, ""] : []));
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

async function capture(browser, viewport, url, route, headers) {
  const context = await browser.newContext({
    viewport: { width: viewport.width, height: viewport.height },
    reducedMotion: "reduce",
    extraHTTPHeaders: headers,
  });
  try {
    const page = await context.newPage();
    const response = await page.goto(new URL(route, url).href, {
      waitUntil: "networkidle",
    });
    if (!response || !response.ok()) {
      throw new Error(
        `${url}${route} answered ${response?.status() ?? "nothing"}; check VERCEL_AUTOMATION_BYPASS_SECRET`,
      );
    }
    await page.addStyleTag({
      content: `${HIDDEN_SELECTORS} { display: none !important; }`,
    });
    return (await page.screenshot({ fullPage: true })).toString("base64");
  } finally {
    await context.close();
  }
}

async function shoot({ previewUrl, bypass, routes, outDir }) {
  // WHY dynamic import: unit tests import this file for the pure helpers and
  // must not need a Playwright browser installed.
  const { chromium } = await import("@playwright/test");
  await mkdir(outDir, { recursive: true });
  const browser = await chromium.launch();
  const results = [];
  try {
    // A blank page is only used as a canvas to compare and crop PNGs, so no
    // image library is added to the project.
    const canvasPage = await (await browser.newContext()).newPage();
    for (const viewport of VIEWPORTS) {
      for (const route of routes) {
        // WHY the bypass header + set-cookie on the preview only: previews are
        // behind Vercel Deployment Protection (they share production secrets),
        // so a bare request is redirected to the Vercel login page. The live
        // site is public and must not receive the secret.
        const after = await capture(browser, viewport, previewUrl, route, {
          "x-vercel-protection-bypass": bypass,
          "x-vercel-set-bypass-cookie": "true",
        });
        const before = await capture(
          browser,
          viewport,
          BASELINE_URL,
          route,
          {},
        );
        const rows = await compareInBrowser(canvasPage, before, after);
        const { bands, omitted } = findChangedBands(rows);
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
              path.join(
                outDir,
                shotFileName(route, viewport.name, i + 1, side),
              ),
              Buffer.from(png, "base64"),
            );
          }
        }
        results.push({ route, viewport: viewport.name, bands, omitted });
      }
    }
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
  const update = await fetch(url, {
    method: "PATCH",
    headers,
    body: JSON.stringify({ body: replaceEvidenceBlock(body, block) }),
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
  const routes = selectRoutes(changed);
  if (command === "shoot") {
    await shoot({
      previewUrl: requireEnv("PREVIEW_URL"),
      bypass: requireEnv("VERCEL_AUTOMATION_BYPASS_SECRET"),
      routes,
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
