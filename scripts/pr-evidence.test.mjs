import { describe, expect, it } from "vitest";
import {
  BLOCK_END,
  BLOCK_START,
  buildEvidenceBlock,
  buildImporters,
  dynamicPrefixForPageFile,
  routesFromSitemap,
  selectDynamicPrefixes,
  classifyStatus,
  findChangedBands,
  replaceEvidenceBlock,
  routeForPageFile,
  selectRoutes,
  shotFileName,
} from "./pr-evidence.mjs";

describe("routeForPageFile", () => {
  it("maps static pages and index files", () => {
    expect(routeForPageFile("src/pages/faq.astro")).toBe("/faq");
    expect(routeForPageFile("src/pages/index.astro")).toBe("/");
    expect(routeForPageFile("src/pages/journal/index.astro")).toBe("/journal");
  });
  it("skips dynamic, api, login-gated and non-page files", () => {
    expect(routeForPageFile("src/pages/cities/[slug].astro")).toBeNull();
    expect(routeForPageFile("src/pages/api/go/[slug].ts")).toBeNull();
    expect(routeForPageFile("src/pages/admin.astro")).toBeNull();
    expect(
      routeForPageFile("src/components/tickets/TicketCard.astro"),
    ).toBeNull();
  });
});

describe("selectRoutes", () => {
  it("always includes home and tickets, then changed pages, without duplicates", () => {
    expect(
      selectRoutes(["src/pages/tickets.astro", "src/pages/hosts.astro"]),
    ).toEqual(["/", "/tickets", "/hosts"]);
  });
  it("never drops a changed page", () => {
    const files = Array.from({ length: 20 }, (_, i) => `src/pages/p${i}.astro`);
    expect(selectRoutes(files)).toHaveLength(22);
  });
});

describe("findChangedBands", () => {
  const rows = (length, changed) =>
    Array.from({ length }, (_, y) => (changed.includes(y) ? 10 : 0));

  it("returns nothing when no row differs", () => {
    expect(findChangedBands(rows(500, []))).toEqual({ bands: [] });
  });
  it("ignores rows below the noise threshold", () => {
    const noisy = Array.from({ length: 300 }, () => 1);
    expect(findChangedBands(noisy).bands).toEqual([]);
  });
  it("merges nearby rows into one padded band", () => {
    const { bands } = findChangedBands(rows(1000, [200, 201, 230]));
    expect(bands).toEqual([{ top: 176, bottom: 255 }]);
  });
  it("keeps distant changes as separate bands and clamps to the page", () => {
    const { bands } = findChangedBands(rows(1000, [5, 600]));
    expect(bands).toEqual([
      { top: 0, bottom: 30 },
      { top: 576, bottom: 625 },
    ]);
  });
  it("never caps: a tall change and many bands are all returned in full", () => {
    const tall = findChangedBands(Array.from({ length: 3000 }, () => 10));
    expect(tall.bands).toEqual([{ top: 0, bottom: 3000 }]);
    const many = findChangedBands(
      rows(3000, [100, 400, 700, 1000, 1300, 1600]),
    );
    expect(many.bands).toHaveLength(6);
  });
});

describe("evidence block", () => {
  const changedBand = { top: 0, bottom: 100 };
  const block = buildEvidenceBlock({
    previewUrl: "https://preview.example.vercel.app",
    imageBase: "https://raw.example/pr-1/abc1234",
    results: [
      {
        route: "/",
        viewport: "mobile",
        state: "changed",
        bands: [changedBand],
      },
      { route: "/", viewport: "desktop", state: "changed", bands: [] },
      { route: "/faq", viewport: "mobile", state: "changed", bands: [] },
      { route: "/faq", viewport: "desktop", state: "changed", bands: [] },
    ],
    sha: "abc1234def",
  });

  it("puts the preview link first and a before and after pair per changed band", () => {
    expect(block.startsWith(BLOCK_START)).toBe(true);
    expect(block.endsWith(BLOCK_END)).toBe(true);
    expect(block).toContain("(https://preview.example.vercel.app)");
    expect(block).toContain(`/${shotFileName("/", "mobile", 1, "before")}`);
    expect(block).toContain(`/${shotFileName("/", "mobile", 1, "after")}`);
  });

  it("lists only changed pages and counts the rest in one line", () => {
    expect(block).not.toContain("### `/faq`");
    expect(block).toContain("pages at commit");
    expect(block).not.toContain("No visible change.");
    expect(block).not.toContain("faq-mobile");
    expect(block).not.toContain("home-desktop");
  });

  it("appends when absent and keeps the hand-written body", () => {
    const body = "## What\nHand written\n\n## Operator steps\n1. Do it";
    const out = replaceEvidenceBlock(body, block);
    expect(out.startsWith(body)).toBe(true);
    expect(out).toContain(block);
  });

  it("replaces in place on a second run instead of duplicating", () => {
    const first = replaceEvidenceBlock("Intro\n", block);
    const next = buildEvidenceBlock({
      previewUrl: "https://new.example",
      imageBase: "https://raw.example/pr-1/fff0000",
      results: [
        { route: "/", viewport: "mobile", state: "changed", bands: [] },
      ],
      sha: "fff0000aaa",
    });
    const second = replaceEvidenceBlock(`${first}\nTrailing text`, next);
    expect(second.match(/pr-evidence:start/g)).toHaveLength(1);
    expect(second).toContain("https://new.example");
    expect(second).not.toContain("preview.example.vercel.app");
    expect(second.endsWith("\nTrailing text")).toBe(true);
  });

  it("handles an empty or missing body", () => {
    expect(replaceEvidenceBlock(null, block)).toContain(BLOCK_START);
  });
});

