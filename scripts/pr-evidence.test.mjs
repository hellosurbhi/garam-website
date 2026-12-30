import { rewriteCss } from "./pr-evidence/css.mjs";
import { cssReferences } from "./pr-evidence/css.mjs";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { JSDOM } from "jsdom";
import { afterAll, describe, expect, it, vi } from "vitest";
import {
  changedAssetNames,
  classifyPageChange,
  compareBuilds,
  groupStyleSightings,
  listRoutes,
  normalizeWhitespace,
  pageEntries,
  pageFingerprint,
  sampleRoutes,
  selectStylePages,
  takeTurns,
  templateFinder,
  restyledPart,
  restyledParts,
  absoluteReferences,
  spacingEdit,
  sourceSpacing,
  withoutNoscript,
  paintedRects,
  editedParts,
  sameTree,
  fullReport,
  styleDigest,
  styleVariants,
  candidateSightings,
  paintArea,
  explainsResize,
  followsItsContent,
  sizeNote,
  sizeNotes,
} from "./pr-evidence.mjs";
import {
  alignLists,
  isPainted,
  describeWords,
  describeBlocks,
  foldSameWords,
  groupChanges,
  overlayWords,
  pageChanges,
  frameParts,
  splitsWhole,
} from "./pr-evidence/changes.mjs";
import {
  firstStrayRow,
  pictureRects,
  pictureZone,
  assertLocalUrl,
  classifyStatus,
  cropRegion,
  firstCluster,
  growCrop,
  snapCrop,
  findNode,
  nodeAt,
  focusable,
  openAnswers,
  stampExtras,
  stampSource,
  differingPixels,
  followRedirects,
  STYLE_PROPERTIES,
} from "./pr-evidence/capture.mjs";
import {
  BLOCK_END,
  BLOCK_START,
  MAX_ENTRIES,
  REPORT_VERSION,
  buildEvidenceBlock,
  buildFailureBlock,
  replaceEvidenceBlock,
  validateReport,
} from "./pr-evidence/publish.mjs";

const scratch = [];
const tempDir = async () => {
  const dir = await mkdtemp(path.join(tmpdir(), "pr-evidence-"));
  scratch.push(dir);
  return dir;
};
afterAll(() =>
  Promise.all(scratch.map((d) => rm(d, { recursive: true, force: true }))),
);

const doc = (body) => new DOMParser().parseFromString(body, "text/html");
const page = ({ main = "<h1>Title</h1><p>Body</p>", footer = "" } = {}) =>
  `<body><nav class="page-nav"><a href="/">Home</a></nav>
   <main><section class="intro">${main}</section></main>
   <footer class="home-footer"><ul><li><a href="/cities/boston">Boston</a></li>${footer}</ul></footer></body>`;
const toronto = '<li><a href="/cities/toronto">Toronto</a></li>';
const cityTemplate = (route) =>
  route.startsWith("/cities/") ? "/cities/" : null;
const changesFor = (routes, before, after) =>
  new Map(routes.map((r) => [r, pageChanges(doc(before(r)), doc(after(r)))]));
const entriesFor = (pages) => foldSameWords(groupChanges(pages, cityTemplate));

// WHY longer than the 5s default: these tests read multi megabyte inputs and
// hundreds of pages, which takes 3s here and more than 5s on a CI runner with
// coverage on. The default made the required check fail at random.
vi.setConfig({ testTimeout: 30_000 });

describe("one entry per change, not per page", () => {
  it("reports a footer link added to 240 pages once", () => {
    const routes = [
      "/",
      "/faq",
      "/tickets",
      ...Array.from({ length: 237 }, (_, i) => `/cities/c${i}`),
    ];
    const entries = entriesFor(
      changesFor(
        routes,
        () => page(),
        () => page({ footer: toronto }),
      ),
    );
    expect(entries).toHaveLength(1);
    expect(entries[0]).toMatchObject({
      places: ["Footer"],
      added: "Toronto",
      removed: "",
      variants: 1,
      example: "/tickets",
    });
    expect(entries[0].routes).toHaveLength(240);
  });

  it("merges a template slot that holds different words on every page", () => {
    const routes = Array.from({ length: 300 }, (_, i) => `/cities/c${i}`);
    const entries = entriesFor(
      changesFor(
        routes,
        () => page(),
        (r) =>
          page({
            main: `<h1>Title</h1><p>Body</p><a href="${r}/x" data-slug="${r.slice(8)}">See ${r.slice(8)}</a>`,
          }),
      ),
    );
    expect(entries).toHaveLength(1);
    expect(entries[0].variants).toBeGreaterThan(1);
    expect(entries[0].routes).toHaveLength(300);
  });

  it("keeps a page whose change has a different shape separate", () => {
    const routes = Array.from({ length: 10 }, (_, i) => `/cities/c${i}`);
    const entries = entriesFor(
      changesFor(
        routes,
        () => page(),
        (r) =>
          page({
            main:
              r === "/cities/c4"
                ? '<h1>Title</h1><p>Body</p><img src="/a.webp" alt="Poster">'
                : "<h1>Title</h1><p>Body changed</p>",
          }),
      ),
    );
    expect(entries.map((e) => e.routes.length)).toEqual([9, 1]);
    expect(entries[1]).toMatchObject({
      added: "Poster",
      example: "/cities/c4",
    });
  });

  it("folds the same words added in two places under one entry", () => {
    const entries = entriesFor(
      changesFor(
        ["/tickets"],
        () => page(),
        () =>
          page({
            main: "<h1>Title</h1><p>Body</p><p>Toronto</p>",
            footer: toronto,
          }),
      ),
    );
    expect(entries).toHaveLength(1);
    expect(entries[0].places).toHaveLength(2);
  });

  it("calls a reordered link a move", () => {
    const list = (items) => `<body><footer><ul>${items}</ul></footer></body>`;
    const [a, b] = ["<li>Boston</li>", "<li>New York</li>"];
    const [first] = entriesFor(
      changesFor(
        ["/faq"],
        () => list(a + b),
        () => list(b + a),
      ),
    );
    expect(first).toMatchObject({ added: "", removed: "" });
    expect(first.note).toBe("order changed");
  });

  it("reports an inserted section once without moving the ones after it", () => {
    const sections = (extra) =>
      `<body><main><div><section class="a"><h2>One</h2></section>${extra}<section class="a"><h2>Two</h2></section><section class="a"><h2>Three</h2></section></div></main></body>`;
    const changes = pageChanges(
      doc(sections("")),
      doc(sections('<section class="a"><h2>New</h2></section>')),
    );
    expect(changes).toHaveLength(1);
    expect(changes[0]).toMatchObject({ label: 'Section "New"', before: null });
    expect(changes[0].changes[0].type).toBe("added");
  });

  it("ignores rebuilt asset names, build ids and hidden parts", () => {
    const build = (uid, hash, secret) =>
      `<body><main><astro-island uid="${uid}" component-url="/_astro/Form.${hash}.js"><p>Form</p></astro-island><img src="/_astro/a.${hash}.webp" alt="a"></main><dialog>${secret}</dialog><script>${secret}</script></body>`;
    expect(
      pageChanges(
        doc(build("one", "AAAAAAAA", "x")),
        doc(build("two", "BBBBBBBB", "y")),
      ),
    ).toEqual([]);
  });

  it("aligns around an insertion instead of pairing by position", () => {
    const same = (x) => x;
    expect(alignLists(["a", "b"], ["new", "a", "b"], same, same)).toEqual([
      { before: null, after: 0 },
      { before: 0, after: 1, same: true },
      { before: 1, after: 2, same: true },
    ]);
  });

  it("groups new pages by template", () => {
    expect(
      pageEntries(
        ["/cities/a", "/cities/b", "/about-us"],
        "new",
        cityTemplate,
      ).map((e) => e.routes),
    ).toEqual([["/cities/a", "/cities/b"], ["/about-us"]]);
  });
});

describe("style changes are not hidden by text changes", () => {
  const build = async (text, css) => {
    const dir = await tempDir();
    await mkdir(path.join(dir, "_astro"));
    await writeFile(path.join(dir, "_astro", `i.${css}.css`), css);
    await writeFile(
      path.join(dir, "faq.html"),
      `<link rel="stylesheet" href="/_astro/i.${css}.css"><p>${text}</p>`,
    );
    return dir;
  };

  it("checks pixels for a stylesheet-only change", async () => {
    const found = await compareBuilds(
      await build("a", "AAAAAAAA"),
      await build("a", "BBBBBBBB"),
    );
    expect([...found.styleChanged.keys()]).toEqual(["/faq"]);
    expect(found.pages.size).toBe(0);
  });

  it("checks pixels and markup when both changed", async () => {
    const found = await compareBuilds(
      await build("a", "AAAAAAAA"),
      await build("b", "BBBBBBBB"),
    );
    expect([...found.styleChanged.keys()]).toEqual(["/faq"]);
    expect([...found.pages.keys()]).toEqual(["/faq"]);
  });

  it("samples template pages and puts home and tickets first", () => {
    const changed = new Map(
      [
        "/about-us",
        ...Array.from({ length: 20 }, (_, i) => `/cities/c${i}`),
        "/tickets",
      ].map((r) => [r, { shape: "css", causes: [] }]),
    );
    const chosen = selectStylePages(changed, cityTemplate);
    expect(chosen[0]).toBe("/tickets");
    expect(chosen.filter((r) => r.startsWith("/cities/"))).toHaveLength(3);
  });

  it("gives every kind of change a turn", () => {
    expect(takeTurns([["m1", "m2", "m3"], ["s1"], []])).toEqual([
      "m1",
      "s1",
      "m2",
      "m3",
    ]);
  });
});

describe("pictures", () => {
  it("cuts around the change, never taller than 900 pixels", () => {
    const block = { x: 0, y: 1000, width: 375, height: 5000 };
    const change = { x: 0, y: 4000, width: 375, height: 100 };
    expect(cropRegion(block, [change], 10_000)).toEqual({
      from: 3940,
      to: 4160,
    });
    const tall = cropRegion(block, [], 10_000);
    expect(tall.to - tall.from).toBe(900);
  });
});

const entry = (i, extra = {}) => ({
  kind: "markup",
  places: ["Footer"],
  pages: 238,
  example: "/tickets",
  variants: 1,
  added: `Toronto ${i}`,
  removed: "",
  note: "",
  cut: false,
  images: i < 4 ? { phone: `${i}-phone.png`, desktop: `${i}-desktop.png` } : {},
  ...extra,
});
const report = (extra = {}) => ({
  version: REPORT_VERSION,
  checked: 640,
  hidden: 0,
  more: 0,
  styleChecked: 0,
  styleTotal: 0,
  unseen: [],
  unlocated: [],
  overlays: [],
  entries: [],
  ...extra,
});
const describeReport = (value) =>
  buildEvidenceBlock({
    report: value,
    previewUrl: "https://p.example",
    runUrl: "https://github.com/o/r/actions/runs/1",
    imageBase:
      "https://raw.githubusercontent.com/hellosurbhi/garam-website/pr-screenshots/pr-470/abc1234",
    sha: "abc1234def",
  });

describe("the description stays short and safe", () => {
  it("counts what it left out and stays small at the limit", () => {
    const block = describeReport(
      report({
        more: 30,
        entries: Array.from({ length: MAX_ENTRIES }, (_, i) => entry(i)),
      }),
    );
    expect(block).toContain("## What changed visually (12+)");
    expect(block).toContain("30 more possible changes not checked");
    expect(block.length).toBeLessThan(5000);
  });

  it("renders page text as inert code", () => {
    const block = describeReport(
      report({
        entries: [
          entry(0, {
            added: `@someone <img src=x> \`](http://evil) ${BLOCK_END}`,
          }),
        ],
      }),
    );
    expect(block).toContain("added `@someone img src=x ](http://evil) !-- pr");
    expect(block).not.toContain("<img");
    expect(block.match(/pr-evidence:end -->/g)).toHaveLength(1);
  });

  it("says when nothing visible was found", () => {
    const block = describeReport(report({ hidden: 2, unseen: ["Footer"] }));
    expect(block).toContain("nothing detected");
    expect(block).toContain("no difference detected on screen: `Footer`");
    expect(block).toContain("2 pages changed only in parts");
  });

  it("rejects a report that could write anything else into the PR", async () => {
    const dir = await tempDir();
    await writeFile(path.join(dir, "0-phone.png"), "png");
    const one = (extra) =>
      report({ entries: [entry(0, { images: {}, ...extra })] });
    await expect(validateReport(one({}), dir)).resolves.toBeTruthy();
    for (const bad of [
      report({ version: 1 }),
      report({ entries: Array.from({ length: 13 }, (_, i) => entry(i)) }),
      one({ example: "/x) ![a](http://evil" }),
      one({ added: "a".repeat(500) }),
      one({ pages: "<b>" }),
      one({ images: { phone: "../../etc/passwd" } }),
    ]) {
      await expect(validateReport(bad, dir)).rejects.toThrow(
        /Invalid capture report/,
      );
    }
  });
});

