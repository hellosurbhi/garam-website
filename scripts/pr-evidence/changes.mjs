/**
 * What changed between two builds, as a list of distinct changes rather than a
 * list of pages. Pure logic over DOM documents: no browser, no network.
 */
import { createHash } from "node:crypto";

// WHY skipped: none of these paint in a screenshot taken at page load, or they
// differ between two captures for reasons that are not the PR (consent banner,
// sticky bar, third-party reel embeds, the cursor and grain decorations).
export const SKIP_SELECTOR =
  "script, style, noscript, template, link, meta, dialog:not([open]), [hidden], #cookie-banner, #sticky-cta, .reel-embed, iframe, .grain-overlay, .cursor, .cursor-ring";

/**
 * Split a page into non-overlapping visible blocks: each body child, with
 * <main> (and any single wrapper inside it) opened into its sections.
 * WHY self-contained: the same source runs in Node on a parsed document and
 * inside the live page through page.evaluate, so it must not close over
 * anything in this module.
 */
export function describeBlocks(doc, skip, whole = false) {
  const kids = (el) => [...el.children].filter((c) => !c.matches(skip));
  const ownText = (el) =>
    [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
  const identity = (el) => {
    const classes = [...el.classList]
      .filter((c) => !c.startsWith("astro-"))
      .sort();
    const tag = el.tagName.toLowerCase();
    return el.id ? `${tag}#${el.id}` : [tag, ...classes].join(".");
  };
  const clean = (text) => (text ?? "").replace(/\s+/g, " ").trim();
  const label = (el) => {
    const tag = el.tagName.toLowerCase();
    const name = el.classList[0] ?? "";
    if (tag === "footer" || /footer/i.test(name)) return "Footer";
    if (tag === "nav" || /nav\b/i.test(name)) return "Navigation";
    const heading = el.matches("h1, h2, h3")
      ? el
      : el.querySelector("h1, h2, h3");
    const title = clean(heading?.textContent) || el.getAttribute("aria-label");
    if (title) return `Section "${title.slice(0, 40)}"`;
    const words = clean(name.replace(/[-_]+/g, " "));
    return words ? `${words.slice(0, 40)} block` : `${tag} block`;
  };
  // WHY script-added elements do not count: one beside <main>'s only wrapper
  // stopped the live page splitting into the blocks the built HTML has.
  // WHY hidden ones neither, shown or not: the built HTML leaves them out, and
  // both sides must decide the same way where to split.
  const written = (el) =>
    kids(el).filter(
      (c) => !c.matches("[data-pr-added], [data-pr-extra], [hidden]"),
    );
  const sectional = (el) => /^(SECTION|ARTICLE|ASIDE|FORM)$/.test(el.tagName);
  // Which lone sections were opened, which `whole` forbids. Named by tag and id:
  // a new class on a wrapper is not a different wrapper.
  const opened = [];
  const expand = (el) => {
    let box = el;
    let section = false;
    const beside = [];
    while (!section && written(box).length === 1 && !ownText(box)) {
      const inner = written(box)[0];
      beside.push(...kids(box).filter((c) => c !== inner));
      box = inner;
      // WHY a lone section is opened only when it holds nothing but sections:
      // otherwise a form or section added inside it would turn one block into
      // several, and all would read as new.
      const inside = written(box);
      section =
        sectional(box) &&
        (whole || !(inside.length > 0 && inside.every(sectional)));
      if (sectional(box) && !section) {
        opened.push(box.id ? `${box.tagName}#${box.id}` : box.tagName);
      }
    }
    // WHY kept whole with loose text: splitting would leave that text in no block.
    const split = !section && written(box).length > 1 && !ownText(box);
    return [...(split ? kids(box) : [box]), ...beside];
  };
  const elements = [];
  for (const child of ownText(doc.body) ? [] : kids(doc.body)) {
    if (child.tagName === "MAIN") elements.push(...expand(child));
    else if (child.querySelector("main")) {
      for (const inner of ownText(child) ? [] : kids(child)) {
        elements.push(...(inner.tagName === "MAIN" ? expand(inner) : [inner]));
      }
      if (ownText(child)) elements.push(child);
    } else elements.push(child);
  }
  if (ownText(doc.body)) elements.push(doc.body);
  const seen = new Map();
  const blocks = elements.map((element) => {
    const key = identity(element);
    const ordinal = seen.get(key) ?? 0;
    seen.set(key, ordinal + 1);
    return { key, ordinal, label: label(element), element };
  });
  // Not enumerable: the list still compares as a plain list.
  return Object.defineProperty(blocks, "opened", { value: opened });
}

// WHY ignored: Astro writes a build-specific id and hashed script names on each
// island and hashed names on assets, so they differ without any visible change.
const VOLATILE_ATTRIBUTES = new Set([
  "uid",
  "component-url",
  "renderer-url",
  "before-hydration-url",
]);
const HASHED_NAME = /(\/_astro\/[^"'\s,]+?)\.[A-Za-z0-9_-]{8}(\.[a-z0-9]+)/g;

const collapse = (text) => (text ?? "").replace(/\s+/g, " ").trim();
const sha = (value) => createHash("sha1").update(value).digest("hex");

function attributesOf(el) {
  return new Map(
    [...el.attributes]
      .filter((a) => !a.name.startsWith("data-astro-"))
      .filter(
        (a) =>
          !(el.tagName === "ASTRO-ISLAND" && VOLATILE_ATTRIBUTES.has(a.name)),
      )
      .map((a) => [a.name, a.value.replace(HASHED_NAME, "$1$2")]),
  );
}

const visibleChildren = (el) =>
  [...el.children].filter((c) => !c.matches(SKIP_SELECTOR));

// Stands for a child element inside an element's own text.
const SLOT = "\u0000";

/** A neighbour that touches on that side, so an edge space paints. */
const INLINE = /^(A|ABBR|B|CODE|EM|I|SMALL|SPAN|STRONG)$/;
const touches = (node, edge) =>
  (node?.nodeType === 1 && INLINE.test(node.tagName)) ||
  (node?.nodeType === 3 && edge.test(node.textContent));

// WHY not simply trimmed: the space in <a>Hello </a><a>world</a> paints, while
// the same space before a line break in the source does not.
const directText = (el) => {
  const text = [...el.childNodes]
    .map((n) => {
      if (n.nodeType === 3) return n.textContent;
      return n.nodeType === 1 && !n.matches(SKIP_SELECTOR) ? SLOT : "";
    })
    .join("");
  if (el.closest("pre, textarea")) return text;
  const collapsed = text.replace(/\s+/g, " ");
  if (el.children.length > 0) return collapsed;
  let out = collapsed.trim() || collapsed;
  if (!INLINE.test(el.tagName)) return out;
  if (collapsed.endsWith(" ") && touches(el.nextSibling, /^\S/)) {
    out = `${out} `;
  }
  if (collapsed.startsWith(" ") && touches(el.previousSibling, /\S$/)) {
    out = ` ${out}`;
  }
  return out;
};

/** An element's own text with each inline child's words back in its place. */
const quoted = (el, text) => {
  const children = visibleChildren(el);
  let next = 0;
  return text.replaceAll(SLOT, () => {
    const child = children[next++];
    return INLINE.test(child?.tagName) ? wordsOf(child) : " ";
  });
};

function signature(el, memo) {
  if (!memo.has(el)) {
    memo.set(
      el,
      sha(
        JSON.stringify([
          el.tagName,
          [...attributesOf(el)],
          directText(el),
          visibleChildren(el).map((c) => signature(c, memo)),
        ]),
      ),
    );
  }
  return memo.get(el);
}

const nameOf = (el) =>
  [el.tagName.toLowerCase(), ...[...el.classList].sort()].join(".");

/** Tags and classes of a subtree without any words or links. */
const skeleton = (el) =>
  `${nameOf(el)}(${[...new Set(visibleChildren(el).map(skeleton))].join(",")})`;

/** The words a reader would see in an element, or what stands in for them. */
function wordsOf(el) {
  const parts = [];
  const walk = (node) => {
    for (const child of node.childNodes) {
      if (child.nodeType === 3) parts.push(child.textContent);
      else if (child.nodeType === 1 && !child.matches(SKIP_SELECTOR))
        walk(child);
    }
    if (node.tagName === "IMG") {
      parts.push(node.getAttribute("alt") || "image");
    }
  };
  walk(el);
  return collapse(parts.join(" "));
}

// Shown after load or on a tap, so they are never in a picture.
const OVERLAYS = "#cookie-banner, #sticky-cta, dialog";

/** The words of each pop-up and sticky bar on a page. */
export const overlayWords = (doc) =>
  [...doc.querySelectorAll(OVERLAYS)].map(wordsOf).filter(Boolean);

/**
 * Markup that starts hidden. WHY compared apart from the blocks: scripts reveal
 * some of it on load, so only the rendered page can say whether it shows.
 */
export const hiddenParts = (doc) =>
  [...doc.querySelectorAll("[hidden]")].map((el) =>
    el.outerHTML.replace(HASHED_NAME, "$1$2"),
  );

/**
 * Differences that restyle a page without belonging to any block: attributes of
 * <html>, <body> and the wrappers that were opened, and inline scripts. One
 * entry per attribute and script, in page order.
 */
export function frameParts(doc, whole) {
  const blocks = describeBlocks(doc, SKIP_SELECTOR, whole).map(
    (b) => b.element,
  );
  const wrappers = new Set([doc.documentElement, doc.body]);
  for (const element of blocks) {
    for (let up = element.parentElement; up; up = up.parentElement) {
      wrappers.add(up);
    }
  }
  // WHY every attribute and no sorting: dir, lang or data-theme restyle a page,
  // and two wrappers swapping classes is a change. Each wrapper is listed with
  // its depth, so wrapping blocks in a plain <div> is one too.
  const depth = (el) => (el.parentElement ? depth(el.parentElement) + 1 : 0);
  const attributes = [...doc.querySelectorAll("*")]
    .filter((el) => wrappers.has(el) && !blocks.includes(el))
    .flatMap((el) => [
      JSON.stringify([el.tagName, depth(el)]),
      ...[...attributesOf(el)].map((pair) =>
        JSON.stringify([el.tagName, ...pair]),
      ),
    ]);
  const scripts = [...doc.querySelectorAll("script:not([src])")]
    .filter((s) => /^(|module|text\/javascript)$/.test(s.type))
    .map((s) => s.textContent.replace(HASHED_NAME, "$1$2"));
  // WHY these too: type="text/plain" on an external script stops it running.
  const linked = [...doc.querySelectorAll("script[src]")].map((s) =>
    JSON.stringify([...attributesOf(s)]),
  );
  return [...attributes, "scripts", ...scripts, "linked", ...linked];
}

/** Longest common subsequence as index pairs. Blocks and siblings are few. */
function commonPairs(a, b) {
  const rows = a.length + 1;
  const cols = b.length + 1;
  const table = new Uint32Array(rows * cols);
  for (let i = a.length - 1; i >= 0; i -= 1) {
    for (let j = b.length - 1; j >= 0; j -= 1) {
      table[i * cols + j] =
        a[i] === b[j]
          ? table[(i + 1) * cols + j + 1] + 1
          : Math.max(table[(i + 1) * cols + j], table[i * cols + j + 1]);
    }
  }
  const pairs = [];
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) pairs.push([i++, j++]);
    else if (table[(i + 1) * cols + j] >= table[i * cols + j + 1]) i += 1;
    else j += 1;
  }
  return pairs;
}

/**
 * Match two ordered lists: identical items first, then within each gap the
 * items with the same identity, so one inserted item never re-pairs the rest.
 */
export function alignLists(before, after, exact, identity) {
  const anchors = [
    ...commonPairs(before.map(exact), after.map(exact)),
    [before.length, after.length],
  ];
  const result = [];
  let i = 0;
  let j = 0;
  for (const [ai, bj] of anchors) {
    const gapBefore = before.slice(i, ai);
    const gapAfter = after.slice(j, bj);
    const matched = commonPairs(
      gapBefore.map(identity),
      gapAfter.map(identity),
    );
    const usedBefore = new Set(matched.map(([x]) => x));
    const usedAfter = new Set(matched.map(([, y]) => y));
    for (const [x, y] of matched) {
      result.push({ before: i + x, after: j + y, same: false });
    }
    gapBefore.forEach((_, x) => {
      if (!usedBefore.has(x)) result.push({ before: i + x, after: null });
    });
    gapAfter.forEach((_, y) => {
      if (!usedAfter.has(y)) result.push({ before: null, after: j + y });
    });
    if (ai < before.length) result.push({ before: ai, after: bj, same: true });
    i = ai + 1;
    j = bj + 1;
  }
  return result;
}

/**
 * Every difference between two matched elements. `a` and `b` are child index
 * paths from the block, used to outline the change in the live page.
 */
function diffElement(before, after, path, a, b, memo, out) {
  const [x, y] = [attributesOf(before), attributesOf(after)];
  if (before.tagName !== after.tagName) {
    out.push({
      type: "attribute",
      name: "tag",
      path,
      before: before.tagName,
      after: after.tagName,
      a,
      b,
    });
  }
  // Which answer this is on each side, so only it keeps its starting state.
  const asked = () =>
    [before, after].map((el) =>
      [...el.ownerDocument.querySelectorAll("main details")].indexOf(el),
    );
  // An svg names the file it draws in href, so that is a picture, not a link.
  const draws = /^(use|image)$/i.test(after.tagName);
  for (const name of new Set([...x.keys(), ...y.keys()])) {
    if (x.get(name) === y.get(name)) continue;
    out.push({
      type: "attribute",
      name: draws && /^(xlink:)?href$/.test(name) ? "src" : name,
      path,
      before: x.get(name) ?? "",
      after: y.get(name) ?? "",
      a,
      b,
      ...(name === "open" && { asked: asked() }),
    });
  }
  const [oldText, newText] = [directText(before), directText(after)];
  // WHY: an added or removed child moves the slots, not the element's own words.
  const slots = (text) => text.split(SLOT).length;
  const words = (text) =>
    text.split(SLOT).map(collapse).filter(Boolean).join("\n");
  const reworded =
    slots(oldText) === slots(newText)
      ? oldText !== newText
      : words(oldText) !== words(newText);
  if (reworded) {
    out.push({
      type: "text",
      path,
      before: oldText.replaceAll(SLOT, " "),
      after: newText.replaceAll(SLOT, " "),
      // WHY apart: a link or a name inside the sentence differs from page to
      // page, and one edit to the words around it became one entry per page.
      shown: { before: quoted(before, oldText), after: quoted(after, newText) },
      order: [collapse(oldText), collapse(newText)],
      a,
      b,
    });
  }
  const [left, right] = [visibleChildren(before), visibleChildren(after)];
  const start = out.length;
  // WHY matched by words: a card list can carry position numbers in its
  // attributes, and one inserted card must not re-pair every card after it.
  const pairs = alignLists(
    left,
    right,
    (el) => matchKey(el) || signature(el, memo),
    nameOf,
  );
  // WHY an anchor for the missing side: an added card has nothing to outline
  // before, so the picture there centres on the sibling it was added after.
  // The partner of the nearest matched sibling above, else the list itself.
  const anchor = (path, known, wanted, index) => {
    let best = null;
    for (const p of pairs) {
      if (p[known] === null || p[wanted] === null || p[known] >= index)
        continue;
      if (!best || p[known] > best[known]) best = p;
    }
    return best ? [...path, best[wanted]] : path;
  };
  for (const pair of pairs) {
    const aPath =
      pair.before === null
        ? anchor(a, "after", "before", pair.after)
        : [...a, pair.before];
    const bPath =
      pair.after === null
        ? anchor(b, "before", "after", pair.before)
        : [...b, pair.after];
    if (pair.before === null || pair.after === null) {
      const el = pair.before === null ? right[pair.after] : left[pair.before];
      const added = pair.before === null;
      out.push({
        type: added ? "added" : "removed",
        path: `${path}>${nameOf(el)}`,
        shape: skeleton(el),
        before: added ? "" : wordsOf(el),
        after: added ? wordsOf(el) : "",
        media: mediaOf(el),
        a: aPath,
        b: bPath,
      });
    } else if (
      signature(left[pair.before], memo) !== signature(right[pair.after], memo)
    ) {
      const el = right[pair.after];
      diffElement(
        left[pair.before],
        el,
        `${path}>${nameOf(el)}`,
        aPath,
        bPath,
        memo,
        out,
      );
    }
  }
  // WHY positions: moving a name to the middle and moving it to the end are two
  // changes that hold the same removed and added words.
  const child = (record, type) =>
    record.type === type && record.path.startsWith(`${path}>`);
  for (const gone of pairs.filter((p) => p.after === null)) {
    const came = pairs.find(
      (p) =>
        p.before === null &&
        matchKey(right[p.after]) === matchKey(left[gone.before]),
    );
    if (!came || !matchKey(left[gone.before])) continue;
    const order = [String(gone.before), String(came.after)];
    for (const record of out.slice(start)) {
      const words = wordsOf(left[gone.before]);
      if (child(record, "removed") && record.before === words)
        record.order = order;
      if (child(record, "added") && record.after === words)
        record.order = order;
    }
  }
  return out;
}

/**
 * What an element is matched on: its words and pictures. WHY the pictures too:
 * photos often share one alt text, and words alone would pair them at random.
 */
function matchKey(el) {
  const words = wordsOf(el);
  if (!words) return "";
  return `${words}\u0002${mediaOf(el)}`;
}

/** The picture addresses inside an element, so equal alt texts stay apart. */
function mediaOf(el) {
  return [el, ...el.querySelectorAll("img, source, video")]
    .flatMap((m) => [m.getAttribute("src"), m.getAttribute("srcset")])
    .filter(Boolean)
    .join(" ")
    .replace(HASHED_NAME, "$1$2");
}

/** A style attribute without the delays that stagger a list's entrance. */
const staggerless = (style) =>
  style.replace(/(animation|transition)-delay\s*:[^;]*;?/g, "").trim();

/**
 * True when neither page may open a lone section wrapper. WHY decided together:
 * a heading added beside two sections changed how one side split, and unchanged
 * sections then read as removed.
 */
export const splitsWhole = (beforeDoc, afterDoc) =>
  String(describeBlocks(beforeDoc, SKIP_SELECTOR).opened) !==
  String(describeBlocks(afterDoc, SKIP_SELECTOR).opened);

/** The changed blocks of one page. */
export function pageChanges(beforeDoc, afterDoc) {
  const memo = new WeakMap();
  const whole = splitsWhole(beforeDoc, afterDoc);
  const before = describeBlocks(beforeDoc, SKIP_SELECTOR, whole);
  const after = describeBlocks(afterDoc, SKIP_SELECTOR, whole);
  const pairs = alignLists(
    before,
    after,
    (block) =>
      `${block.key}\u0001${matchKey(block.element) || signature(block.element, memo)}`,
    (block) => block.key,
  );
  const ref = (block) =>
    block ? { key: block.key, ordinal: block.ordinal } : null;
  // WHY re-paired by words: a reordered block, or one whose class changed, is
  // one change to a reader, not a removal plus an addition.
  const removedAt = new Map();
  for (const pair of pairs) {
    if (pair.after !== null) continue;
    const words = matchKey(before[pair.before].element);
    if (words) removedAt.set(words, pair);
  }
  const dropped = new Set();
  for (const pair of pairs) {
    if (pair.before !== null) continue;
    const words = matchKey(after[pair.after].element);
    const gone = removedAt.get(words);
    if (!gone) continue;
    removedAt.delete(words);
    pair.before = gone.before;
    pair.moved = true;
    dropped.add(gone);
  }
  const found = [];
  for (const pair of pairs.filter((p) => !dropped.has(p))) {
    const x = pair.before === null ? null : before[pair.before];
    const y = pair.after === null ? null : after[pair.after];
    let changes;
    if (x && y) {
      changes = diffElement(x.element, y.element, y.key, [], [], memo, []);
      if (pair.moved && x.key === y.key && changes.length === 0) {
        changes = [
          { type: "moved", path: y.key, before: "", after: "", a: [], b: [] },
        ];
      }
    } else {
      const block = x ?? y;
      changes = [
        {
          type: y ? "added" : "removed",
          path: block.key,
          shape: skeleton(block.element),
          before: x ? wordsOf(x.element) : "",
          after: y ? wordsOf(y.element) : "",
          media: mediaOf(block.element),
          a: [],
          b: [],
        },
      ];
    }
    // WHY only delays, and only beside an addition or removal: a new card shifts
    // every later card's entrance delay. Any other style edit is reported.
    if (changes.some((c) => c.type === "added" || c.type === "removed")) {
      changes = changes.filter(
        (c) =>
          c.name !== "style" || staggerless(c.before) !== staggerless(c.after),
      );
    }
    if (changes.length === 0) continue;
    found.push({
      label: (y ?? x).label,
      blockKey: (y ?? x).key,
      before: ref(x),
      after: ref(y),
      changes,
    });
  }
  return found;
}

/**
 * WHY the page's own slug is masked: tracking attributes such as
 * data-article-slug carry it, so the same added link would otherwise look
 * different on every page and nothing would ever group.
 */
function maskSlug(value, route) {
  const slug = route.slice(route.lastIndexOf("/") + 1);
  return route && slug.length > 2 ? value.replaceAll(slug, "{page}") : value;
}

function exactKey(route, block) {
  return sha(
    JSON.stringify([
      block.blockKey,
      block.changes.map((c) => [
        c.type,
        c.name ?? "",
        c.path,
        maskSlug(c.before, route),
        maskSlug(c.after, route),
        maskSlug(c.media ?? "", route),
        maskSlug(String(c.order ?? ""), route),
      ]),
    ]),
  );
}

/** Which kinds of element changed where, ignoring the words and links. */
function shapeKey(block) {
  const shapes = block.changes.map(
    (c) => `${c.type} ${c.name ?? ""} ${c.path} ${c.shape ?? ""}`,
  );
  return sha(JSON.stringify([block.blockKey, [...new Set(shapes)].sort()]));
}

const unique = (values) => [...new Set(values.filter(Boolean))];

/** Attributes whose change is worth naming in words when no text moved. */
const ATTRIBUTE_NAMES = {
  href: "link changed",
  src: "image changed",
  srcset: "image changed",
  background: "image changed",
  poster: "image changed",
  data: "image changed",
  class: "style changed",
  tag: "style changed",
  style: "style changed",
};

// WHY a list: a changed data- attribute or link target paints nothing, and
// outlining those boxed half the page around one changed date.
const PAINTED = new Set(
  "tag class style src srcset background poster data width height placeholder value type disabled checked open hidden rows cols".split(
    " ",
  ),
);

const PICTURES = new Set("src srcset background poster data".split(" "));

const UNSEEN_NOTE = "behind the scenes change";

export const isPainted = (change) =>
  change.type !== "attribute" || PAINTED.has(change.name);

/** Where two sentences start to differ, so the shortened text shows it. */
function fromDifference(text, other) {
  let i = 0;
  while (i < text.length && text[i] === other[i]) i += 1;
  const start = i < 50 ? 0 : text.lastIndexOf(" ", i - 20) + 1;
  return start > 0 ? `... ${text.slice(start)}` : text;
}

const shorten = (text) => (text.length > 80 ? `${text.slice(0, 77)}...` : text);

export function describeWords(changes) {
  const added = [];
  const removed = [];
  const notes = [];
  const quotes = new Map();
  for (const change of changes) {
    if (change.type === "moved") {
      notes.push("order changed");
      continue;
    }
    if (change.type === "attribute") {
      // WHY no raw names for the rest: "data-ph-event changed" means nothing
      // to the person reading the description.
      notes.push(
        (Object.hasOwn(ATTRIBUTE_NAMES, change.name)
          ? ATTRIBUTE_NAMES[change.name]
          : null) ??
          (PAINTED.has(change.name) ? `${change.name} changed` : UNSEEN_NOTE),
      );
      continue;
    }
    added.push(collapse(change.after));
    removed.push(collapse(change.before));
    for (const side of ["before", "after"]) {
      if (change.shown) {
        quotes.set(collapse(change[side]), collapse(change.shown[side]));
      }
    }
  }
  const [after, before] = [unique(added), unique(removed)];
  const plus = after.filter((words) => !before.includes(words));
  const minus = before.filter((words) => !after.includes(words));
  // WHY `fold` keeps the full text: two edits that start alike must not merge.
  const media = unique(
    changes.flatMap((c) =>
      PICTURES.has(c.name) ? [c.before, c.after] : [c.media],
    ),
  );
  // WHY: the same new words painted a different way are two changes.
  const painted = unique(
    changes
      .filter(
        (c) =>
          c.type === "attribute" &&
          PAINTED.has(c.name) &&
          !PICTURES.has(c.name),
      )
      .map((c) => JSON.stringify([c.name, c.before, c.after])),
  ).sort();
  // WHY only for a pure move: "<b>A</b> Hello" and "Hello <b>B</b>" hold the
  // same words and are two changes.
  const order =
    plus.length + minus.length === 0
      ? unique(changes.map((c) => c.order && JSON.stringify(c.order))).sort()
      : [];
  const fold =
    after.length + before.length > 0
      ? JSON.stringify([after, before, media, painted, order])
      : null;
  // The same words taken out and put back elsewhere is a move.
  if (plus.length === 0 && minus.length === 0 && after.length > 0) {
    // Inline words kept in `shown` tell a moved link from a changed space.
    const squash = (text) => text.replace(/\s+/g, "");
    const reordered = changes.some(
      (c) =>
        (c.type !== "text" && c.shape) ||
        (c.shown && squash(c.shown.before) !== squash(c.shown.after)),
    );
    // WHY no name: of two swapped items the matcher cannot know which moved.
    notes.unshift(reordered ? "order changed" : "spacing changed");
  }
  const [x, y] = [plus, minus].map((list) =>
    list.map((words) => quotes.get(words) ?? words).join(", "),
  );
  // Every word sits in an inline child: only the space between them moved.
  if (
    notes.length === 0 &&
    !x &&
    !y &&
    changes.some((c) => c.type === "text")
  ) {
    notes.push("spacing changed");
  }
  const seen = unique(notes).filter((note) => note !== UNSEEN_NOTE);
  const said = seen.length > 0 || x || y ? seen : unique(notes);
  return {
    added: shorten(fromDifference(x, y)),
    removed: shorten(fromDifference(y, x)),
    note: shorten(said.join(", ")),
    fold,
  };
}

const PREFERRED_EXAMPLES = ["/tickets", "/"];

export function exampleRoute(routes) {
  return (
    PREFERRED_EXAMPLES.find((r) => routes.includes(r)) ?? [...routes].sort()[0]
  );
}

/**
 * One entry per distinct change. `pages` maps a route to its changed blocks.
 * Identical edits merge first. Then edits confined to one template (events,
 * cities, journal) with the same shape merge, because each page fills the same
 * slot with its own words; how many versions that hides is kept in `variants`.
 */
export function groupChanges(pages, templateOf) {
  const exact = new Map();
  for (const [route, blocks] of pages) {
    const taken = new Map();
    for (const found of blocks) {
      // WHY a slot: two same-shaped sections on one page are two changes.
      const shape = shapeKey(found);
      const slot = taken.get(shape) ?? 0;
      taken.set(shape, slot + 1);
      const block = { ...found, slot };
      // WHY only templates are masked: a page called /tickets would otherwise
      // group its /tickets links apart from the same link on other pages.
      const key = exactKey(templateOf(route) ? route : "", block);
      const group = exact.get(key) ?? { blocks: new Map(), repeats: [] };
      // WHY kept: of two identical sections CSS may hide the one stored first.
      if (group.blocks.has(route)) group.repeats.push({ route, block });
      else group.blocks.set(route, block);
      exact.set(key, group);
    }
  }
  const merged = new Map();
  for (const [key, group] of exact) {
    const routes = [...group.blocks.keys()];
    const folders = unique(routes.map((r) => templateOf(r) ?? "-"));
    const block = group.blocks.get(routes[0]);
    const mergeKey =
      folders.length === 1 && folders[0] !== "-"
        ? `${folders[0]}|${shapeKey(block)}|${block.slot}`
        : key;
    // WHY the next key: two pages' slots need not line up, and one page's
    // second block must never overwrite its first.
    let at = mergeKey;
    for (let n = 1; routes.some((r) => merged.get(at)?.blocks.has(r)); n += 1) {
      at = `${mergeKey}|${n}`;
    }
    const entry = merged.get(at) ?? {
      blocks: new Map(),
      repeats: [],
      variants: 0,
    };
    for (const [route, value] of group.blocks) entry.blocks.set(route, value);
    entry.repeats.push(...group.repeats);
    entry.variants += 1;
    merged.set(at, entry);
  }
  return [...merged.values()].map(({ blocks, repeats, variants }) => {
    const routes = [...blocks.keys()].sort();
    const example = exampleRoute(routes);
    const block = blocks.get(example);
    const folder = templateOf(example);
    const labels = unique([...blocks.values()].map((b) => b.label));
    return {
      kind: "markup",
      // One article's headline would mislead for a change on every article.
      label:
        labels.length > 1 && folder
          ? `Section on ${folder.slice(1, -1)} pages`
          : block.label,
      routes,
      example,
      variants,
      block,
      blocks,
      alternates: repeats,
      ...describeWords(block.changes),
    };
  });
}

/**
 * The same words added or removed in several places (a new city in the footer,
 * the cards and the list) is one thing to a reader, shown with one picture.
 */
export function foldSameWords(entries) {
  const sorted = [...entries].sort((x, y) => y.routes.length - x.routes.length);
  const byWords = new Map();
  const result = [];
  for (const entry of sorted) {
    // WHY only uniform ones: one example cannot stand for several versions.
    const words = entry.variants > 1 ? null : entry.fold;
    const first = words && byWords.get(words);
    if (first) {
      first.places.push(entry.label);
      // WHY kept: CSS may hide the first block while this one is on screen.
      const block = entry.blocks?.get(entry.example);
      first.alternates = [
        ...(first.alternates ?? []),
        ...(block ? [{ route: entry.example, block }] : []),
        ...(entry.alternates ?? []),
      ];
      first.routes = unique([...first.routes, ...entry.routes]).sort();
      continue;
    }
    const kept = { ...entry, places: [entry.label] };
    if (words) byWords.set(words, kept);
    result.push(kept);
  }
  return result;
}
