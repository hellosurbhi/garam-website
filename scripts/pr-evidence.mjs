import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

export const BLOCK_START = "<!-- pr-evidence:start -->";
export const BLOCK_END = "<!-- pr-evidence:end -->";
const ALWAYS_ROUTES = ["/", "/tickets"];
const MAX_ROUTES = 6;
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

export function shotFileName(route, viewport) {
  const slug = route === "/" ? "home" : route.slice(1).replaceAll("/", "-");
  return `${slug}-${viewport}.png`;
}

/** Render the markdown that lives between the evidence markers in the PR description. */
export function buildEvidenceBlock({ previewUrl, imageBase, routes, sha }) {
  const lines = [
    BLOCK_START,
    "## Preview and screenshots",
    "",
    `**[Open the live preview](${previewUrl})** (sign in to Vercel if asked)`,
    "",
    `Screenshots of commit \`${sha.slice(0, 7)}\`:`,
    "",
  ];
  for (const route of routes) {
    lines.push(`### \`${route}\``, "", "| Phone | Desktop |", "| --- | --- |");
    const mobile = `${imageBase}/${shotFileName(route, "mobile")}`;
    const desktop = `${imageBase}/${shotFileName(route, "desktop")}`;
    lines.push(
      `| ![${route} on a phone](${mobile}) | ![${route} on desktop](${desktop}) |`,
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

async function shoot({ previewUrl, bypass, routes, outDir }) {
  // WHY dynamic import: unit tests import this file for the pure helpers and
  // must not need a Playwright browser installed.
  const { chromium } = await import("@playwright/test");
  await mkdir(outDir, { recursive: true });
  const browser = await chromium.launch();
  try {
    for (const viewport of VIEWPORTS) {
      // WHY the bypass header + set-cookie: previews are behind Vercel
      // Deployment Protection (they share production secrets), so a bare
      // request is redirected to the Vercel login page. The cookie keeps
      // later asset and server-island requests authorised.
      const context = await browser.newContext({
        viewport: { width: viewport.width, height: viewport.height },
        reducedMotion: "reduce",
        extraHTTPHeaders: {
          "x-vercel-protection-bypass": bypass,
          "x-vercel-set-bypass-cookie": "true",
        },
      });
      const page = await context.newPage();
      for (const route of routes) {
        const response = await page.goto(new URL(route, previewUrl).href, {
          waitUntil: "networkidle",
        });
        if (!response || !response.ok()) {
          throw new Error(
            `Preview ${route} answered ${response?.status() ?? "nothing"}; check VERCEL_AUTOMATION_BYPASS_SECRET`,
          );
        }
        await page.screenshot({
          path: path.join(outDir, shotFileName(route, viewport.name)),
          fullPage: true,
        });
      }
      await context.close();
    }
  } finally {
    await browser.close();
  }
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
    await writeFile(
      path.join(requireEnv("OUT_DIR"), "routes.json"),
      JSON.stringify(routes),
    );
    return;
  }
  if (command === "body") {
    const repo = requireEnv("REPO");
    const sha = requireEnv("SHA");
    const block = buildEvidenceBlock({
      previewUrl: requireEnv("PREVIEW_URL"),
      imageBase: `https://raw.githubusercontent.com/${repo}/pr-screenshots/pr-${requireEnv("PR_NUMBER")}/${sha.slice(0, 7)}`,
      routes,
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