describe("the PR description keeps the handwritten text", () => {
  const block = describeReport(report());

  it("appends when absent", () => {
    const body = "## What\nHand written";
    const out = replaceEvidenceBlock(body, block);
    expect(out.startsWith(body)).toBe(true);
    expect(out).toContain(block);
    expect(replaceEvidenceBlock(null, block)).toContain(BLOCK_START);
  });

  it("replaces in place on a second run", () => {
    const first = `${replaceEvidenceBlock("Intro", block)}\nTrailing text`;
    const second = replaceEvidenceBlock(first, block);
    expect(second.match(/pr-evidence:start/g)).toHaveLength(1);
    expect(second.endsWith("Trailing text")).toBe(true);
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

describe("only real differences count as changes", () => {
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

describe("differences a reviewer found being lost", () => {
  const changes = (a, b) =>
    pageChanges(
      doc(normalizeWhitespace(a)),
      doc(normalizeWhitespace(b)),
    ).flatMap((block) => block.changes);

  it("sees a space added between inline links and pre indentation", () => {
    const nav = (gap) =>
      `<main><section><p><a href="/a">a</a>${gap}<a href="/b">b</a></p></section><section>z</section></main>`;
    expect(changes(nav(""), nav(" "))).not.toHaveLength(0);
    const pre = (indent) =>
      `<main><section><pre>x\n${indent}y</pre></section><section>z</section></main>`;
    expect(changes(pre(""), pre("    "))).not.toHaveLength(0);
    expect(changes(nav("\n   "), nav(" "))).toHaveLength(0);
  });

  it("notices a restyled wrapper and a changed inline script, not data", () => {
    const frame = (mainClass, script, data) =>
      JSON.stringify(
        frameParts(
          doc(
            `<body><main class="${mainClass}"><section>a</section><section>b</section></main><script>${script}</script><script type="application/ld+json">${data}</script></body>`,
          ),
        ),
      );
    const base = frame("x", "f()", "{}");
    expect(frame("y", "f()", "{}")).not.toBe(base);
    expect(frame("x", "g()", "{}")).not.toBe(base);
    expect(frame("x", "f()", '{"a":1}')).toBe(base);
  });

  it("reads the words of a sticky bar that no screenshot shows", () => {
    expect(
      overlayWords(doc('<div id="sticky-cta"><a href="/t">Buy now</a></div>')),
    ).toEqual(["Buy now"]);
  });

  it("keeps two long edits apart when they only differ near the end", () => {
    const shared =
      "Every Friday in New York City we host a live comedy ".repeat(2);
    const text = (word) =>
      describeWords([
        { type: "text", before: `${shared}morning`, after: shared + word },
      ]);
    expect(text("night").added).toContain("night");
    expect(text("night").added).not.toBe(text("party").added);
    expect(text("night").fold).not.toBe(text("party").fold);
  });

  it("keeps two different style causes in same named blocks apart", () => {
    const seen = (route, cause) => ({
      key: "section.hero",
      causes: [cause],
      route,
    });
    expect(
      groupStyleSightings([
        seen("/a", "/one.png"),
        seen("/b", "/two.png"),
        seen("/c", "/one.png"),
      ]).map((items) => items.map((i) => i.route)),
    ).toEqual([["/a", "/c"], ["/b"]]);
  });

  it("does not split one link between a page and the pages it links to", () => {
    const link = '<a href="/tickets">Buy</a>';
    const found = groupChanges(
      changesFor(
        ["/tickets", "/faq"],
        () => "<main><section><p>x</p></section></main>",
        () => `<main><section><p>x</p>${link}</section></main>`,
      ),
      cityTemplate,
    );
    expect(found).toHaveLength(1);
  });

  it("drops no one-off page when the style list is capped", () => {
    const changed = new Map(
      [...Array.from({ length: 80 }, (_, i) => `/cities/c${i}`), "/waiver"].map(
        (r) => [r, { shape: r, causes: [] }],
      ),
    );
    expect(selectStylePages(changed, cityTemplate)[0]).toBe("/waiver");
  });

  it("replaces the block even when a stray end marker comes first", () => {
    const block = describeReport(report());
    const body = `${BLOCK_END}\n${block}`;
    expect(replaceEvidenceBlock(body, block)).toBe(body);
  });

  it("links only a Vercel preview", () => {
    expect(describeReport(report())).not.toContain("p.example");
  });
});

describe("second review round", () => {
  const changed = (before, after) => pageChanges(doc(before), doc(after));
  const two = "<section><p>A</p></section><section><p>B</p></section>";

  it("sees text that moved across a child element and a lost inline space", () => {
    expect(
      changed("<p>Hello <b>world</b>!</p>", "<p>Hello !<b>world</b></p>"),
    ).toHaveLength(1);
    expect(
      changed(
        "<p><a>Hello </a><a>world</a></p>",
        "<p><a>Hello</a><a>world</a></p>",
      ),
    ).toHaveLength(1);
  });

  it("sees loose text beside sections and directly in the body", () => {
    expect(
      changed(`<main>Old${two}</main>`, `<main>New${two}</main>`),
    ).toHaveLength(1);
    expect(changed(`Old${two}`, `New${two}`)).toHaveLength(1);
  });

  it("calls a reorder or a class change one change", () => {
    const x = '<section class="x"><p>Ex</p></section>';
    const y = '<section class="y"><p>Why</p></section>';
    const moved = changed(x + y, y + x);
    expect(moved).toHaveLength(1);
    expect(describeWords(moved[0].changes).note).toBe("order changed");
    const restyled = changed(x, x.replace('class="x"', 'class="x compact"'));
    expect(restyled).toHaveLength(1);
    expect(describeWords(restyled[0].changes).note).toBe("style changed");
  });

  it("keeps two same-shaped edits on one templated page", () => {
    const html = (a, b) =>
      `<section class="card"><p>${a}</p></section><section class="card"><p>${b}</p></section>`;
    const pages = new Map(
      ["/cities/a", "/cities/b"].map((route) => [
        route,
        changed(html("one", "two"), html(`${route} 1`, `${route} 2`)),
      ]),
    );
    expect(groupChanges(pages, () => "/cities/")).toHaveLength(2);
  });

  it("keeps the words written around a stray or quoted marker", () => {
    const block = `${BLOCK_START}\nnew\n${BLOCK_END}`;
    const stray = replaceEvidenceBlock(`${BLOCK_START} kept`, block);
    const again = replaceEvidenceBlock(stray, block);
    expect(again).toContain("kept");
    expect(again).toBe(stray);
    const quoted = `Uses ${BLOCK_START} and ${BLOCK_END} markers.`;
    const first = replaceEvidenceBlock(quoted, block);
    expect(replaceEvidenceBlock(first, block)).toBe(first);
    expect(first.startsWith(quoted)).toBe(true);
  });

  it("rejects an entry with no place and says when a picture is cut off", async () => {
    await expect(
      validateReport(report({ entries: [entry(9, { places: [] })] }), "."),
    ).rejects.toThrow("places");
    expect(
      describeReport(report({ entries: [entry(9, { cut: true })] })),
    ).toContain("more changes outside the picture");
  });
});

describe("third review round", () => {
  const diff = (before, after) =>
    pageChanges(doc(before), doc(after)).flatMap((b) => b.changes);
  const section = (inner) => `<main><section>${inner}</section></main>`;

  it("reports an appended card as added, not as an edit of its parent", () => {
    const changes = diff(
      section("<div>Cards <p>A</p></div>"),
      section("<div>Cards <p>A</p><p>B</p></div>"),
    );
    expect(changes.map((c) => c.type)).toEqual(["added"]);
  });

  it("notices a heading level change and a space beside a word", () => {
    expect(
      diff(
        "<main><h1>Title</h1><p>Body</p></main>",
        "<main><h2>Title</h2><p>Body</p></main>",
      ).map((c) => c.name),
    ).toEqual(["tag"]);
    expect(
      diff(
        section("<p><a>Hello </a>world</p>"),
        section("<p><a>Hello</a>world</p>"),
      ).map((c) => c.type),
    ).toEqual(["text"]);
  });

  it("finds a restyle past an added element, and nothing for a mere move", () => {
    const node = (text, style, y, children = []) => ({
      tag: "P",
      text,
      style,
      rect: { y, height: 20 },
      children,
    });
    const before = node("kept", "a", 0, [node("kept", "red", 0)]);
    const moved = node("new kept", "a", 0, [
      node("new", "a", 0),
      node("kept", "red", 20),
    ]);
    expect(restyledPart(before, moved)).toBeNull();
    moved.children[1].style = "blue";
    expect(restyledPart(before, moved).after).toBe(moved.children[1]);
  });

  it("reports one card inserted into a numbered list as one addition", () => {
    const cards = (...names) =>
      section(
        `<h2>Cities</h2><ul>${names.map((n, i) => `<li data-position="${i}">${n}</li>`).join("")}</ul>`,
      );
    const painted = diff(cards("A", "B", "C"), cards("New", "A", "B", "C"))
      .filter((c) => c.name !== "data-position")
      .map((c) => [c.type, c.after]);
    expect(painted).toEqual([["added", "New"]]);
  });

  it("samples pages that swapped different files separately", () => {
    const changed = new Map(
      ["a", "b", "c", "d"].map((city) => [
        `/cities/${city}`,
        { shape: "same", causes: [`/images/${city}.webp`] },
      ]),
    );
    expect(selectStylePages(changed, () => "/cities")).toHaveLength(4);
  });

  it.each([
    ['<p style="color:red">Hi</p>', '<p style="color:blue">Hi</p>'],
    [
      '<link rel="stylesheet" href="/x.css" media="print">',
      '<link rel="stylesheet" href="/x.css">',
    ],
  ])("runs the style check when %s changes", async (was, now) => {
    const site = async (part) => {
      const dir = await mkdtemp(path.join(tmpdir(), "pr-evidence-"));
      scratch.push(dir);
      await writeFile(
        path.join(dir, "index.html"),
        `<html><body><main><section><h2>T</h2>${part}</section></main></body></html>`,
      );
      return dir;
    };
    const found = await compareBuilds(await site(was), await site(now));
    expect([...found.styleChanged.keys()]).toEqual(["/"]);
  });

  it("keeps an inline colour edit made beside an added link", () => {
    const page = (color, extra = "") =>
      section(`<h2 style="color:${color}">T</h2><p>a</p>${extra}`);
    const changes = diff(page("red"), page("blue", "<a>New</a>"));
    expect(changes.map((c) => c.name)).toContain("style");
  });

  it("pairs photos that share a description by their picture", () => {
    const photos = (...names) =>
      section(
        `<h2>P</h2><div>${names.map((n) => `<figure><img src="/${n}.webp" alt="Show photo"></figure>`).join("")}</div>`,
      );
    const changes = diff(photos("a", "b", "c"), photos("new", "a", "b", "c"));
    expect(changes.map((c) => c.type)).toEqual(["added"]);
  });

  it("checks the rendered page when hidden markup changes", async () => {
    const site = async (date) => {
      const dir = await mkdtemp(path.join(tmpdir(), "pr-evidence-"));
      scratch.push(dir);
      await writeFile(
        path.join(dir, "index.html"),
        `<html><body><main><section><h2>T</h2><a hidden>${date}</a></section></main></body></html>`,
      );
      return dir;
    };
    const found = await compareBuilds(
      await site("Jan 16"),
      await site("Feb 9"),
    );
    expect([...found.styleChanged.keys()]).toEqual(["/"]);
    expect(found.hidden).toBe(0);
  });

  it("reports a restyle once when the edited element already shows it", () => {
    const rect = { height: 10 };
    const child = (style) => ({
      tag: "H3",
      text: "t",
      style,
      rect,
      children: [],
    });
    const card = (style) => ({
      tag: "LI",
      text: "t",
      style: "same",
      rect,
      children: [child(style)],
    });
    const [old, now] = [card("red"), card("blue")];
    expect(restyledPart(old, now, new Set([now]))).toBeNull();
    expect(restyledPart(old, now).after).toBe(now.children[0]);
  });

  it("compares spacing between items", () => {
    expect(STYLE_PROPERTIES).toEqual(
      expect.arrayContaining(["row-gap", "column-gap", "object-position"]),
    );
  });

  it.each(["My notes\n```\nunfinished", "```npm run x``` is the command"])(
    "keeps one readable block after %j",
    (body) => {
      const block = "<!-- pr-evidence:start -->\nx\n<!-- pr-evidence:end -->";
      const once = replaceEvidenceBlock(body, block);
      expect(replaceEvidenceBlock(once, block)).toBe(once);
      expect(once.split(block)).toHaveLength(2);
    },
  );

  it("never grows a picture past its own section", () => {
    const block = { x: 0, y: 1000, width: 375, height: 40 };
    const crop = cropRegion(block, [], 10_000);
    expect(crop).toEqual({ from: 984, to: 1056 });
    expect(growCrop(crop, 200, block)).toEqual(crop);
  });

  it("leaves a fenced example of the markers alone", () => {
    const example = ["```", BLOCK_START, "x", BLOCK_END, "```"].join("\n");
    const block = `${BLOCK_START}\nnew\n${BLOCK_END}`;
    const first = replaceEvidenceBlock(example, block);
    expect(first).toBe(`${example}\n\n${block}\n`);
    expect(replaceEvidenceBlock(first, block)).toBe(first);
  });
});

describe("fourth review round", () => {
  const section = (body) => `<main><section>${body}</section><p>x</p></main>`;
  const cards = (route, src) => [
    route,
    pageChanges(
      doc(section("<h2>T</h2>")),
      doc(section(`<h2>T</h2><img src="${src}" alt="Show photo">`)),
    ),
  ];

  it("keeps two added pictures with the same description apart", () => {
    const pages = new Map([
      cards("/about", "/a.webp"),
      cards("/sponsor", "/b.webp"),
    ]);
    expect(entriesFor(pages)).toHaveLength(2);
  });

  it("names no data attribute and keeps quiet about it beside real words", () => {
    const data = { type: "attribute", name: "data-ph-event", path: "a" };
    expect(describeWords([data]).note).toBe("behind the scenes change");
    expect(
      describeWords([data, { type: "attribute", name: "href" }]).note,
    ).toBe("link changed");
  });

  it("shortens a very long class name", () => {
    const html = (words) =>
      `<main><div class="${"long".repeat(60)}"><p>${words}</p></div><p>x</p></main>`;
    const [found] = pageChanges(doc(html("a")), doc(html("b")));
    expect(found.label.length).toBeLessThan(60);
  });

  it.each([
    ['<nav class="">N</nav>', '<nav class="accent">N</nav>', ["/"]],
    ["<nav>N</nav>", "<nav>M</nav>", []],
  ])("checks other blocks when %s becomes %s", async (was, now, routes) => {
    const site = async (nav) => {
      const dir = await tempDir();
      await writeFile(
        path.join(dir, "index.html"),
        `<html><body>${nav}<main><section><h2>T</h2></section></main></body></html>`,
      );
      return dir;
    };
    const found = await compareBuilds(await site(was), await site(now));
    expect([...found.styleChanged.keys()]).toEqual(routes);
  });

  it("matches repeated captions by their picture on the rendered page", () => {
    const photo = (media, style = "a") => ({
      tag: "FIGURE",
      text: "Show",
      media,
      style,
      rect: { height: 10 },
      children: [],
    });
    const list = (children) => ({ ...photo("", "a"), text: "", children });
    const before = list([photo("/1"), photo("/2")]);
    const after = list([photo("/new"), photo("/1"), photo("/2", "sepia")]);
    expect(restyledPart(before, after).after).toBe(after.children[2]);
  });

  it("tells two different restyles apart", () => {
    const part = (to) => ({
      before: { style: "red|10px" },
      after: { style: `${to}|10px` },
    });
    expect(styleDigest(part("blue"))).not.toBe(styleDigest(part("green")));
    expect(styleDigest(null)).toBe("");
  });

  it("pictures the first group of changes, not the page between them", () => {
    const at = (y) => ({ y, height: 20 });
    expect(firstCluster([at(3800), at(1010), at(1100)])).toEqual([
      at(1010),
      at(1100),
    ]);
  });

  it("does not cut through a line of text", () => {
    const line = (y) => ({ rect: { y, height: 30 }, children: [] });
    const tree = {
      rect: { y: 0, height: 900 },
      children: [line(90), line(390)],
    };
    expect(snapCrop(tree, { from: 100, to: 400 })).toEqual({
      from: 86,
      to: 424,
    });
  });

  it("says when the pictures could not be taken", () => {
    const block = buildFailureBlock({
      runUrl: "https://github.com/o/r/actions/runs/1",
      sha: "abc1234def",
    });
    const next = replaceEvidenceBlock(
      `Mine\n\n${BLOCK_START}\nold pictures\n${BLOCK_END}\n`,
      block,
    );
    expect(next).toContain("screenshots failed");
    expect(next).toContain("`abc1234`");
    expect(next).not.toContain("old pictures");
  });

  it("publishes nothing that only has the name of a picture", async () => {
    const dir = await tempDir();
    await writeFile(path.join(dir, "0-phone.png"), "not a picture");
    await expect(
      validateReport(
        report({ entries: [entry(0, { images: { phone: "0-phone.png" } })] }),
        dir,
      ),
    ).rejects.toThrow(/image content/);
  });
});

describe("fifth review round", () => {
  const node = (props = {}) => ({
    tag: "P",
    text: "a",
    media: "",
    style: "s",
    rect: { y: 0, height: 20 },
    children: [],
    ...props,
  });

  it("ignores extra elements when following a change path", () => {
    const wanted = node({ text: "wanted" });
    const block = node({ children: [node({ extra: true }), wanted] });
    expect(findNode(block, [0])).toBe(wanted);
    expect(findNode(block, [3])).toBeNull();
    expect(nodeAt(block, [3])).toBe(block);
    expect(nodeAt(block, [0, 7])).toBe(wanted);
  });

  it("marks skipped and script-added elements, not parsed ones", async () => {
    document.body.innerHTML = "";
    const ready = vi.spyOn(document, "readyState", "get");
    ready.mockReturnValue("loading");
    stampExtras("[hidden]");
    document.body.innerHTML = "<p id='a'>a</p><p id='b' hidden>b</p>";
    document.dispatchEvent(new Event("readystatechange"));
    document.body.append(
      Object.assign(document.createElement("p"), { id: "c" }),
    );
    await Promise.resolve();
    const marked = (id) =>
      document.getElementById(id).hasAttribute("data-pr-extra");
    expect([marked("a"), marked("b"), marked("c")]).toEqual([
      false,
      true,
      true,
    ]);
    ready.mockRestore();
    document.body.innerHTML = "";
  });

  it("keeps every answer of a one-at-a-time accordion open", async () => {
    document.body.innerHTML =
      "<main><details name='f'></details><details name='f'></details></main>";
    const all = [...document.querySelectorAll("details")];
    for (const one of all) {
      one.addEventListener("toggle", () => {
        if (one.open)
          all.forEach((other) => (other.open = other === one && other.open));
      });
    }
    openAnswers();
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(all.map((d) => d.open)).toEqual([true, true]);
    document.body.innerHTML = "";
  });

  it("frames only what exists on each side", () => {
    const rect = { y: 100, height: 50 };
    const added = { type: "added", rect };
    const text = { type: "text", rect };
    expect(focusable([added, text], "added")).toEqual([text]);
    expect(focusable([added], "added")[0].rect).toEqual({ y: 150, height: 1 });
    expect(focusable([{ ...added, first: true }], "added")[0].rect).toEqual({
      y: 100,
      height: 1,
    });
  });

  it("does not cut through a short row or a line of a long paragraph", () => {
    const row = node({
      rect: { y: 390, height: 60 },
      children: [node({ rect: { y: 400, height: 20 } })],
    });
    const long = node({
      rect: { y: 0, height: 600 },
      lines: [{ y: 90, height: 24 }],
    });
    const tree = node({ rect: { y: 0, height: 900 }, children: [long, row] });
    expect(snapCrop(tree, { from: 100, to: 430 })).toEqual({
      from: 86,
      to: 454,
    });
  });

  it("reports unlisted words that the style check finds", () => {
    const was = node({ children: [node({ text: "old" })] });
    const now = node({ children: [node({ text: "new" })] });
    expect(restyledPart(was, now).after).toBe(now.children[0]);
    expect(
      restyledPart(was, now, new Set(), new Set([now.children[0]])),
    ).toBeNull();
  });

  it("does not count unlocated sightings as versions", () => {
    const part = { before: node(), after: node({ style: "t" }) };
    expect(styleVariants([{ part }, { part: null }])).toBe(1);
    expect(styleVariants([{ part: null }])).toBe(0);
  });

  it("keeps equal captions with different new pictures apart", () => {
    const change = (src) => [
      { type: "text", before: "Old", after: "New" },
      { type: "attribute", name: "src", before: "/o.webp", after: src },
    ];
    expect(describeWords(change("/1.webp")).fold).not.toBe(
      describeWords(change("/2.webp")).fold,
    );
  });

  it("tries a folded block when the first one gives no picture", () => {
    const entry = (route, label) => ({
      fold: "same",
      label,
      routes: [route],
      example: route,
      blocks: new Map([[route, label]]),
    });
    const [kept] = foldSameWords([entry("/a", "Footer"), entry("/b", "Nav")]);
    expect(candidateSightings(kept)).toEqual([
      { route: "/a", block: "Footer" },
      { route: "/b", block: "Nav" },
    ]);
  });

  it.each([
    ['<div data-sale="off">x</div>', '<div data-sale="on">x</div>'],
    ["<p>x</p>", "<p>x</p><p>y</p>"],
    [
      '<link rel = "stylesheet" href="/a.css">',
      '<link rel = "stylesheet" href="/b.css">',
    ],
  ])("runs the style check when %s becomes %s", async (was, now) => {
    const site = async (part) => {
      const dir = await tempDir();
      await writeFile(
        path.join(dir, "index.html"),
        `<html><body><main><section><h2>T</h2>${part}</section></main></body></html>`,
      );
      return dir;
    };
    const found = await compareBuilds(await site(was), await site(now));
    expect([...found.styleChanged.keys()]).toEqual(["/"]);
  });

  it("never prints an empty place name", () => {
    const block = describeReport(
      report({ entries: [entry(0, { places: [""] })] }),
    );
    expect(block).not.toContain("****");
    expect(block).toContain("**1. page**");
  });

  const WIDTH = 40;
  const HEIGHT = 40;
  const image = (ink) => {
    const data = new Uint8Array(WIDTH * HEIGHT * 4).fill(255);
    for (const [row, col] of ink)
      data.fill(0, (row * WIDTH + col) * 4, (row * WIDTH + col) * 4 + 3);
    return data;
  };
  // Three shifts of `after`, read the way the page reads them.
  const shifts = (ink) =>
    [0, -1, 1].map((dy) =>
      image(
        ink
          .map(([row, col]) => [row - dy, col])
          .filter(([row]) => row >= 0 && row < HEIGHT),
      ),
    );
  const count = (before, after) =>
    differingPixels(image(before), shifts(after), WIDTH, HEIGHT, () => false, {
      strip: 4,
      context: 2,
    }).differing;
  const line = (row, from = 5, to = 25) =>
    Array.from({ length: to - from }, (_, i) => [row, from + i]);

  it("ignores lines of text that round to different pixel rows", () => {
    const before = [...line(8), ...line(28)];
    expect(count(before, [...line(8), ...line(29)])).toBe(0);
    expect(count(before, [...line(7), ...line(28)])).toBe(0);
  });

  it.each([5, 8, 9, 12, 13, 20, 21])(
    "still sees a 1px line added on row %i",
    (row) => {
      expect(count([], line(row))).toBeGreaterThan(0);
    },
  );

  it("still sees changed words", () => {
    expect(count(line(10), line(10, 26, 38))).toBeGreaterThan(0);
  });

  it("does not count elements inserted during parsing as markup", () => {
    const marked = stampSource(
      '<!DOCTYPE html><html><head><script>if (a < b) x("<p>")</script></head><body><!-- <i> --><div title="a>b"><br/></div></body></html>',
    );
    expect(marked).toContain(
      '<script data-pr-src="">if (a < b) x("<p>")</script>',
    );
    expect(marked).toContain("<!-- <i> -->");
    expect(marked).toContain(
      '<div data-pr-src="" title="a>b"><br data-pr-src=""/>',
    );
    expect(marked.startsWith("<!DOCTYPE html>")).toBe(true);
  });

  it("splits the same blocks when a script adds a sibling to the wrapper", () => {
    document.body.innerHTML =
      '<main><div class="w"><section>a</section><section>b</section></div><aside data-pr-added="">x</aside></main>';
    const keys = describeBlocks(document, "[data-nothing]").map((b) => b.key);
    expect(keys).toEqual(["section", "section", "aside"]);
    document.body.innerHTML = "";
  });

  it("keeps only the asked answer in its starting state", () => {
    document.body.innerHTML =
      '<main><details data-pr-answer="0"><summary>One  two</summary>a</details><details data-pr-answer="1"><summary>Three</summary>b</details></main>';
    openAnswers([0]);
    expect(
      [...document.querySelectorAll("details")].map((d) => d.open),
    ).toEqual([false, true]);
    document.body.innerHTML = "";
  });

  it("finds every restyled element in a block", () => {
    const was = node({ children: [node({ text: "a" }), node({ text: "b" })] });
    const now = node({
      children: [
        node({ text: "a", style: "x" }),
        node({ text: "b", style: "y" }),
      ],
    });
    expect(restyledParts(was, now).map((p) => p.after)).toEqual(now.children);
  });

  it("keeps both of two identical sections on one page", async () => {
    const page = (word) =>
      `<html><body><main><section class="s"><p>${word}</p></section><section class="s"><p>${word}</p></section></main></body></html>`;
    const before = await tempDir();
    const after = await tempDir();
    await writeFile(path.join(before, "index.html"), page("Old"));
    await writeFile(path.join(after, "index.html"), page("New"));
    const found = await compareBuilds(before, after);
    const [kept] = entriesFor(found.pages);
    expect(candidateSightings(kept).map((s) => s.block.after.ordinal)).toEqual([
      0, 1,
    ]);
  });

  it("keeps the same head style edit on two one-off pages apart", async () => {
    const site = async (a, b) => {
      const dir = await tempDir();
      const page = (css) =>
        `<html><head><style>${css}</style></head><body><p>x</p></body></html>`;
      await writeFile(path.join(dir, "index.html"), page(a));
      await writeFile(path.join(dir, "faq.html"), page(b));
      return dir;
    };
    const found = await compareBuilds(
      await site("p{color:red}", "p{color:red}"),
      await site("p{color:blue}", "p{color:green}"),
    );
    const [one, two] = [...found.styleChanged.values()].map((c) => c.causes);
    expect(one).not.toEqual(two);
  });

  it("looks at a page whose only change is spacing beside a block tag name", async () => {
    const site = async (gap) => {
      const dir = await tempDir();
      await writeFile(
        path.join(dir, "index.html"),
        `<html><body><div>a</div>${gap}<div>b</div></body></html>`,
      );
      return dir;
    };
    const found = await compareBuilds(await site(""), await site(" "));
    expect(found.styleChanged.get("/").causes).toEqual([
      expect.stringMatching(/^source spacing:/),
    ]);
  });

  it("writes page words into the download as plain text", () => {
    const text = fullReport([
      {
        places: ["Home"],
        routes: ["/"],
        added: "![x](https://evil.example/p.png) @someone",
      },
    ]);
    expect(text).not.toContain("![x](");
    expect(text).not.toContain(" @someone");
  });

  it("ignores markers inside an HTML pre example", () => {
    const example = `<pre>\n${BLOCK_START}\nold\n${BLOCK_END}\n</pre>`;
    const body = replaceEvidenceBlock(
      example,
      `${BLOCK_START}\nnew\n${BLOCK_END}`,
    );
    expect(body.startsWith(example)).toBe(true);
    expect(body).toContain("new");
  });

  it("names the answer whose starting state changed", async () => {
    const page = (open) =>
      `<html><body><main><details${open}><summary>How  much?</summary>x</details></main></body></html>`;
    const before = await tempDir();
    const after = await tempDir();
    await writeFile(path.join(before, "index.html"), page(""));
    await writeFile(path.join(after, "index.html"), page(" open"));
    const { pages } = await compareBuilds(before, after);
    const asked = pages.get("/")[0].changes.map((c) => c.asked);
    expect(asked).toEqual([[0, 0]]);
  });
});

describe("eighth review round", () => {
  const WIDTH = 40;
  const HEIGHT = 40;
  const ink = (rows) => {
    const data = new Uint8Array(WIDTH * HEIGHT * 4).fill(255);
    for (const row of rows)
      data.fill(0, row * WIDTH * 4, (row + 1) * WIDTH * 4);
    return data;
  };
  const count = (before, after) =>
    differingPixels(
      ink(before),
      [0, -1, 1].map((dy) =>
        ink(after.map((r) => r - dy).filter((r) => r >= 0 && r < HEIGHT)),
      ),
      WIDTH,
      HEIGHT,
      () => false,
      { strip: 4, context: 2 },
    ).differing;

  it.each([0, 1, 2, 37, 38, 39])(
    "sees a thin border added or removed on row %i",
    (row) => {
      expect(count([], [row])).toBeGreaterThan(0);
      expect(count([row], [])).toBeGreaterThan(0);
    },
  );

  it("resolves a relative asset address against the page", () => {
    expect(
      absoluteReferences(
        '<img src="./photo.svg" srcset="a.png 1x, b.png 2x"><a href="/x.pdf">x</a><img src="https://h/y.png">',
        "/cities/boston",
      ),
    ).toContain(
      '<img src="/cities/photo.svg" srcset="/cities/a.png 1x, /cities/b.png 2x"><a href="/x.pdf">x</a><img src="https://h/y.png">',
    );
  });

  it("keeps the order of styling edits and where spacing changed", () => {
    expect(editedParts(["a", "b"], ["b", "a"])).not.toEqual(["|"]);
    expect(editedParts(["a", "b"], ["b", "a"])).not.toEqual(
      editedParts(["c", "d"], ["d", "c"]),
    );
  });

  it("tries every repeated section on a page until one can be pictured", () => {
    const blocks = new Map([["/", 1]]);
    const alternates = [2, 3, 4, 5].map((block) => ({ route: "/", block }));
    expect(
      candidateSightings({ example: "/", blocks, alternates }),
    ).toHaveLength(5);
  });

  it("recognises a block that only moved", () => {
    const rect = { x: 0, y: 0, width: 10, height: 10 };
    const was = { tag: "P", text: "a", style: "s", rect, children: [] };
    expect(sameTree(was, { ...was, rect: { ...rect, y: 50 } })).toBe(true);
    expect(sameTree(was, { ...was, style: "t" })).toBe(false);
  });

  it("marks a page that leaves out the html tag", () => {
    expect(stampSource("<!DOCTYPE html><title-card>a</title-card>")).toBe(
      '<!DOCTYPE html><html data-pr-src=""><title-card data-pr-src="">a</title-card>',
    );
    expect(stampSource("<html><!--><p>x</p></html>")).toContain(
      '<p data-pr-src="">',
    );
  });

  it("splits the same blocks when a hidden sibling is shown", () => {
    document.body.innerHTML =
      '<main><div class="w"><section>a</section><section>b</section></div><aside hidden="" data-pr-extra="">x</aside></main>';
    const keys = describeBlocks(document, "[data-nothing]").map((b) => b.key);
    expect(keys).toEqual(["section", "section", "aside"]);
    document.body.innerHTML = "";
  });

  const site = async (html) => {
    const dir = await tempDir();
    await writeFile(path.join(dir, "index.html"), html);
    return dir;
  };

  it("sees an external script switched off", async () => {
    const page = (type) =>
      `<html><head><script type="${type}" src="/a.js"></script></head><body><p>x</p></body></html>`;
    const found = await compareBuilds(
      await site(page("module")),
      await site(page("text/plain")),
    );
    expect(found.styleChanged.get("/").causes.join()).toContain(
      "page wrapper or script:",
    );
  });

  it("ignores a tracking pixel inside noscript", async () => {
    const page = (id) =>
      `<html><head><noscript><img src="https://t.example/${id}"></noscript></head><body><p>x</p></body></html>`;
    const found = await compareBuilds(await site(page(1)), await site(page(2)));
    expect(found.pages.size).toBe(0);
  });

  it("names faint differences in the download without web links", () => {
    const text = fullReport([], [], [], ["www.evil.example on /"]);
    expect(text).toContain("pictures look alike");
    expect(text).not.toContain("www.");
  });

  it.each([
    ["<![CDATA[", "]]>"],
    ["<!--", "-->"],
    ["<div>", ""],
    ["<?x", "?>"],
  ])("ignores markers quoted inside %s", (open, close) => {
    const example = `${open}\n${BLOCK_START}\nold\n${BLOCK_END}\n${close}`;
    const body = replaceEvidenceBlock(
      example,
      `${BLOCK_START}\nnew\n${BLOCK_END}`,
    );
    expect(body).toContain("old");
    expect(body).toContain("new");
  });
});

describe("ninth review round", () => {
  const doc = (html) => new JSDOM(html).window.document;

  it("resolves unquoted and mixed lists of addresses, not prose", () => {
    const out = absoluteReferences(
      '<img src=photo.svg srcset="/small.svg 100w,large.svg 200w"><object data="d.pdf"></object><p>Hi, there.json</p>',
      "/cities/boston",
    );
    expect(out).toContain('src="/cities/photo.svg"');
    expect(out).toContain("/small.svg 100w,/cities/large.svg 200w");
    expect(out).toContain('data="/cities/d.pdf"');
    expect(out).toContain("Hi, there.json");
  });

  it("follows relative imports between scripts", async () => {
    const page = '<html><body><script src="/a.js"></script></body></html>';
    const [before, after] = [await tempDir(), await tempDir()];
    for (const [dir, word] of [
      [before, "1"],
      [after, "2"],
    ]) {
      await writeFile(path.join(dir, "index.html"), page);
      await writeFile(path.join(dir, "a.js"), 'import "./b.js";');
      await writeFile(path.join(dir, "b.js"), word);
    }
    const found = await compareBuilds(before, after);
    expect(found.styleChanged.has("/")).toBe(true);
  });

  it("tells a move one way from the move back", () => {
    expect(editedParts(["a", "b", "c"], ["b", "c", "a"])).not.toEqual(
      editedParts(["b", "c", "a"], ["a", "b", "c"]),
    );
    expect(editedParts(["x", "a"], ["x", "b"])).toEqual(
      editedParts(["y", "a"], ["y", "b"]),
    );
  });

  it("gives one spacing edit the same cause whatever the words", () => {
    const page = (words, gap) => `<div><p>${words}</p>${gap}<p>end</p></div>`;
    expect(spacingEdit(page("one", ""), page("one", " "))).toEqual(
      spacingEdit(page("two", ""), page("two", " ")),
    );
  });

  it("keeps noscript shaped text inside a text box", () => {
    const box = "<textarea><noscript>x</noscript></textarea>";
    expect(withoutNoscript(`${box}<noscript><img></noscript>`)).toBe(
      `${box}<template></template>`,
    );
  });

  it("sees a child that moved inside an unchanged block", () => {
    const at = (x) => ({
      tag: "DIV",
      text: "a",
      style: "s",
      rect: { x: 0, y: 0, width: 100, height: 50 },
      children: [
        {
          tag: "P",
          text: "a",
          style: "s",
          rect: { x, y: 0, width: 10, height: 10 },
          children: [],
        },
      ],
    });
    expect(sameTree(at(0), at(0))).toBe(true);
    expect(sameTree(at(0), at(20))).toBe(false);
  });

  it("keeps the same new words in another colour apart", () => {
    const fold = (color) =>
      describeWords([
        { type: "text", before: "a", after: "b" },
        { type: "attribute", name: "style", before: "", after: color },
      ]).fold;
    expect(fold("color:red")).not.toBe(fold("color:blue"));
  });

  it("keeps a lone section whole when a second one is added", () => {
    const keys = (body) =>
      describeBlocks(doc(body), "script").map((b) => b.key);
    const first = '<section class="a"><h2>t</h2><p>x</p></section>';
    expect(keys(`<main>${first}</main>`)).toEqual(["section.a"]);
    expect(keys(`<main>${first}<section class="b">y</section></main>`)).toEqual(
      ["section.a", "section.b"],
    );
  });

  it.each(["<search>", "<iframe>", "<col>", "<pre>\n</style>\n<div>"])(
    "ignores markers quoted after %s",
    (open) => {
      const example = `${open}\n${BLOCK_START}\nold\n${BLOCK_END}`;
      const block = `${BLOCK_START}\nnew\n${BLOCK_END}`;
      const once = replaceEvidenceBlock(example, block);
      expect(replaceEvidenceBlock(once, block)).toBe(once);
      expect(once).toContain("old");
    },
  );

  it("finds its block after a lone tag that continues a paragraph", () => {
    const block = `${BLOCK_START}\nnew\n${BLOCK_END}`;
    const once = replaceEvidenceBlock(`text\n<span>\n${block}`, block);
    expect(once).toBe(`text\n<span>\n${block}`);
  });

  it("sees a border at the edge grow thicker", () => {
    const [width, height] = [30, 20];
    const image = (rows) => {
      const data = new Uint8Array(width * height * 4).fill(255);
      for (const row of rows) {
        data.fill(0, row * width * 4, (row + 1) * width * 4);
      }
      return data;
    };
    const after = (rows) =>
      [0, -1, 1].map((dy) => image(rows.map((r) => r - dy)));
    for (const [was, is] of [
      [[0], [0, 1]],
      [[19], [18, 19]],
      // The line below moves down with the thicker border.
      [
        [0, 10],
        [0, 1, 11],
      ],
    ]) {
      const { differing } = differingPixels(
        image(was),
        after(is),
        width,
        height,
        () => false,
        { strip: 4, context: 2 },
      );
      expect(differing).toBe(width);
    }
  });

  it("opens a script's own answer and numbers the written ones", () => {
    expect(stampSource("<main><details><details></main>")).toMatch(
      /data-pr-answer="0".*data-pr-answer="1"/,
    );
    document.body.innerHTML =
      '<main><details data-pr-answer="1" id="b"></details><details data-pr-answer="0" id="a"></details><details data-pr-added id="s"></details></main>';
    openAnswers([0, -1]);
    const open = [...document.querySelectorAll("details")].map((d) => d.open);
    expect(open).toEqual([true, false, true]);
  });

  it("frames nothing for an element with no size", () => {
    const rect = { x: 0, y: 5, width: 9, height: 9 };
    const none = { x: 0, y: 0, width: 0, height: 0 };
    expect(paintedRects([{ rect }, { rect: none }])).toEqual([rect]);
  });
});

describe("tenth review round", () => {
  const doc = (body) => new JSDOM(`<body>${body}</body>`).window.document;
  const keys = (body) => describeBlocks(doc(body), "script").map((b) => b.key);

  it("notices blocks wrapped in a plain <div>", () => {
    const sections = "<section>a</section><section>b</section>";
    expect(frameParts(doc(`<main>${sections}</main>`))).not.toEqual(
      frameParts(doc(`<main><div>${sections}</div></main>`)),
    );
  });

  it("keeps one block when a lone section gains a nested form", () => {
    const main = (extra) =>
      `<main><section id="s"><h1>T</h1><p>x</p>${extra}</section></main>`;
    expect(keys(main(""))).toEqual(["section#s"]);
    expect(keys(main("<form></form>"))).toEqual(["section#s"]);
    expect(keys(main("<section>n</section>"))).toEqual(["section#s"]);
  });

  it("opens a lone section that holds only sections", () => {
    const inner = "<section id='a'>a</section><section id='b'>b</section>";
    expect(keys(`<main><section>${inner}</section></main>`)).toEqual([
      "section#a",
      "section#b",
    ]);
  });

  it("resolves inline imports, imagesrcset and a trailing comma", () => {
    const html = [
      `<style>@import "./a.css";</style>`,
      `<script type="module">import x from "./b.js"; import("./c.js")</script>`,
      `<link imagesrcset="d.png 1x, e.png 2x" srcset="f.png,">`,
    ].join("");
    const out = absoluteReferences(html, "/deep/page");
    for (const file of ["a.css", "b.js", "c.js", "d.png", "e.png", "f.png,"]) {
      expect(out).toContain(`/deep/${file}`);
    }
  });

  it("follows <base href>", () => {
    const page = (base) => `<base href="${base}"><img src="a.png">`;
    expect(absoluteReferences(page("/sub/"), "/x/y")).toContain('"/sub/a.png"');
    expect(absoluteReferences(page("https://cdn.test/"), "/x/y")).toContain(
      'src="a.png"',
    );
  });

  it("sees a longer run of spaces and says where a gap closed", () => {
    expect(sourceSpacing("<p>a  b</p>")).not.toBe(sourceSpacing("<p>a b</p>"));
    const list = (gap) => `<ul><li><a>x</a>${gap}<a>y</a></li></ul>`;
    const foot = (gap) => `<footer><a>x</a>${gap}<a>y</a></footer>`;
    expect(spacingEdit(list(""), list(" "))).not.toEqual(
      spacingEdit(foot(""), foot(" ")),
    );
  });

  const node = (style, rect, children = []) => ({
    tag: "DIV",
    text: "",
    style,
    rect,
    children,
  });
  const box = (x, y, width = 10, height = 10) => ({ x, y, width, height });

  it("tells apart restyles of a pseudo element only one side has", () => {
    const part = (after) => ({
      before: node("a", box(0, 0)),
      after: node(after, box(0, 0)),
    });
    expect(styleDigest(part("a|::before|x"))).not.toBe(
      styleDigest(part("a|::before|y")),
    );
  });

  it("widens the compared area only where a style can spill", () => {
    const style = (name, value) =>
      STYLE_PROPERTIES.map((p) => (p === name ? value : "")).join("\n");
    const part = (name) => ({
      before: node(style(name, "a"), box(100, 100)),
      after: node(style(name, "b"), box(100, 200)),
    });
    expect(paintArea(part("color"))[0]).toEqual(box(100, 100));
    expect(paintArea(part("box-shadow"))).toEqual([
      box(68, 68, 74, 74),
      box(68, 168, 74, 74),
    ]);
  });

  it("reports a child that only moved inside its parent", () => {
    const parent = (x) =>
      node("p", box(0, 0, 100, 100), [node("c", box(x, 0))]);
    const [was, now] = [parent(0), parent(20)];
    expect(restyledParts(was, now)).toEqual([{ before: was, after: now }]);
    expect(restyledParts(was, parent(0))).toEqual([]);
  });

  it("finds a thin line one row further down at the edge the same", () => {
    const [width, height] = [4, 12];
    const image = (lines) => {
      const data = new Uint8ClampedArray(width * height * 4);
      for (const line of lines) {
        data.fill(255, line * width * 4, (line + 1) * width * 4);
      }
      return data;
    };
    const run = (left, right) =>
      differingPixels(
        image(left),
        [0, -1, 1].map((dy) => image(right.map((row) => row - dy))),
        width,
        height,
        () => false,
        { strip: 4, context: 2 },
      ).differing;
    expect(run([0, 4], [1, 5])).toBe(0);
    expect(run([], [0])).toBeGreaterThan(0);
  });

  it("numbers only the answers inside <main>", () => {
    const html = stampSource(
      "<details></details><main><details></details><details></details></main>",
    );
    expect(
      [...html.matchAll(/data-pr-answer="(\d+)"/g)].map((m) => m[1]),
    ).toEqual(["0", "1"]);
  });

  it("knows a tag holding > and a setext heading", () => {
    const evidence = `${BLOCK_START}\nnew\n${BLOCK_END}`;
    const old = `${BLOCK_START}\nold\n${BLOCK_END}`;
    const quoted = `<x-box title=">">\n${old}\n`;
    expect(replaceEvidenceBlock(quoted, evidence)).toBe(
      `${quoted.trimEnd()}\n\n${evidence}\n`,
    );
    const setext = `Title\n===\n<x-box>\n${old}\n`;
    expect(replaceEvidenceBlock(setext, evidence)).toContain("old");
  });
});

describe("eleventh review round", () => {
  const doc = (body) => new JSDOM(`<body>${body}</body>`).window.document;
  const box = (x, y, width = 10, height = 10) => ({ x, y, width, height });
  const node = (style, rect, children = []) => ({
    tag: "DIV",
    text: "",
    style,
    rect,
    children,
  });
  const site = async (body) => {
    const dir = await tempDir();
    await writeFile(path.join(dir, "index.html"), `<body>${body}</body>`);
    return dir;
  };

  it("explains a resize only by the room the edits leave", () => {
    const part = (height) => ({
      before: node("a", box(0, 0, 100, 100)),
      after: node("a", box(0, 0, 100, height)),
    });
    const edit = (was, is) => [
      { type: "text", was: box(0, 20, 50, was), is: box(0, 20, 50, is) },
    ];
    const none = new Set();
    expect(explainsResize(part(120), edit(20, 40), none)).toBe(true);
    // A taller minimum or a bottom border: the words did not grow.
    expect(explainsResize(part(140), edit(20, 20), none)).toBe(false);
    expect(explainsResize(part(140), [], none)).toBe(false);
  });

  it("does not number answers kept in a template or named in a script", () => {
    const html = stampSource(
      '<script>"<main>"</script><details></details><main><template><details></details></template><details></details></main><details></details>',
    );
    expect(html.match(/data-pr-answer/g)).toHaveLength(1);
  });

  it("reads no move into a child pushed by longer words", () => {
    const parent = (x) =>
      node("p", box(0, 0, 100, 100), [node("c", box(x, 0))]);
    const [was, now] = [parent(0), parent(20)];
    expect(restyledParts(was, now, new Set(), new Set([now]))).toEqual([]);
  });

  it("sees a gap close on a page whose words also changed", async () => {
    const page = (word, gap) =>
      `<main><section><p>${word}</p></section><section><a>x</a>${gap}<a>y</a></section></main>`;
    const found = await compareBuilds(
      await site(page("one", " ")),
      await site(page("two", "")),
    );
    expect([...found.styleChanged.keys()]).toEqual(["/"]);
  });

  it("splits both pages alike when a heading joins a lone wrapper", () => {
    const inner = "<section id='a'>a</section><section id='b'>b</section>";
    const main = (extra) =>
      doc(`<main><section id="w">${extra}${inner}</section></main>`);
    const types = pageChanges(main(""), main("<h2>New</h2>")).flatMap((b) =>
      b.changes.map((c) => c.type),
    );
    expect(splitsWhole(main(""), main("<h2>New</h2>"))).toBe(true);
    expect(types).not.toContain("removed");
  });

  it("reads asset names holding brackets, commas or escapes", () => {
    const seen = [];
    const html = absoluteReferences(
      '<img src="/img/a(1),b.png"><img src="c%2Ep%6Eg">',
      "/",
    );
    pageFingerprint(html, (ref) => {
      seen.push(ref);
      return null;
    });
    expect(seen).toContain("/img/a(1)%2Cb.png");
    expect(seen).toContain("/c.png");
  });

  it.each([
    ["..", "/x/a.png"],
    [".", "/x/y/a.png"],
    ["?v=2", "/x/y/a.png"],
  ])("follows <base href='%s'>", (base, address) => {
    const out = absoluteReferences(
      `<!-- <base href="/no/"> --><base href="${base}"><img src="a.png">`,
      "/x/y/z",
    );
    expect(out).toContain(`src="${address}"`);
  });

  it("rewrites references only in styles and scripts", () => {
    const text = [
      "<p>write url(a.png)</p>",
      '<script type="application/ld+json">"import \'./a.js\'"</script>',
    ].join("");
    expect(absoluteReferences(text, "/deep/page")).toContain(text);
    expect(
      absoluteReferences('<p style="x:url(a.png)">t</p>', "/deep/page"),
    ).toContain("url(/deep/a.png)");
  });

  it("reaches as far as a large shadow", () => {
    const style = (value) =>
      STYLE_PROPERTIES.map((p) => (p === "box-shadow" ? value : "")).join("\n");
    const [area] = paintArea({
      before: node(style("none"), box(200, 200)),
      after: node(style("0px 0px 100px 0px red"), box(200, 200)),
    });
    expect(area).toEqual(box(100, 100, 210, 210));
  });

  it("takes no attributes on a closing tag", () => {
    const evidence = `${BLOCK_START}\nnew\n${BLOCK_END}`;
    const old = `text\n</x-box a="1">\n${BLOCK_START}\nold\n${BLOCK_END}`;
    expect(replaceEvidenceBlock(old, evidence)).not.toContain("old");
  });
});

describe("twelfth review round", () => {
  const parse = (html) => new JSDOM(html).window.document;
  const rect = (y, height, x = 0) => ({ x, y, width: 100, height });
  const styles = (position) =>
    STYLE_PROPERTIES.map((p) => (p === "position" ? position : "")).join("\n");
  const node = (props = {}) => ({
    tag: "DIV",
    text: "",
    media: "",
    style: styles("static"),
    rect: rect(0, 100),
    children: [],
    ...props,
  });

  const references = (html, route = "/deep/page") => {
    const seen = [];
    pageFingerprint(absoluteReferences(html, route), (ref) => {
      seen.push(ref);
      return null;
    });
    return seen;
  };

  it.each([
    '<p style="background:url(&quot;/img/a.svg&quot;)">t</p>',
    '<p style="background:url(&#39;/img/a.svg&#39;)">t</p>',
    '<p data-s="[&quot;/img/a.svg&quot;,&quot;/img/b.svg&quot;]">t</p>',
  ])("reads a path in escaped quotes: %s", (html) => {
    expect(references(html)).toContain("/img/a.svg");
  });

  it("reads a quoted url holding a parenthesis", () => {
    expect(
      references("<p style=\"background:url('./a(1),b.svg')\">t</p>"),
    ).toContain("/deep/a(1)%2Cb.svg");
  });

  it.each(["\\\\[x.png", "\\\\a:b.png", "\\/[a.png", "\\\\host\\a.png"])(
    "leaves an unusable address alone: %s",
    (address) => {
      const html = `<base href="${address}"><img src="${address}">`;
      expect(absoluteReferences(html, "/")).toContain(`src="${address}"`);
    },
  );

  it("ignores a base that is only text", () => {
    const html = [
      '<title><base href="/no/"></title>',
      "<template><template></template><base href='/no/'></template>",
      '<img src="a.svg">',
    ].join("");
    expect(absoluteReferences(html, "/")).toContain('src="/a.svg"');
  });

  it("resolves an address in an unquoted style", () => {
    const html = "<p style=background-image:url(photo.svg)>t</p>";
    expect(references(html)).toContain("/deep/photo.svg");
  });

  it("follows a base after an inert one", () => {
    const html = [
      "<!-- <base href='/a/'> --><template><base href='/b/'></template>",
      '<base href="/c/"><img src="a.svg">',
    ].join("");
    expect(absoluteReferences(html, "/")).toContain('src="/c/a.svg"');
  });

  it("resolves imports in an ecmascript script", () => {
    const html = '<script type="text/ecmascript">import("./a.js")</script>';
    expect(absoluteReferences(html, "/d/p")).toContain('"/d/a.js"');
  });

  it.each([" a", "a "])("notices one space at a text edge: '%s'", (text) => {
    const page = (words) => `<body><section>${words}</section></body>`;
    expect(spacingEdit(page(text), page("a")).length).toBeGreaterThan(1);
  });

  it("splits alike when only the depth of wrappers differs", () => {
    const main = (extra) =>
      parse(
        `<main><article><section class="w">${extra}<section id="a"><h2>A</h2></section><section id="b"><h2>B</h2></section></section></article></main>`,
      );
    expect(splitsWhole(main(""), main("<h2>New</h2>"))).toBe(true);
    expect(
      pageChanges(main(""), main("<h2>New</h2>")).map((b) =>
        b.changes.map((c) => c.type),
      ),
    ).toEqual([["added"]]);
  });

  it("shows a child out of the flow that moved beside a text edit", () => {
    const at = (left) =>
      node({
        children: [
          node({
            style: styles("absolute"),
            insets: `0px auto auto ${left}px`,
            rect: rect(10, 20, left),
          }),
        ],
      });
    const [old, now] = [at(20), at(100)];
    expect(restyledParts(old, now, new Set(), new Set([now]))).toEqual([
      { before: old, after: now, redrawn: true },
    ]);
  });

  it("shows a picture whose file was replaced", () => {
    const at = () =>
      node({
        children: [node({ tag: "IMG", media: "/img/a.png" })],
      });
    const [old, now] = [at(), at()];
    expect(
      restyledParts(old, now, new Set(), new Set(), ["/img/a.png"]),
    ).toEqual([
      { before: old.children[0], after: now.children[0], redrawn: true },
    ]);
    expect(restyledParts(old, now, new Set(), new Set(), ["/b.png"])).toEqual(
      [],
    );
  });

  it.each([
    [140, true],
    [1140, false],
  ])("explains growth to %i only by what was added", (height, explained) => {
    const part = {
      before: node(),
      after: node({ rect: rect(0, height) }),
    };
    const edits = [{ type: "added", was: rect(0, 0), is: rect(10, 40) }];
    expect(explainsResize(part, edits, new Set())).toBe(explained);
  });

  it("counts a restyle of a second element as its own version", () => {
    const part = (to) => ({
      before: node({ style: "a" }),
      after: node({ style: to }),
    });
    expect(
      styleVariants([
        { parts: [part("b"), part("c")] },
        { parts: [part("b"), part("d")] },
      ]),
    ).toBe(2);
  });

  it("keeps every block when slots do not line up", () => {
    const block = (name) => ({
      label: name,
      blockKey: "section",
      changes: [
        {
          type: "text",
          path: "section>p",
          before: "",
          after: name,
          a: [0],
          b: [0],
        },
      ],
    });
    const entries = groupChanges(
      new Map([
        ["/c/a", [block("x"), block("y")]],
        ["/c/b", [block("y"), block("z")]],
      ]),
      () => "/c/",
    );
    const listed = entries.flatMap((e) =>
      [...e.blocks].map(([route, b]) => `${route} ${b.label}`),
    );
    expect(listed.sort()).toEqual(["/c/a x", "/c/a y", "/c/b y", "/c/b z"]);
  });

  it("folds only entries that have one version", () => {
    const entry = (label, variants) => ({
      label,
      variants,
      fold: "same",
      routes: ["/"],
    });
    expect(foldSameWords([entry("a", 1), entry("b", 2)])).toHaveLength(2);
    expect(foldSameWords([entry("a", 1), entry("b", 1)])).toHaveLength(1);
  });

  it.each([
    "</template><main><details>",
    "</main><main><details>",
    "<template><main></template><main><details>",
    "<main><iframe><details></iframe><details>",
    "<main><select><details></select><details>",
  ])("numbers the first answer 0 in %s", (html) => {
    const numbered = [...stampSource(html).matchAll(/data-pr-answer="(\d+)"/g)];
    expect(numbered.map((m) => m[1])).toEqual(["0"]);
  });

  it.each(["<x 1a>\n```", "<x @click=go>\n```", "    code\n<span>\n~~~"])(
    "puts the block where it renders: %s",
    (body) => {
      const block = `${BLOCK_START}\nnew\n${BLOCK_END}`;
      const out = replaceEvidenceBlock(`Intro\n\n${body}`, block);
      const at = out.indexOf(BLOCK_START);
      expect(out.slice(0, at).endsWith("\n\n")).toBe(true);
    },
  );
});

describe("thirteenth review round", () => {
  const styled = (name, value) =>
    STYLE_PROPERTIES.map((p) => (p === name ? value : "")).join("\n");
  const box = (y, height, x = 0) => ({ x, y, width: 100, height });
  const node = (props = {}) => ({
    tag: "DIV",
    text: "",
    media: "",
    style: styled("position", "static"),
    rect: box(0, 100),
    children: [],
    ...props,
  });
  const site = async (files) => {
    const dir = await mkdtemp(path.join(tmpdir(), "pr-evidence-"));
    scratch.push(dir);
    for (const [name, content] of Object.entries(files)) {
      await writeFile(path.join(dir, name), content);
    }
    return dir;
  };
  const page = (part) =>
    `<html><body><main><section><h2>T</h2>${part}</section></main></body></html>`;

  it("names the file inside a stylesheet that was replaced", async () => {
    const at = (art) =>
      site({
        "index.html": page('<link rel="stylesheet" href="/main.css">'),
        "main.css": "div{background:url(/art.svg)}",
        "art.svg": art,
      });
    const found = await compareBuilds(await at("<a/>"), await at("<b/>"));
    expect(found.styleChanged.get("/").swapped).toEqual(["/art.svg"]);
  });

  it("runs the style check for an unquoted style value", async () => {
    const at = (color) =>
      site({ "index.html": page(`<p style=color:${color}>a</p><a>x</a>`) });
    const found = await compareBuilds(await at("red"), await at("tan"));
    expect([...found.styleChanged.keys()]).toEqual(["/"]);
  });

  it.each([
    ['<img src="/a&amp;b.png">', "/a%26b.png"],
    ['<img src="/a&#38;b.png">', "/a%26b.png"],
    ['<img src="/sp ace.png">', "/sp%20ace.png"],
    ['<p style="background:url(&#39;/a&amp;b.png&#39;)">t</p>', "/a%26b.png"],
    ['<p style="background:url(&quot;./p(v2).svg&quot;)">t</p>', "/p(v2).svg"],
  ])("reads the address a browser reads: %s", (html, ref) => {
    const seen = [];
    pageFingerprint(absoluteReferences(html, "/"), (name) => {
      seen.push(name);
      return null;
    });
    expect(seen).toContain(ref);
  });

  it.each([
    "<div title=\"<base href='/other/'>\">t</div>",
    "</template><template><base href=/other/></template>",
  ])("takes no base address from text or a template: %s", (before) => {
    const html = `${before}<img src="a.png">`;
    expect(absoluteReferences(html, "/deep/page")).toContain("/deep/a.png");
  });

  it("shows an edited offset even where the parent also resized", () => {
    const at = (top, height) =>
      node({
        rect: box(0, height),
        children: [node({ insets: `${top} auto auto auto`, rect: box(0, 10) })],
      });
    const [old, now] = [at("0px", 100), at("40px", 200)];
    now.style = old.style;
    expect(restyledParts(old, now)).toEqual([
      { before: old, after: now, redrawn: true },
    ]);
  });

  it("leaves a box out of the flow that only followed the words", () => {
    const at = (y) =>
      node({
        children: [node({ insets: "auto auto auto auto", rect: box(y, 10) })],
      });
    expect(restyledParts(at(0), at(40), new Set(), new Set())).toEqual([
      expect.not.objectContaining({ redrawn: true }),
    ]);
  });

  it("does not explain new padding by an added element", () => {
    const part = {
      before: node({ style: styled("padding", "20px") }),
      after: node({ style: styled("padding", "64px"), rect: box(0, 184) }),
    };
    const edits = [{ type: "added", was: box(0, 0), is: box(20, 40) }];
    expect(explainsResize(part, edits, new Set())).toBe(false);
  });

  // A dark top row on white, and some dark pixels in the second row.
  const image = (dark) => {
    const data = new Uint8ClampedArray(40 * 20 * 4).fill(255);
    for (let col = 0; col < 40; col += 1) data.set([0, 0, 0], col * 4);
    for (const col of dark) data.set([0, 0, 0], (40 + col) * 4);
    return data;
  };
  const differing = (before, after, aligned) =>
    differingPixels(
      image(before),
      [image(after), image(after), image(after)],
      40,
      20,
      () => false,
      { strip: 4, context: 2, aligned },
    ).differing;
  const whole = Array.from({ length: 40 }, (_, col) => col);

  it("counts only the pixels of a second border row that differ", () => {
    expect(differing([], whole, true)).toBe(40);
    expect(differing([], [3], true)).toBeLessThan(3);
  });

  it("opens the same wrappers by name, not by count", () => {
    const doc = (id) =>
      new JSDOM(
        `<main><section id="${id}"><section><p>a</p></section><section><p>b</p></section></section></main>`,
      ).window.document;
    expect(splitsWhole(doc("a"), doc("a"))).toBe(false);
    expect(splitsWhole(doc("a"), doc("b"))).toBe(true);
  });
});

describe("fourteenth review round", () => {
  const references = (html, route = "/deep/page") => {
    const seen = [];
    pageFingerprint(absoluteReferences(html, route), (ref) => {
      seen.push(ref);
      return null;
    });
    return seen;
  };

  it.each([
    ['<img src="/a&#32;b.svg">', "/a%20b.svg"],
    ['<img src="a.svg ">', "/deep/a.svg"],
    ['<img src="/img/my  photo.png">', "/img/my%20%20photo.png"],
    ['<p style="background:url(&#x22;/a b.png&#x22;)">t</p>', "/a%20b.png"],
    ['<template><img src="t.png"></template>', "/deep/t.png"],
  ])("reads the address a browser reads: %s", (html, ref) => {
    expect(references(html)).toContain(ref);
  });

  it.each([
    '<base href=""><base href="/wrong/">',
    "<!--><base href=/x/>-->",
    "<svg><![CDATA[<base href='/x/'>]]></svg>",
  ])("takes the base address a browser takes: %s", (before) => {
    const html = `${before}<img src="a.png">`;
    const expected = before.startsWith("<!-->") ? "/x/a.png" : "/deep/a.png";
    expect(references(html)).toContain(expected);
  });

  const site = async (files) => {
    const dir = await mkdtemp(path.join(tmpdir(), "pr-evidence-"));
    scratch.push(dir);
    for (const [name, content] of Object.entries(files)) {
      await writeFile(path.join(dir, name), content);
    }
    return dir;
  };

  it("names a replaced font by its family", async () => {
    const at = (font) =>
      site({
        "index.html":
          '<link rel="stylesheet" href="/main.css"><main><p>a</p></main>',
        "main.css":
          '@font-face{font-family:"Nunito";src:url(f.woff2) format("woff2")}',
        "f.woff2": font,
      });
    const found = await compareBuilds(await at("one"), await at("two"));
    expect(found.styleChanged.get("/").swapped).toContain("font:nunito");
  });

  const box = (y, height) => ({ x: 0, y, width: 100, height });
  const style = (values) =>
    STYLE_PROPERTIES.map((p) => values[p] ?? "").join("\n");
  const node = (extra) => ({
    tag: "P",
    text: "a",
    media: "",
    style: style({}),
    rect: box(0, 20),
    children: [],
    ...extra,
  });

  it.each([
    ["a name with a space", { media: "/a%20b.svg" }, ["/a b.svg"], true],
    [
      "a name with brackets",
      { style: 'url("/a(1).svg")' },
      ["/a(1).svg"],
      true,
    ],
    [
      "a two-part name",
      { media: "/v.original.png" },
      ["/v.original.png"],
      true,
    ],
    ["the same name elsewhere", { media: "/b/i.png" }, ["/a/i.png"], false],
    [
      "a replaced font",
      { style: style({ "font-family": '"Nunito", serif' }) },
      ["font:nunito"],
      true,
    ],
  ])("finds what draws %s", (_, extra, swapped, found) => {
    const part = node(extra);
    const parts = restyledParts(part, part, new Set(), new Set(), swapped);
    expect(parts.length > 0).toBe(found);
  });

  it("does not explain a new border away as rewording", () => {
    const part = (border, height) =>
      node({
        style: style({ "border-bottom": border }),
        rect: box(0, height),
      });
    const edit = {
      type: "text",
      was: box(10, 20),
      is: box(10, 40),
    };
    const run = (border) =>
      explainsResize(
        { before: part("", 40), after: part(border, 60 + (border ? 2 : 0)) },
        [edit],
        new Set(),
      );
    expect(run("")).toBe(true);
    expect(run("2px solid")).toBe(false);
  });
});

describe("fifteenth review round", () => {
  const site = async (files) => {
    const dir = await mkdtemp(path.join(tmpdir(), "pr-evidence-"));
    scratch.push(dir);
    for (const [name, content] of Object.entries(files)) {
      await mkdir(path.dirname(path.join(dir, name)), { recursive: true });
      await writeFile(path.join(dir, name), content);
    }
    return dir;
  };

  it.each([
    '<noscript><base href="/x/"></noscript>',
    '<head><noscript><base href="/x/"></noscript></head>',
  ])("ignores a base a scripting browser never reads: %s", (before) => {
    const out = absoluteReferences(`${before}<img src="a.png">`, "/deep/page");
    expect(out).toContain('src="/deep/a.png"');
    expect(out).toContain('<noscript><base href="/x/"></noscript>');
  });

  it("finds a replaced font used as a fallback", () => {
    const part = {
      tag: "P",
      text: "a",
      media: "",
      style: STYLE_PROPERTIES.map((p) =>
        p === "font-family" ? "Gone, Nunito, serif" : "",
      ).join("\n"),
      rect: { x: 0, y: 0, width: 100, height: 20 },
      children: [],
    };
    const parts = restyledParts(part, part, new Set(), new Set(), [
      "font:nunito",
    ]);
    expect(parts).toHaveLength(1);
  });

  it("counts a pixel once when two passes find it", () => {
    const image = (rows) => {
      const data = new Uint8ClampedArray(100 * 20 * 4).fill(255);
      for (const row of rows) {
        for (const col of [3, 4]) {
          data.set([0, 0, 0], (row * 100 + col) * 4);
        }
      }
      return data;
    };
    const right = image([0, 1, 4]);
    const { differing } = differingPixels(
      image([0, 1, 2, 4]),
      [right, right, right],
      100,
      20,
      () => false,
      { strip: 4, context: 2 },
    );
    expect(differing).toBe(2);
  });

  it("says where and how much an unmarked block was resized", () => {
    const side = (height) => ({ rect: { y: 80, height } });
    const at = (was, is, parts = []) =>
      sizeNote({ old: side(was), block: side(is), parts });
    expect(at(60, 70.5)).toBe("height was 60px, now 71px, 80px down the page");
    expect(at(60, 60.6)).toBe("");
    expect(at(60, 70, [{}])).toBe("");
  });

  it.each([
    ["<p style='background:url(\"a\\20 b.svg\")'>t</p>", "/deep/a%20b.svg"],
    ["<style>p{background:url(a\\ b.svg)}</style>", "/deep/a%20b.svg"],
    ["<style>p{background:url(a\\(1\\).svg)}</style>", "/deep/a(1).svg"],
  ])("reads an address written with CSS escapes: %s", (html, ref) => {
    const seen = [];
    pageFingerprint(absoluteReferences(html, "/deep/page"), (found) => {
      seen.push(found);
      return null;
    });
    expect(seen).toContain(ref);
  });

  const redirect = (location) => ({
    status: () => (location ? 308 : 200),
    headers: () => ({ location }),
  });
  it.each([
    [["/next"], true],
    [["http://elsewhere.test/"], false],
    [["/next", "http://elsewhere.test/"], false],
  ])("checks every hop of a redirect: %j", async (hops, stays) => {
    const [first, ...rest] = hops;
    const route = { fetch: async () => redirect(rest.shift()) };
    const allowed = (url) => url.origin === "http://127.0.0.1";
    const last = await followRedirects(
      route,
      redirect(first),
      "http://127.0.0.1/",
      allowed,
    );
    expect(last?.address ?? null).toBe(stays ? "http://127.0.0.1/next" : null);
  });

  const part = (before, after) => ({
    before: { style: before, rect: { x: 0, y: 0, width: 100, height: 40 } },
    after: { style: after, rect: { x: 0, y: 0, width: 100, height: 60 } },
  });
  const styled = (color) =>
    STYLE_PROPERTIES.map((name) => {
      if (name === "color") return color;
      return name.startsWith("border-") && name !== "border-radius"
        ? `0px none ${color}`
        : "auto";
    }).join("\n");
  it("keeps a reworded box explained when only its colour also changed", () => {
    const box = part(styled("rgb(0, 0, 0)"), styled("rgb(1, 0, 0)"));
    const words = {
      type: "text",
      was: { x: 10, y: 10, width: 80, height: 20 },
      is: { x: 10, y: 10, width: 80, height: 40 },
    };
    expect(explainsResize(box, [words], new Set([box.after]))).toBe(true);
  });

  it.each([
    ['<script>a="<noframes>"</script>', 'a="<noframes>"'],
    ['<script>a="<noscript>"</script>', 'a="<noscript>"'],
    ["<noframes><p>x</p></noframes>", "<noframes><p>x</p></noframes>"],
  ])(
    "keeps the page's own words apart from the noscript stand in: %s",
    (html, kept) => {
      expect(absoluteReferences(html, "/page")).toContain(kept);
    },
  );

  it("resolves an escaped CSS name that decodes to a full address", () => {
    expect(
      absoluteReferences('<p style="x:url(\\2f art.svg)">t</p>', "/a/page"),
    ).toContain("url(/art.svg)");
  });

  it("reads a file a module names from its own address", async () => {
    const at = (art) =>
      site({
        "index.html":
          '<script type="module" src="/js/m.js"></script><main><p>a</p></main>',
        "js/m.js": 'new URL("art.svg", import.meta.url)',
        "js/art.svg": art,
      });
    const found = await compareBuilds(await at("one"), await at("two"));
    expect([...found.styleChanged.keys()]).toContain("/");
  });

  it("sees two sources of one font swap places", async () => {
    const at = (first, second) =>
      site({
        "index.html":
          '<link rel="stylesheet" href="/main.css"><main><p>a</p></main>',
        "main.css": `@font-face{font-family:N\\75 nito;src:url(${first}),url(${second})}`,
        "a.woff2": "a",
        "b.woff2": "b",
      });
    const found = await compareBuilds(
      await at("a.woff2", "b.woff2"),
      await at("b.woff2", "a.woff2"),
    );
    expect(found.styleChanged.get("/").swapped).toContain("font:nunito");
  });

  it("reads a quoted family after a space, commas and all", () => {
    const part = {
      tag: "P",
      text: "a",
      media: "",
      style: STYLE_PROPERTIES.map((p) =>
        p === "font-family" ? 'Gone, "N, N", serif' : "",
      ).join("\n"),
      rect: { x: 0, y: 0, width: 100, height: 20 },
      children: [],
    };
    expect(
      restyledParts(part, part, new Set(), new Set(), ["font:n, n"]),
    ).toHaveLength(1);
  });

  it("counts a block too tall for a Set", () => {
    const [width, height] = [1280, 13200];
    const white = new Uint8ClampedArray(width * height * 4).fill(255);
    const black = new Uint8ClampedArray(width * height * 4);
    const { differing } = differingPixels(
      white,
      [black, black, black],
      width,
      height,
      () => false,
      { strip: 64, context: 16 },
    );
    expect(differing).toBe(width * height);
  }, 60_000);

  it("names the screen each spacer size belongs to", () => {
    const item = (viewport, height) => ({
      viewport,
      old: { rect: { y: 0, height: 60 } },
      block: { rect: { y: 0, height } },
      parts: [],
    });
    expect(sizeNotes([item("phone", 71), item("desktop", 90)])).toBe(
      "on phone height was 60px, now 71px, at the top of the page; " +
        "on desktop height was 60px, now 90px, at the top of the page",
    );
  });

  it.each([
    '<textarea><noscript></textarea><img alt="<noscript>">',
    "<noscript-x>a</noscript-x>",
    '<noscript><base href="/q/"></noscript><img src="p.png">',
    "<noframes><base href='/q/'></noframes><img src=\"p.png\">",
  ])("changes nothing that only looks like a noscript tag: %s", (html) => {
    // Serializing escapes a tag written inside text or an attribute.
    const out = absoluteReferences(html, "/a/page")
      .replaceAll("&lt;", "<")
      .replaceAll("&gt;", ">");
    expect(out).not.toContain("noframes-");
    expect(out).not.toContain("/q/p.png");
    for (const tag of html.match(/<\/?no\w+[-\w]*>/g) ?? []) {
      expect(out).toContain(tag);
    }
  });

  it("follows an @import written without a space", () => {
    expect(
      absoluteReferences('<style>@import"y.css";</style>', "/a/page"),
    ).toContain('@import"/a/y.css"');
  });

  it("reads a picture a script names in CSS", async () => {
    const at = (art) =>
      site({
        "index.html": '<script src="/m.js"></script><main><p>a</p></main>',
        "m.js": "x.style.backgroundImage = 'url(\"./art.svg\")'",
        "art.svg": art,
      });
    const found = await compareBuilds(await at("one"), await at("two"));
    expect([...found.styleChanged.keys()]).toContain("/");
  });

  it.each([
    ['<svg><base href="/q/"/></svg><img src="pic.svg">', '"/a/pic.svg"'],
    [
      '<svg><![CDATA[<noscript>]]></svg><p></noscript></p><img src="f.png">',
      '"/a/f.png"',
    ],
    ["<!--pr-noscript-0--><noscript>n</noscript>", "<!--pr-noscript-0-->"],
    ["<style>@IMPORT/**/'y.css';</style>", "'/a/y.css'"],
    ['<style>a{x:image-set("f.png" 1x)}</style>', 'image-set("/a/f.png" 1x)'],
    [
      '<script type="module">new URL("art$2.svg", import.meta.url)</script>',
      '"/a/art%242.svg"',
    ],
  ])("resolves what a browser would in %s", (html, expected) => {
    expect(absoluteReferences(html, "/a/page")).toContain(expected);
  });

  it("is not stalled by tags that never close", () => {
    const started = Date.now();
    absoluteReferences("<p x=".repeat(20_000), "/a/page");
    expect(Date.now() - started).toBeLessThan(1500);
  });

  it("follows a chain of modules to its end", async () => {
    const at = (art) =>
      site({
        "index.html":
          '<script type="module" src="/a.js"></script><main><p>a</p></main>',
        "a.js": 'import "./b.js"',
        "b.js": 'import "./c.js"',
        "c.js": 'import "./d.js"',
        "d.js": 'new URL("art.svg", import.meta.url)',
        "art.svg": art,
      });
    const found = await compareBuilds(await at("one"), await at("two"));
    expect([...found.styleChanged.keys()]).toContain("/");
  });

  it.each([
    ['"A;B"', "font:a;b"],
    ["My   Font", "font:my font"],
  ])("files a replaced font under %s", async (family, key) => {
    const at = (font) =>
      site({
        "index.html":
          '<link rel="stylesheet" href="/main.css"><main><p>a</p></main>',
        "main.css": `@font-face{font-family:${family};src:url(f.woff2)}`,
        "f.woff2": font,
      });
    const found = await compareBuilds(await at("one"), await at("two"));
    expect(found.styleChanged.get("/").swapped).toContain(key);
  });

  it("sees two faces of one family swap places", async () => {
    const face = (file) => `@font-face{font-family:N;src:url(${file})}`;
    const at = (css) =>
      site({
        "index.html":
          '<link rel="stylesheet" href="/main.css"><main><p>a</p></main>',
        "main.css": css,
        "a.woff2": "a",
        "b.woff2": "b",
      });
    const found = await compareBuilds(
      await at(face("a.woff2") + face("b.woff2")),
      await at(face("b.woff2") + face("a.woff2")),
    );
    expect(found.styleChanged.get("/").swapped).toContain("font:n");
  });

  it.each([
    [
      '<style>a{x:image-set(url("o.svg") 2x, "p.svg" 1x)}</style>',
      '"/a/p.svg"',
    ],
    [
      "<style>a{x:image-set(linear-gradient(rgb(0,0,0),rgb(1,1,1)) 2x, 'p.svg' 1x)}</style>",
      "'/a/p.svg'",
    ],
    [`<style>@import "font's.css";</style>`, `"/a/font%27s.css"`],
    ['<style>a::after{content:"url(";x:url(p.svg)}</style>', "url(/a/p.svg)"],
  ])("finds the file named in %s", (html, expected) => {
    expect(absoluteReferences(html, "/a/page")).toContain(expected);
  });

  it("leaves a type() and a plain string alone", () => {
    const html =
      '<style>a{content:"x.png";x:image-set(url(p.svg) type("a.png"))}</style>';
    const out = absoluteReferences(html, "/a/page");
    expect(out).toContain('content:"x.png"');
    expect(out).toContain('type("a.png")');
  });

  it.each([
    'import /* note */ "./child.js";',
    'import x from // note\n "./child.js";',
    'new URL(/* @vite-ignore */ "./child.js", import.meta.url)',
  ])("follows a module named past a comment: %s", async (entry) => {
    const at = (child) =>
      site({
        "index.html":
          '<script type="module" src="/a.js"></script><main><p>a</p></main>',
        "a.js": entry,
        "child.js": child,
      });
    const found = await compareBuilds(await at("one"), await at("two"));
    expect([...found.styleChanged.keys()]).toContain("/");
  });

  it("sees two imports of one family swap places", async () => {
    const face = (file) => `@font-face{font-family:N;src:url(${file})}`;
    const at = (main) =>
      site({
        "index.html":
          '<link rel="stylesheet" href="/main.css"><main><p>a</p></main>',
        "main.css": main,
        "a.css": face("a.woff2"),
        "b.css": face("b.woff2"),
        "a.woff2": "a",
        "b.woff2": "b",
      });
    const found = await compareBuilds(
      await at('@import "a.css"; @import url("b.css");'),
      await at('@import url("b.css"); @import "a.css";'),
    );
    expect(found.styleChanged.get("/").swapped).toContain("font:n");
  });

  it.each([
    ['<svg><rect mask="url(m.svg#a)"/></svg>', "url(/a/m.svg#a)"],
    ['<table background="bg.png"></table>', '"/a/bg.png"'],
    ["<script>import(`./b.js`)</script>", "/a/b.js"],
    ['<noscript><base href="/q/"></noscript x><img src="a.png">', '"/a/a.png"'],
  ])("finds the address in %s", (html, expected) => {
    expect(absoluteReferences(html, "/a/page")).toContain(expected);
  });

  it("gives a malformed page the same fingerprint on every run", () => {
    const html = '<p>1 <b <noscript><base href="/x/"></noscript>';
    expect(absoluteReferences(html, "/p")).toBe(absoluteReferences(html, "/p"));
  });

  it.each(["const s=`/images/pic.webp`;img.src=s", "import(`./images/b.js`)"])(
    "follows a backtick name in a script: %s",
    async (code) => {
      const at = (bytes) =>
        site({
          "index.html":
            '<script type="module" src="/a.js"></script><main><p>a</p></main>',
          "a.js": code,
          "images/pic.webp": bytes,
          "images/b.js": bytes,
        });
      const found = await compareBuilds(await at("one"), await at("two"));
      expect([...found.styleChanged.keys()]).toContain("/");
    },
  );

  it("knows a backdrop grown by the words over it", () => {
    const node = (height, text, x = 0) => ({
      text,
      children: [],
      rect: { x, y: 0, width: 100, height },
    });
    const backdrop = { old: node(500, ""), block: node(573, "") };
    const words = {
      old: node(500, "a"),
      block: node(573, "b"),
      known: {},
    };
    expect(followsItsContent(backdrop, [backdrop, words])).toBe(true);
    const aside = {
      ...words,
      old: node(500, "a", 200),
      block: node(573, "b", 200),
    };
    expect(followsItsContent(backdrop, [backdrop, aside])).toBe(false);
    const still = { ...words, block: node(500, "a") };
    const unlisted = { ...words, known: undefined };
    expect(followsItsContent(backdrop, [backdrop, unlisted])).toBe(false);
    expect(followsItsContent(backdrop, [backdrop, still])).toBe(false);
  });
});

describe("an unchanged block that moved by a fraction of a pixel", () => {
  const image = (value) =>
    Uint8ClampedArray.from(
      Array.from({ length: 256 }, (_, i) => value(i % 16)).flatMap((v) => [
        v,
        v,
        v,
        255,
      ]),
    );
  const row = (a, b) => firstStrayRow(a, b, 16, 16, () => false, { drift: 32 });

  it("ignores an edge resampled by half a pixel", () => {
    const sharp = image((x) => (x >= 4 ? 255 : 0));
    const soft = image((x) => (x > 4 ? 255 : x === 4 ? 128 : 0));
    expect(row(sharp, soft)).toBe(null);
  });

  it.each([
    ["appeared", () => 0, (x) => (x === 3 ? 255 : 0)],
    ["moved", (x) => (x === 2 ? 0 : 255), (x) => (x === 6 ? 0 : 255)],
  ])("still finds a stripe that %s", (_, before, after) => {
    expect(row(image(before), image(after))).toBe(0);
  });
});

describe("nineteenth review round", () => {
  it("keeps reading image-set after a bare url()", () => {
    const css = 'a{x:image-set(url(a.svg) 1x, "b.svg" 2x)}';
    expect(cssReferences(css).map((r) => r.value)).toEqual(["a.svg", "b.svg"]);
  });

  it("does not stall on a script full of comment markers", () => {
    const code = `<script>import /*${"*//*".repeat(60)}</script>`;
    expect(absoluteReferences(code, "/p")).toContain("*//*");
  }, 2000);
});

describe("nineteenth review round, names and colours", () => {
  it.each(["a{x:u\\72l(a.png)}", 'a{x:image("a.png")}', 'a{x:src("a.png")}'])(
    "finds the file in %s",
    (css) => {
      expect(cssReferences(css).map((r) => r.value)).toEqual(["a.png"]);
    },
  );

  it("groups one edit around a name that differs on every page", () => {
    const routes = Array.from({ length: 14 }, (_, i) => `/p${i}`);
    const main = (lead) => (route) =>
      page({ main: `<p>${lead} then <strong>${route.slice(1)}</strong></p>` });
    const entries = entriesFor(
      changesFor(routes, main("You are here"), main("Location")),
    );
    expect(entries).toHaveLength(1);
    expect(entries[0].added).toContain("Location then p");
  });

  it("finds a slight recolour", () => {
    const fill = (rgb) =>
      Uint8ClampedArray.from(
        Array.from({ length: 64 }, () => [...rgb, 255]).flat(),
      );
    const white = fill([255, 255, 255]);
    const cream = fill([255, 248, 240]);
    expect(firstStrayRow(white, cream, 8, 8, () => false, { drift: 8 })).toBe(
      0,
    );
  });
});

describe("nineteenth review round, pictures and fields", () => {
  it("tells apart two fields holding different values", () => {
    const node = (state) => ({
      tag: "INPUT",
      style: "",
      text: "",
      state,
      rect: { x: 0, y: 0, width: 10, height: 10 },
      children: [],
    });
    expect(sameTree(node("100"), node("101"))).toBe(false);
  });

  it("keeps a backdrop that also widened", () => {
    const node = (width, height, text) => ({
      text,
      children: [],
      rect: { x: 0, y: 0, width, height },
    });
    const backdrop = { old: node(80, 60, ""), block: node(200, 120, "") };
    const words = {
      old: node(200, 60, "a"),
      block: node(200, 120, "b"),
      known: {},
    };
    expect(followsItsContent(backdrop, [backdrop, words])).toBe(false);
  });

  it("reports a replaced background attribute as a picture", () => {
    const table = (file) =>
      page({ main: `<table background="${file}"><tr><td>a</td></tr></table>` });
    const [entry] = entriesFor(
      changesFor(
        ["/"],
        () => table("a.svg"),
        () => table("b.svg"),
      ),
    );
    expect(entry.note).toBe("image changed");
  });
});

describe("nineteenth review round, files behind files", () => {
  const build = async (files) => {
    const dir = await mkdtemp(path.join(tmpdir(), "pr-evidence-"));
    for (const [name, content] of Object.entries(files)) {
      await writeFile(path.join(dir, name), content);
    }
    return dir;
  };

  it.each([
    [
      "a picture inside an SVG",
      '<object data="/hero.svg"></object>',
      { "hero.svg": '<svg><image href="photo.svg"/></svg>' },
      "photo.svg",
    ],
    [
      "a quoted import whose name holds ${}",
      '<script type="module" src="/main.js"></script>',
      { "main.js": 'import "./${theme}.js";' },
      "${theme}.js",
    ],
  ])("notices a replaced %s", async (_, html, files, replaced) => {
    const side = (content) =>
      build({ "faq.html": html, ...files, [replaced]: content });
    const found = await compareBuilds(await side("one"), await side("two"));
    expect([...found.styleChanged.keys()]).toEqual(["/faq"]);
  });
});

describe("twentieth review round", () => {
  it("finds a pattern that changed only its mix of colours", () => {
    const columns = (values) =>
      Uint8ClampedArray.from(
        Array.from({ length: 16 * 16 }, (_, i) => {
          const v = values[(i % 16) % 3];
          return [v, v, v, 255];
        }).flat(),
      );
    expect(
      firstStrayRow(
        columns([0, 0, 255]),
        columns([0, 255, 255]),
        16,
        16,
        () => false,
        { drift: 8 },
      ),
    ).toBe(0);
  });

  it("follows an import behind a long comment", async () => {
    const dir = async (text) => {
      const at = await mkdtemp(path.join(tmpdir(), "pr-evidence-"));
      await writeFile(
        path.join(at, "faq.html"),
        '<script type="module" src="/main.js"></script>',
      );
      await writeFile(
        path.join(at, "main.js"),
        `import /* ${"long ".repeat(400)}*/ "./a.js";`,
      );
      await writeFile(path.join(at, "a.js"), text);
      return at;
    };
    const found = await compareBuilds(await dir("one"), await dir("two"));
    expect([...found.styleChanged.keys()]).toEqual(["/faq"]);
  });

  it.each([
    'a{b:u\\72 l("./a.svg")}',
    "a{b:\\url(./a.svg)}",
    '@\\69mport "./a.svg";',
  ])("reads an escaped name: %s", (css) => {
    expect(cssReferences(css).map((r) => r.value)).toEqual(["./a.svg"]);
  });

  const changed = async (files, name) => {
    const at = async (bytes) => {
      const dir = await mkdtemp(path.join(tmpdir(), "pr-evidence-"));
      for (const [file, text] of Object.entries({ ...files, [name]: bytes })) {
        await writeFile(path.join(dir, file), text);
      }
      return dir;
    };
    const found = await compareBuilds(await at("one"), await at("two"));
    return [...found.styleChanged.keys()];
  };

  it.each([
    '<image href="b&#46;png"/>',
    '<foreignObject><img xmlns="http://www.w3.org/1999/xhtml" src="b.png"/></foreignObject>',
  ])("follows a picture inside an SVG: %s", async (inside) => {
    const files = {
      "faq.html": '<object data="/a.svg"></object>',
      "a.svg": `<svg xmlns="http://www.w3.org/2000/svg">${inside}</svg>`,
    };
    expect(await changed(files, "b.png")).toEqual(["/faq"]);
  });

  it("follows an import whose name holds the other quote", async () => {
    const files = {
      "faq.html": '<script type="module" src="/main.js"></script>',
      "main.js": `import "./a'b.js";`,
    };
    expect(await changed(files, "a'b.js")).toEqual(["/faq"]);
  });

  it("keeps a backdrop that moved down as it grew", () => {
    const node = (y, height, text) => ({
      text,
      children: [],
      rect: { x: 0, y, width: 100, height },
    });
    const backdrop = { old: node(0, 100, ""), block: node(200, 200, "") };
    const words = {
      old: node(0, 500, "a"),
      block: node(0, 600, "b"),
      known: {},
    };
    expect(followsItsContent(backdrop, [backdrop, words])).toBe(false);
  });

  it("keeps two different moves of an inline word apart", () => {
    const move = (route, before, after) =>
      pageChanges(
        doc(page({ main: `<p>${before}</p>` })),
        doc(page({ main: `<p>${after}</p>` })),
      );
    const entries = entriesFor(
      new Map([
        [
          "/a",
          move("/a", "Hello <b>Alice</b> there", "<b>Alice</b> Hello there"),
        ],
        ["/b", move("/b", "Hello <b>Bob</b> there", "Hello there <b>Bob</b>")],
      ]),
    );
    expect(entries).toHaveLength(2);
  });
});

describe("twentieth review round, Fable", () => {
  it.each([
    'a{b:ur\\6c ("./a.svg")}',
    'a{b:imag\\65 ("./a.svg")}',
    "a{b:\\75 rl(./a.svg)}",
    '@imp\\6frt "./a.svg";',
  ])("reads an escaped name: %s", (css) => {
    expect(cssReferences(css).map((r) => r.value)).toEqual(["./a.svg"]);
  });

  it("leaves a picture out of an identical block's compare", () => {
    const node = (tag, y, children = []) => ({ tag, rect: { y }, children });
    const tree = node("SECTION", 0, [
      node("DIV", 1, [node("IMG", 2), node("svg", 3)]),
      node("CANVAS", 4),
    ]);
    expect(pictureRects(tree)).toEqual([{ y: 2 }]);
  });

  it("tolerates a sharp edge rounded onto the next row", () => {
    const edge = (at) =>
      Uint8ClampedArray.from(
        Array.from({ length: 32 * 16 }, (_, i) => {
          const v = Math.floor(i / 16) < at ? 26 : 248;
          return [v, v, v, 255];
        }).flat(),
      );
    expect(
      firstStrayRow(edge(16), edge(17), 16, 32, () => false, { drift: 8 }),
    ).toBe(null);
  });

  it.each(["constructor", "__proto__"])(
    "names a change to an attribute called %s",
    (name) => {
      const { note } = describeWords([
        { type: "attribute", name, before: "a", after: "b" },
      ]);
      expect(note).not.toMatch(/function|object/);
    },
  );

  it.each([
    ["<a>Home</a> <a>About</a>", "<a>Home</a><a>About</a>", "spacing changed"],
    ["Tickets <a>here</a> now", "Tickets now <a>here</a>", "order changed"],
  ])("labels %s becoming %s", (before, after, label) => {
    const [found] = pageChanges(
      doc(page({ main: `<p>${before}</p>` })),
      doc(page({ main: `<p>${after}</p>` })),
    );
    expect(describeWords(found.changes).note).toBe(label);
  });

  // WHY: captures hide a canvas, so its two pictures would be blank.
  it.each([
    ["CANVAS", true],
    ["VIDEO", false],
  ])("drops a grown %s: %s", (tag, dropped) => {
    const node = (tag, height, text) => ({
      tag,
      text,
      children: [],
      rect: { x: 0, y: 0, width: 100, height },
    });
    const backdrop = {
      old: node(tag, 500, ""),
      block: node(tag, 573, ""),
    };
    const words = {
      old: node("P", 500, "a"),
      block: node("P", 573, "b"),
      known: {},
    };
    expect(followsItsContent(backdrop, [backdrop, words])).toBe(dropped);
  });
});

it("follows an import behind a comment that holds an opener", async () => {
  const at = async (text) => {
    const dir = await mkdtemp(path.join(tmpdir(), "pr-evidence-"));
    await writeFile(
      path.join(dir, "faq.html"),
      '<script type="module" src="/main.js"></script>',
    );
    await writeFile(
      path.join(dir, "main.js"),
      'import /* note /* marker */ "./a.js";',
    );
    await writeFile(path.join(dir, "a.js"), text);
    return dir;
  };
  const found = await compareBuilds(await at("one"), await at("two"));
  expect([...found.styleChanged.keys()]).toEqual(["/faq"]);
});

describe("twenty first review round", () => {
  const build = async (files) => {
    const dir = await mkdtemp(path.join(tmpdir(), "pr-evidence-"));
    for (const [name, text] of Object.entries(files))
      await writeFile(path.join(dir, name), text);
    return dir;
  };
  const styled = async (files, name, was, now) => {
    const found = await compareBuilds(
      await build({ ...files, [name]: was }),
      await build({ ...files, [name]: now }),
    );
    return [...found.styleChanged.keys()];
  };
  const page = {
    "faq.html": '<script type="module" src="/main.js"></script>',
  };

  it.each([
    ["an opener in a block comment", 'import /* text /* text */ "./a.js";'],
    ["a very long line comment", `import //${"x".repeat(5000)}\n "./a.js";`],
    ["an escaped name", 'import "./\\x61.js";'],
    ["an escaped URL name", 'new URL("./\\x61.js", import.meta.url);'],
  ])("follows an import with %s", async (_, main) => {
    const files = { ...page, "main.js": main };
    expect(await styled(files, "a.js", "one", "two")).toEqual(["/faq"]);
  });

  it("follows an escaped import written into the page", async () => {
    const files = {
      "faq.html": '<script type="module">import "./\\x61.js";</script>',
    };
    expect(await styled(files, "a.js", "one", "two")).toEqual(["/faq"]);
  });

  it("walks a long run of line comments once", async () => {
    const files = { ...page, "main.js": "import './a.js';" };
    const lines = "// from\n// new URL(\n".repeat(20000);
    const started = Date.now();
    await styled(files, "a.js", `${lines}1`, `${lines}2`);
    expect(Date.now() - started).toBeLessThan(5000);
  });

  const svg = (body) => `<svg xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
  it.each([
    ["an escaped url in an attribute", svg('<rect filter="u\\72l(b.svg#f)"/>')],
    [
      "a comma in a srcset name",
      svg(
        '<foreignObject><img xmlns="http://www.w3.org/1999/xhtml" srcset="b,c.svg 1x"/></foreignObject>',
      ),
    ],
  ])("follows an SVG file with %s", async (_, art) => {
    const name = art.includes("b,c") ? "b,c.svg" : "b.svg";
    const files = { "faq.html": '<img src="/art.svg">', "art.svg": art };
    expect(await styled(files, name, svg(""), svg("<g/>"))).toEqual(["/faq"]);
  });

  it("follows a stylesheet instruction written with a reference", async () => {
    const files = {
      "faq.html": '<img src="/art.svg">',
      "art.svg": `<?xml-stylesheet href="s&#46;css"?>${svg("")}`,
    };
    expect(await styled(files, "s.css", "a{}", "b{}")).toEqual(["/faq"]);
  });

  it("reads an escape ended by a Windows line end", () => {
    const css = '@imp\\6f\r\nrt "theme.css";';
    expect(cssReferences(css).map((r) => r.value)).toEqual(["theme.css"]);
  });

  it("finds upright stripes turned level", () => {
    const stripes = (pick) => {
      const data = new Uint8ClampedArray(16 * 16 * 4).fill(255);
      for (let y = 0; y < 16; y += 1)
        for (let x = 0; x < 16; x += 1)
          if (pick(x, y)) data.set([0, 0, 0], (y * 16 + x) * 4);
      return data;
    };
    const upright = stripes((x) => x % 2);
    const level = stripes((x, y) => y % 2);
    expect(
      firstStrayRow(upright, level, 16, 16, () => false, { drift: 8 }),
    ).toBe(0);
  });

  it("keeps apart a name moved to the middle and one moved to the end", () => {
    const at = (order) =>
      `<main><section><p>${order.map((n) => `<b>${n}</b>`).join(" ")}</p></section></main>`;
    const moved = (order) =>
      pageChanges(
        new JSDOM(at(["Alice", "Bob", "Carol"])).window.document,
        new JSDOM(at(order)).window.document,
      );
    const orders = [
      ["Bob", "Alice", "Carol"],
      ["Bob", "Carol", "Alice"],
    ].map((order) =>
      JSON.stringify(moved(order)[0].changes.map((c) => c.order ?? null)),
    );
    expect(orders[0]).not.toBe(orders[1]);
  });
});

describe("twenty second review round", () => {
  const inline = (code) =>
    absoluteReferences(`<script type="module">${code}</script>`, "/a/b");

  it.each([
    ['import x from /* was import "./old.js" */ "./y.js";', '*/ "/a/y.js";'],
    ['import // from\n "./y.js";', 'import // from\n "/a/y.js";'],
    [
      'new URL(/* import "./q.js" */ "./art.svg", import.meta.url);',
      '*/ "/a/art.svg", import.meta.url);',
    ],
    [
      'new /* x */ URL ("./art.svg", import.meta.url);',
      'new /* x */ URL ("/a/art.svg", import.meta.url);',
    ],
    ['import // a\r"./y.js";', '"/a/y.js";'],
    ['import // a\u2028"./y.js";', '"/a/y.js";'],
    ['import "./y\\\r\n.js";', 'import "/a/y.js";'],
    ['import "./c\\td.js";', 'import "/a/cd.js";'],
  ])("rewrites %j once", (code, expected) => {
    expect(inline(code)).toContain(expected);
  });

  it.each([
    ["sharp", "soft"],
    ["soft", "sharp"],
  ])("passes fine rows drawn half a pixel lower, %s first", (a, b) => {
    const picture = (shade) => {
      const data = new Uint8ClampedArray(32 * 32 * 4).fill(255);
      for (let i = 0; i < 32 * 32; i += 1) {
        data.fill(shade(Math.floor(i / 32)), i * 4, i * 4 + 3);
      }
      return data;
    };
    const sides = {
      sharp: picture((y) => (y % 2) * 255),
      soft: picture(() => 127),
    };
    const row = firstStrayRow(
      sides[a],
      sides[b],
      32,
      32,
      () => false,
      { drift: 8 },
      () => true,
    );
    expect(row).toBeNull();
  });

  it("calls a swapped svg picture an image change", () => {
    const [found] = pageChanges(
      doc(page({ main: '<svg><image href="/red.svg"/></svg><p>a</p>' })),
      doc(page({ main: '<svg><image href="/blue.svg"/></svg><p>a</p>' })),
    );
    expect(found.changes.every(isPainted)).toBe(true);
    expect(describeWords(found.changes).note).toBe("image changed");
  });
});

it.each([
  [{ x: 0, y: 0, width: 100, height: 4 }, 50, 2, "inside"],
  [{ x: 0, y: 0, width: 100, height: 100 }, 50, 50, "inside"],
  [{ x: 0, y: 0, width: 100, height: 100 }, 1, 50, "rim"],
  [{ x: 0, y: 0, width: 100, height: 100 }, 103, 50, false],
])("places a pixel in %j at %i,%i: %s", (rect, x, y, zone) => {
  expect(pictureZone([rect], x, y)).toBe(zone);
});

describe("twenty third review round", () => {
  const rewrite = (script) =>
    absoluteReferences(`<script type="module">${script}</script>`, "/a/");

  it.each([
    ['/* from `./x */ import "./real.js"; const t = `hi`;', '"/a/real.js"'],
    ["/* import './a */ import \"./it's.js\"", "/a/it%27s.js"],
    ['new URL("./a.svg", import . meta /* c */ . url)', '"/a/a.svg"'],
    ['import "./\\X61.js"', "/a/X61.js"],
    ['import "./\\u{0000041}.js"', '"/a/A.js"'],
    ["new URL(`./a\n.svg`, import.meta.url)", "`/a/a.svg`"],
    ["new URL(`./\\${a}.svg`, import.meta.url)", "/a/%24%7Ba%7D.svg"],
    ['import "/\\x61.js"', '"/a.js"'],
  ])("reads %s", (script, expected) => {
    expect(rewrite(script)).toContain(expected);
  });

  it("leaves a template with a substitution alone", () => {
    const script = "new URL(`./${a}.svg`, import.meta.url)";
    expect(rewrite(script)).toContain(script);
  });

  it.each([
    "a.png 100w 50h,b.png 200w 100h",
    "a.png -1x,b.png 2x",
    "a.png,, b.png 2x",
  ])("finds both pictures of %s", (set) => {
    const out = absoluteReferences(`<img srcset="${set}">`, "/a/");
    expect(out).toContain("/a/a.png");
    expect(out).toContain("/a/b.png");
  });

  it("resolves a url in any attribute of an inline svg", () => {
    const out = absoluteReferences(
      '<svg><rect cursor="url(c.png)"/></svg><img alt="url(d.png)">',
      "/a/",
    );
    expect(out).toContain("/a/c.png");
    expect(out).toContain('alt="url(d.png)"');
  });

  const size = 32;
  const block = (value) => {
    const data = new Uint8ClampedArray(size * size * 4).fill(255);
    for (let y = 0; y < size; y += 1)
      for (let x = 0; x < size; x += 1)
        data.fill(value(x, y), (y * size + x) * 4, (y * size + x) * 4 + 3);
    return data;
  };
  const checker = block((x, y) => ((x + y) % 2) * 255);
  const level = block((_, y) => (y % 2) * 255);
  const grey = block(() => 128);
  const stray = (a, b, redrawn) =>
    firstStrayRow(a, b, size, size, () => false, { drift: 8 }, redrawn);

  it.each([
    ["stripes", checker, level],
    ["checkerboard", level, checker],
  ])("sees a checkerboard or stripes turned into %s", (_, a, b) => {
    expect(stray(a, b)).toBe(0);
    expect(stray(a, b, () => "inside")).toBe(0);
  });
});

describe("twenty fourth review round", () => {
  const size = 32;
  const block = (value) => {
    const data = new Uint8ClampedArray(size * size * 4).fill(255);
    for (let y = 0; y < size; y += 1)
      for (let x = 0; x < size; x += 1)
        data.fill(value(x, y), (y * size + x) * 4, (y * size + x) * 4 + 3);
    return data;
  };
  const stray = (a, b) =>
    firstStrayRow(
      a,
      b,
      size,
      size,
      () => false,
      { drift: 8 },
      () => "inside",
    );
  const checker = (low, high) => block((x, y) => ((x + y) % 2 ? high : low));
  const level = (low, high) => block((_, y) => (y % 2 ? high : low));

  it.each([
    [64, 192],
    [128, 255],
  ])("sees faint checkerboards turned level (%i, %i)", (low, high) => {
    expect(stray(checker(low, high), level(low, high))).toBe(0);
    expect(stray(level(low, high), checker(low, high))).toBe(0);
  });

  it("passes a checkerboard drawn half a pixel off", () => {
    const grey = block(() => 127);
    expect(stray(checker(0, 255), grey)).toBeNull();
    expect(stray(grey, checker(0, 255))).toBeNull();
  });

  const run = (script) =>
    absoluteReferences(`<script type="module">${script}</script>`, "/a/");

  it.each([
    ["import \"./from './b.js'.js\";", "/a/from%20%27./b.js%27.js"],
    [
      "new URL(\"./art.svg?from './fake.js'\", import.meta.url);",
      "/a/art.svg?from%20%27./fake.js%27",
    ],
  ])("still lists the outer name in %j", (script, outer) => {
    expect(run(script)).toContain(`//from "${outer}"`);
  });

  it("reads a base address in brackets", () => {
    expect(run('new URL("./art.svg", ((import.meta.url)));')).toContain(
      '"/a/art.svg"',
    );
  });

  it("keeps a no break space in a srcset name", () => {
    expect(
      absoluteReferences('<img srcset="a\u00a0b.png 1x">', "/a/"),
    ).toContain("/a/a%C2%A0b.png 1x");
  });

  it("reads huge literals without overflowing", () => {
    const long = "x".repeat(9_000_000);
    expect(() => run(`from\`${long}`)).not.toThrow();
    expect(() => run(`import "./${long}";`)).not.toThrow();
    const escaped = "\\x".repeat(3_000_000);
    expect(() => run(`import "./${escaped}";`)).not.toThrow();
    expect(() =>
      rewriteCss(`a{c:"${escaped}"}`, ({ value }) => value),
    ).not.toThrow();
    expect(() =>
      rewriteCss(`a{b:url(${long});c:"${long}"}`, ({ value }) => value),
    ).not.toThrow();
  });
});

describe("twenty fifth review round", () => {
  const run = (script, type = "module") =>
    absoluteReferences(`<script type="${type}">${script}</script>`, "/a/");

  it("does not hang on unclosed quotes or long runs of line ends", () => {
    const open = "a".repeat(5000);
    for (const quote of ['"', "'", "`", "url("]) {
      run(`import ${quote}./${open}`);
      rewriteCss(`a{c:${quote}${open}`, ({ value }) => value);
    }
    run(`import "./${"\\n".repeat(100_000)}.js";`);
  }, 5000);

  it("reads large inline data in styles, tags and scripts", () => {
    const data = "A".repeat(9_000_000);
    expect(() =>
      run(`const s = "url(data:x,${data})"; const t = "/${data}";`),
    ).not.toThrow();
    expect(() =>
      absoluteReferences(
        `<style>@font-face{font-family:x;src:url("data:x,${data}")}</style><img alt=${data} src="b.png">`,
        "/a/",
      ),
    ).not.toThrow();
  }, 30_000);

  it.each([
    'new URL(("./art.svg"), import.meta.url)',
    'import(("./art.svg"))',
    'new URL("./art.svg", document.baseURI)',
    'new URL("./art.svg", location.href)',
    'new URL("./art.svg", self.location)',
  ])("resolves %s", (script) => {
    expect(run(script)).toContain("/a/art.svg");
  });

  it("runs a script whose type has spaces around it", () => {
    expect(run('import "./w.js";', " module ")).toContain("/a/w.js");
  });
});

describe("stampSource on unusual source", () => {
  it("marks the root when the only <html> is in a comment or script", () => {
    for (const source of [
      "<!-- example: <html> --><p>a</p>",
      '<script>const x = "<html>";</script><p>a</p>',
    ])
      expect(stampSource(source)).toContain('<html data-pr-src="">');
  });

  it("keeps a quoted < inside an attribute", () => {
    expect(stampSource('<p title="a<b">x</p>')).toContain(
      '<p data-pr-src="" title="a<b">',
    );
  });

  it("reads a long run of unfinished tags without rescanning it", () => {
    const tails = ["<p x=", "<p", "<!-- ", "<script >", "</main "];
    const started = performance.now();
    for (const tail of tails) stampSource(tail.repeat(40_000));
    expect(performance.now() - started).toBeLessThan(2_000);
  });
});
