import { mkdir, mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  BLOCK_END,
  BLOCK_START,
  assertLocalUrl,
  changedAssetNames,
  classifyPageChange,
  listRoutes,
  templateFinder,
  pageFingerprint,
  sampleRoutes,
  selectRoutesToShoot,
  markupEditSignature,
  markupEditShape,
  diffLines,
  buildEvidenceBlock,
  classifyStatus,
  findChangedBands,
  replaceEvidenceBlock,
  shotFileName,
} from "./pr-evidence.mjs";

describe("findChangedBands", () => {
  it("gives routes that flatten to the same slug different file names", () => {
    expect(shotFileName("/about-us", "mobile", 1, "after")).not.toBe(
      shotFileName("/about/us", "mobile", 1, "after"),
    );
  });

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

describe("evidence block size budget", () => {
  const many = Array.from({ length: 600 }, (_, i) => ({
    route: `/journal/post-${i}`,
    viewport: "desktop",
    state: "changed",
    bands: [{ top: 0, bottom: 100 }],
  }));
  const results = [
    {
      route: "/",
      viewport: "desktop",
      state: "changed",
      bands: [{ top: 0, bottom: 100 }],
    },
    ...many,
  ];
  const block = buildEvidenceBlock({
    previewUrl: "",
    imageBase: "https://raw.example/pr-1/abc1234",
    results,
    sha: "abc1234def",
  });

  it("stays under GitHub's description limit however many pages changed", () => {
    expect(block.length).toBeLessThan(60000);
  });

  it("shows lone pages first and names what it left out by folder", () => {
    expect(block).toContain("### `/`");
    expect(block).toContain("### Not shown here");
    expect(block).toMatch(/`\/journal\/`: \d+ pages/);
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
    expect(block).toContain("new page, no earlier version to compare");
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

describe("screenshots never reach the live site or a preview", () => {
  it("accepts only this machine", () => {
    expect(() => assertLocalUrl("http://127.0.0.1:4331")).not.toThrow();
    expect(() => assertLocalUrl("http://localhost:4332")).not.toThrow();
  });

  it("refuses the live site, a Vercel preview and look-alike hosts", () => {
    for (const url of [
      "https://garammasaladating.com",
      "https://garam-website-git-fix-x.vercel.app",
      "http://127.0.0.1.evil.example",
      "http://localhost.evil.example",
    ]) {
      expect(() => assertLocalUrl(url)).toThrow(/not a local address/);
    }
  });
});

describe("only pages that changed are photographed", () => {
  const read = (files) => (ref) => files[ref] ?? null;

  it("ignores a rebuilt asset filename when nothing inside it changed", () => {
    const a = pageFingerprint(
      '<link href="/_astro/index.AAAAAAAA.css">',
      read({ "/_astro/index.AAAAAAAA.css": "x" }),
    );
    const b = pageFingerprint(
      '<link href="/_astro/index.BBBBBBBB.css">',
      read({ "/_astro/index.BBBBBBBB.css": "x" }),
    );
    expect(classifyPageChange(a, b)).toBe("same");
  });

  it("separates a markup change from a stylesheet-only change", () => {
    const base = pageFingerprint(
      '<p>a</p><link href="/_astro/i.AAAAAAAA.css">',
      read({ "/_astro/i.AAAAAAAA.css": "x" }),
    );
    const markup = pageFingerprint(
      '<p>b</p><link href="/_astro/i.AAAAAAAA.css">',
      read({ "/_astro/i.AAAAAAAA.css": "x" }),
    );
    const style = pageFingerprint(
      '<p>a</p><link href="/_astro/i.BBBBBBBB.css">',
      read({ "/_astro/i.BBBBBBBB.css": "y" }),
    );
    expect(classifyPageChange(base, markup)).toBe("html");
    expect(classifyPageChange(base, style)).toBe("assets");
  });

  it("catches a replaced public image that keeps its file name", () => {
    const html = '<img src="/images/hosts/hosts.webp"><a href="/tickets">t</a>';
    const before = pageFingerprint(
      html,
      read({ "/images/hosts/hosts.webp": "old" }),
    );
    const after = pageFingerprint(
      html,
      read({ "/images/hosts/hosts.webp": "new" }),
    );
    expect(classifyPageChange(before, after)).toBe("assets");
  });

  it("does not treat an absolute external image as a local asset", () => {
    const html = '<img src="https://i.ytimg.com/vi/x/hq.jpg">';
    const reads = [];
    pageFingerprint(html, (ref) => (reads.push(ref), null));
    expect(reads).toEqual([]);
  });

  it("keeps a separate photo for pages whose different images changed", () => {
    const changes = new Map(
      ["a", "b", "c", "d"].map((x) => [`/events/${x}`, "assets"]),
    );
    const signatures = new Map(
      ["a", "b", "c", "d"].map((x) => [`/events/${x}`, `/images/${x}.webp`]),
    );
    const chosen = selectRoutesToShoot({
      changes,
      templateOf: (route) => (route.startsWith("/events/") ? "/events/" : null),
      always: [],
      signatures,
    });
    expect(chosen.sort()).toEqual([
      "/events/a",
      "/events/b",
      "/events/c",
      "/events/d",
    ]);
  });

  it("samples template pages that got the identical markup edit", () => {
    const routes = Array.from({ length: 20 }, (_, i) => `/journal/p${i}`);
    const changes = new Map(routes.map((r) => [r, "html"]));
    const edit = markupEditSignature(
      "<ul><li>a</li></ul>",
      "<ul><li>a</li><li>b</li></ul>",
    );
    const signatures = new Map(routes.map((r) => [r, edit]));
    const chosen = selectRoutesToShoot({
      changes,
      templateOf: (route) =>
        route.startsWith("/journal/") ? "/journal/" : null,
      always: [],
      signatures,
    });
    expect(chosen).toHaveLength(3);
  });

  it("still photographs a template page whose edit differs from the rest", () => {
    const routes = [
      ...Array.from({ length: 10 }, (_, i) => `/cities/c${i}`),
      "/cities/toronto",
    ];
    const changes = new Map(routes.map((r) => [r, "html"]));
    const shared = markupEditSignature("<p>a</p>", "<p>a</p><p>link</p>");
    const own = markupEditSignature(
      "<p>a</p>",
      "<p>a</p><p>link</p><h1>live</h1>",
    );
    const signatures = new Map(
      routes.map((r) => [r, r === "/cities/toronto" ? own : shared]),
    );
    const chosen = selectRoutesToShoot({
      changes,
      templateOf: (route) => (route.startsWith("/cities/") ? "/cities/" : null),
      always: [],
      signatures,
    });
    expect(chosen).toContain("/cities/toronto");
    expect(chosen).toHaveLength(4);
  });

  it("treats a whitespace-only reformat as no change", () => {
    const before = pageFingerprint("<div><p>a</p></div>", read({}));
    const after = pageFingerprint("<div>\n    <p>a</p>\n  </div>", read({}));
    expect(classifyPageChange(before, after)).toBe("same");
  });

  it("catches a removed inline space and a re-indented pre block", () => {
    const spaced = pageFingerprint("<p><a>x</a> <a>y</a></p>", read({}));
    const tight = pageFingerprint("<p><a>x</a><a>y</a></p>", read({}));
    expect(classifyPageChange(spaced, tight)).toBe("html");
    const pre = pageFingerprint("<pre>a\n  b</pre>", read({}));
    const reindented = pageFingerprint("<pre>a\n    b</pre>", read({}));
    expect(classifyPageChange(pre, reindented)).toBe("html");
  });

  it("gives a duplicated card and a reordered list their own edit", () => {
    const base = "<ul><li>a</li><li>b</li></ul>";
    const plain = markupEditSignature(base, base + "<p>z</p>");
    const duplicated = markupEditSignature(
      base,
      "<ul><li>a</li><li>b</li><li>b</li></ul>",
    );
    const reordered = markupEditSignature(
      base,
      "<ul><li>b</li><li>a</li></ul>",
    );
    expect(duplicated).not.toBe(plain);
    expect(reordered).not.toBe(plain);
    expect(reordered).not.toBe(duplicated);
    expect(markupEditSignature(base, base)).toBe(
      markupEditSignature(base, base),
    );
  });

  it("treats a reindent around pre and script blocks as no change", () => {
    const before = pageFingerprint(
      "<div><pre>a\n b</pre><script>x()</script></div>",
      read({}),
    );
    const after = pageFingerprint(
      "<div>\n  <pre>a\n b</pre>\n  <script>x()</script>\n</div>",
      read({}),
    );
    expect(classifyPageChange(before, after)).toBe("same");
  });

  it("separates no inline gap from a doubled one only by whether a gap exists", () => {
    const none = pageFingerprint("<p><a>x</a><a>y</a></p>", read({}));
    const wide = pageFingerprint("<p><a>x</a>  <a>y</a></p>", read({}));
    const one = pageFingerprint("<p><a>x</a> <a>y</a></p>", read({}));
    expect(classifyPageChange(none, wide)).toBe("html");
    expect(classifyPageChange(one, wide)).toBe("same");
  });

  it("still sees a reorder on a page that also got the shared addition", () => {
    const base = "<ul><li>a</li><li>b</li></ul><p>end</p>";
    const shared = markupEditSignature(base, base + "<i>new</i>");
    const both = markupEditSignature(
      base,
      "<ul><li>b</li><li>a</li></ul><p>end</p><i>new</i>",
    );
    expect(both).not.toBe(shared);
  });

  it("groups pages that share a nested insertion before unique content", () => {
    const sigs = Array.from({ length: 20 }, (_, i) =>
      markupEditSignature(
        `<ul><li><a>x</a></li></ul><p>page ${i}</p>`,
        `<ul><li><a>x</a></li><li><a>x</a></li></ul><p>page ${i}</p>`,
      ),
    );
    expect(new Set(sigs).size).toBe(1);
  });

  it("sees a repeated-line reorder beside a shared addition", () => {
    const base = "<i>a</i><b>b</b><i>a</i>";
    const shared = markupEditSignature(base, base + "<u>new</u>");
    const both = markupEditSignature(
      base,
      "<i>a</i><i>a</i><b>b</b><u>new</u>",
    );
    expect(both).not.toBe(shared);
  });

  it("diffs a large page with a small edit quickly and exactly", () => {
    const rows = Array.from({ length: 8000 }, (_, i) => `<li>${i}</li>`);
    const before = rows.join("");
    const after = [
      ...rows.slice(0, 4000),
      "<li>new</li>",
      ...rows.slice(4000),
    ].join("");
    const started = Date.now();
    const edits = diffLines(
      before.replace(/></g, ">\n<").split("\n"),
      after.replace(/></g, ">\n<").split("\n"),
    );
    expect(edits).toEqual([{ sign: "+", line: "<li>new</li>" }]);
    expect(Date.now() - started).toBeLessThan(1000);
  });

  it("gives each over-cap page its own signature", () => {
    const big = (tag) =>
      Array.from({ length: 2000 }, (_, i) => `<li>${tag}${i}</li>`).join("");
    const sigs = ["a", "b", "c"].map((t) =>
      markupEditSignature("<ul></ul>", `<ul>${big(t)}</ul>`),
    );
    expect(new Set(sigs).size).toBe(3);
  });

  it("ignores indentation between scripts in the head", () => {
    const tight = pageFingerprint(
      "<html><head><script>a()</script><script>b()</script></head><body></body></html>",
      read({}),
    );
    const spaced = pageFingerprint(
      "<html><head>\n  <script>a()</script>\n  <script>b()</script>\n</head><body></body></html>",
      read({}),
    );
    expect(classifyPageChange(tight, spaced)).toBe("same");
  });

  it("keeps a space beside an inline control", () => {
    const spaced = pageFingerprint(
      "<p><a>x</a> <textarea>y</textarea></p>",
      read({}),
    );
    const tight = pageFingerprint(
      "<p><a>x</a><textarea>y</textarea></p>",
      read({}),
    );
    expect(classifyPageChange(spaced, tight)).toBe("html");
  });

  it("gives each page shape in a template its own sample", () => {
    const open = pageFingerprint('<p class="a b">x</p>', read({}));
    const soldOut = pageFingerprint('<p class="a sold">x</p>', read({}));
    const twin = pageFingerprint('<p class="b a">y</p>', read({}));
    expect(open.shape).not.toBe(soldOut.shape);
    expect(open.shape).toBe(twin.shape);
  });

  it("names which asset files differ", () => {
    const before = pageFingerprint(
      '<img src="/images/a.webp"><img src="/images/b.webp">',
      read({ "/images/a.webp": "1", "/images/b.webp": "2" }),
    );
    const after = pageFingerprint(
      '<img src="/images/a.webp"><img src="/images/b.webp">',
      read({ "/images/a.webp": "1", "/images/b.webp": "3" }),
    );
    expect(changedAssetNames(before, after)).toEqual(["/images/b.webp"]);
  });

  it("treats a page that exists on one side only as new or removed", () => {
    const page = pageFingerprint("<p>a</p>", read({}));
    expect(classifyPageChange(null, page)).toBe("new");
    expect(classifyPageChange(page, null)).toBe("removed");
  });

  it("samples evenly across a template and never exceeds its size", () => {
    const routes = Array.from({ length: 10 }, (_, i) => `/cities/c${i}`);
    expect(sampleRoutes(routes)).toEqual([
      "/cities/c0",
      "/cities/c5",
      "/cities/c9",
    ]);
    expect(sampleRoutes(["/cities/a", "/cities/b"])).toHaveLength(2);
  });

  it("photographs every markup change but only a sample of style-only template pages", () => {
    const changes = new Map([
      ["/about", "assets"],
      ["/cities/boston", "html"],
      ["/cities/a", "assets"],
      ["/cities/b", "assets"],
      ["/cities/c", "assets"],
      ["/cities/d", "assets"],
      ["/cities/e", "same"],
    ]);
    const chosen = selectRoutesToShoot({
      changes,
      templateOf: (route) => (route.startsWith("/cities/") ? "/cities/" : null),
      always: ["/", "/tickets"],
    });
    expect(chosen).toEqual(
      expect.arrayContaining(["/", "/tickets", "/about", "/cities/boston"]),
    );
    expect(chosen).not.toContain("/cities/e");
    expect(chosen.filter((r) => r.startsWith("/cities/"))).toHaveLength(1 + 3);
  });
});

describe("pages are found from the built output", () => {
  it("lists every built page as its public route", async () => {
    const dir = await mkdtemp(path.join(tmpdir(), "pages-"));
    await mkdir(path.join(dir, "cities", "nyc"), { recursive: true });
    await writeFile(path.join(dir, "index.html"), "");
    await writeFile(path.join(dir, "faq.html"), "");
    await writeFile(path.join(dir, "cities", "nyc", "index.html"), "");
    await writeFile(path.join(dir, "cities", "style.css"), "");
    expect((await listRoutes(dir)).sort()).toEqual([
      "/",
      "/cities/nyc",
      "/faq",
    ]);
  });

  it("treats a folder with many pages as one template and a small one as static", () => {
    const cities = Array.from({ length: 9 }, (_, i) => `/cities/c${i}`);
    const templateOf = templateFinder([
      ...cities,
      "/journal/a",
      "/journal/b",
      "/faq",
    ]);
    expect(templateOf("/cities/c3")).toBe("/cities/");
    expect(templateOf("/journal/a")).toBeNull();
    expect(templateOf("/faq")).toBeNull();
  });
});

describe("the description says what the before image is", () => {
  const block = buildEvidenceBlock({
    previewUrl: null,
    baseSha: "1234567890",
    imageBase: "https://raw.example/pr-1/abc1234",
    results: [
      {
        route: "/",
        viewport: "mobile",
        state: "changed",
        bands: [{ top: 0, bottom: 9 }],
      },
    ],
    sha: "abc1234def",
  });
  it("names the start commit, discloses local builds and sampling, and omits a missing preview link", () => {
    expect(block).toContain("`1234567`");
    expect(block).not.toContain("live now");
    expect(block).toContain("local builds");
    expect(block).toContain("up to 3 examples");
    expect(block).not.toContain("Open the live preview");
  });
});

describe("template-wide layout edits", () => {
  const page = (city) =>
    `<div class="a"><h2 class="t">Tell me when ${city} has a date</h2></div>`;
  const before = '<div class="a"><p class="old">Soon</p></div>';
  const routes = Array.from({ length: 12 }, (_, i) => `/cities/c${i}`);
  const select = (edited) =>
    selectRoutesToShoot({
      changes: new Map(edited.map((route) => [route, "html"])),
      templateOf: () => "/cities/",
      always: [],
      signatures: new Map(
        edited.map((r) => [r, markupEditSignature(before, page(r), r)]),
      ),
      shapes: new Map(
        edited.map((r) => [r, markupEditShape(before, page(r), r)]),
      ),
    });

  it("samples many pages that differ only in their words", () => {
    expect(select(routes)).toHaveLength(3);
  });

  it("separates a page that also reorders its content", () => {
    const before = "<ul><li>one</li><li>two</li></ul>";
    const added = `${before}<i>new</i>`;
    const swapped = "<ul><li>two</li><li>one</li></ul><i>new</i>";
    expect(markupEditShape(before, swapped, "/a")).not.toBe(
      markupEditShape(before, added, "/b"),
    );
  });

  it("separates a doubled block and a different picture", () => {
    const shape = (after) => markupEditShape("<div></div>", after, "/a");
    const once = '<div></div><p class="n">a</p>';
    expect(shape(`${once}<p class="n">b</p>`)).not.toBe(shape(once));
    expect(shape('<div></div><img src="/one.jpg">')).not.toBe(
      shape('<div></div><img src="/two.jpg">'),
    );
  });

  it("separates the same additions in another order or size", () => {
    const shape = (after) => markupEditShape("<div></div>", after, "/a");
    expect(shape("<div></div><h2>a</h2><p>b</p>")).not.toBe(
      shape("<div></div><p>b</p><h2>a</h2>"),
    );
    expect(shape('<div></div><img src="/a.jpg" width="100">')).not.toBe(
      shape('<div></div><img src="/a.jpg" width="1000">'),
    );
  });

  it("photographs each of a handful of differently worded pages", () => {
    expect(select(routes.slice(0, 5))).toHaveLength(5);
  });
});

describe("layout changes inside a line or a style block", () => {
  const shape = (before, after) => markupEditShape(before, after, "/a");

  it("tells nested classes apart", () => {
    const p = (c) => `<p>Meet <span class="${c}">the hosts</span></p>`;
    expect(shape("<div></div>", p("small"))).not.toBe(
      shape("<div></div>", p("huge")),
    );
  });

  it("tells style rules apart", () => {
    const css = (rule) => `<style>\n.hero {\n  ${rule}\n}\n</style>`;
    const before = css("color: black;");
    expect(shape(before, css("color: red;"))).not.toBe(
      shape(before, css("display: none;")),
    );
  });
});