describe("classifyStatus", () => {
  it("separates a missing page from real failures", () => {
    expect(classifyStatus(200)).toBe("ok");
    expect(classifyStatus(404)).toBe("missing");
    for (const status of [0, 401, 403, 500, 502]) {
      expect(classifyStatus(status)).toBe("error");
    }
  });
});

describe("new and removed pages", () => {
  const block = buildEvidenceBlock({
    previewUrl: "https://p.example",
    imageBase: "https://raw.example/pr-1/abc1234",
    results: [
      { route: "/new", viewport: "mobile", state: "new", bands: [] },
      { route: "/gone", viewport: "desktop", state: "removed", bands: [] },
    ],
    sha: "abc1234def",
  });
  it("shows the lone image for each and says why", () => {
    expect(block).toContain("new page, no live version to compare");
    expect(block).toContain(
      `/${shotFileName("/new", "mobile", "new", "after")}`,
    );
    expect(block).toContain("page removed by this PR");
    expect(block).toContain(
      `/${shotFileName("/gone", "desktop", "removed", "before")}`,
    );
    expect(block).not.toContain("No visible change");
  });
});

describe("routes reached through imports", () => {
  const sources = {
    "src/pages/apply.astro": 'import ApplyPage from "@/components/ApplyPage";',
    "src/pages/faq.astro": 'import Layout from "../layouts/Base.astro";',
    "src/components/ApplyPage.tsx":
      'import styles from "./ApplyPage.module.css";',
    "src/components/ApplyPage.module.css": "",
    "src/layouts/Base.astro": 'import "@/index.css";',
    "src/index.css": "",
    "src/pages/admin/index.astro":
      'import ApplyPage from "@/components/ApplyPage";',
  };
  const importers = buildImporters(sources);
  const pages = Object.keys(sources).filter((f) => f.startsWith("src/pages/"));
  it("maps a component stylesheet to the page that renders it", () => {
    const routes = selectRoutes(
      ["src/components/ApplyPage.module.css"],
      importers,
      pages,
    );
    expect(routes).toContain("/apply");
    expect(routes).not.toContain("/faq");
  });
  it("maps a global stylesheet to every page through the layout", () => {
    const routes = selectRoutes(["src/index.css"], importers, pages);
    expect(routes).toEqual(expect.arrayContaining(["/faq"]));
  });
  it("sends every static page for a public asset", () => {
    const routes = selectRoutes(["public/images/logo.svg"], importers, pages);
    expect(routes).toEqual(expect.arrayContaining(["/apply", "/faq"]));
  });
  it("never screenshots the admin page", () => {
    const routes = selectRoutes(
      ["src/components/ApplyPage.tsx"],
      importers,
      pages,
    );
    expect(routes).not.toContain("/admin");
  });
});

describe("dynamic templates", () => {
  it("finds the URL prefix of a single [param] template", () => {
    expect(dynamicPrefixForPageFile("src/pages/cities/[slug].astro")).toBe(
      "/cities/",
    );
    expect(dynamicPrefixForPageFile("src/pages/[slug].astro")).toBe("/");
    expect(dynamicPrefixForPageFile("src/pages/api/go/[slug].ts")).toBeNull();
    expect(dynamicPrefixForPageFile("src/pages/tickets.astro")).toBeNull();
  });
  it("picks a template when a component it imports changes", () => {
    const sources = {
      "src/pages/cities/[slug].astro":
        'import Hero from "@/components/CityHero.astro";',
      "src/components/CityHero.astro": "",
    };
    expect(
      selectDynamicPrefixes(
        ["src/components/CityHero.astro"],
        buildImporters(sources),
        Object.keys(sources),
      ),
    ).toEqual(["/cities/"]);
  });
  it("expands a prefix to every concrete route in the sitemap", () => {
    const xml = `<urlset>
      <url><loc>https://x.test/cities/austin/</loc></url>
      <url><loc>https://x.test/cities/chicago</loc></url>
      <url><loc>https://x.test/cities/austin/deep</loc></url>
      <url><loc>https://x.test/events/nyc</loc></url>
    </urlset>`;
    expect(routesFromSitemap(xml, ["/cities/"]).sort()).toEqual([
      "/cities/austin",
      "/cities/chicago",
    ]);
  });
});
