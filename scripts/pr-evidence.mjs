/**
 * PR screenshots. `shoot` compares two local builds and writes one picture per
 * distinct change. `body` writes that report into the PR description.
 */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import {
  mkdir,
  mkdtemp,
  readFile,
  readdir,
  rm,
  writeFile,
} from "node:fs/promises";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import {
  alignLists,
  describeWords,
  exampleRoute,
  foldSameWords,
  groupChanges,
  isPainted,
  overlayWords,
  hiddenParts,
  pageChanges,
  splitsWhole,
  frameParts,
} from "./pr-evidence/changes.mjs";
import {
  SRCSET_CANDIDATE,
  cssReferences,
  rewriteCss,
} from "./pr-evidence/css.mjs";
import {
  VIEWPORTS,
  assertLocalUrl,
  capture,
  compareBlocks,
  pictureRects,
  compose,
  cropRegion,
  firstCluster,
  snapCrop,
  growCrop,
  findBlock,
  MAX_HEIGHT,
  findNode,
  focusable,
  rectAt,
  STYLE_PROPERTIES,
} from "./pr-evidence/capture.mjs";
import {
  MAX_ENTRIES,
  MAX_IMAGES,
  REPORT_VERSION,
  buildEvidenceBlock,
  buildFailureBlock,
  updatePrBody,
  validateReport,
  MAX_IMAGE_BYTES,
} from "./pr-evidence/publish.mjs";

const CONCURRENCY = 6;
const ALWAYS_FIRST = ["/", "/tickets"];
// WHY more candidates than entries: some code changes turn out to look the
// same on screen, and those must not use up a slot in the report.
const MAX_CANDIDATES = 24;
// WHY capped: a change to the global stylesheet touches every page, and each
// page in the pixel pass costs four captures.
const MAX_STYLE_PAGES = 60;

/**
 * WHY compare the two builds as files before opening a browser: a shared edit
 * (copy.ts, a layout) reaches about 300 city and event pages, but a given PR
 * usually changes the rendered output of only a few. Opening every page took
 * 28 minutes and 1,280 photos for a three-page change.
 */
// WHY images and fonts too, not only /_astro/: a replaced file in public/ keeps
// its name, so the page markup is identical and only the file's bytes tell the
// change apart. The lookbehind skips absolute URLs such as https://host/a.png.
// The first form takes a whole quoted value, so "(" and "," may be in the name.
const ASSET_REFERENCE =
  /(?<=["'`]|&(?:quot|apos|#34|#39|#x27);)\/(?!\/)[^"'`\t\n\r?#<>,&]*(?:(?!,[\s/]|&(?:quot|apos|#34|#39|#x27);)[,&][^"'`\t\n\r?#<>,&]*)*\.(?:png|jpe?g|webp|avif|gif|svg|ico|woff2?|ttf|otf|eot|mp4|webm|mov|mp3|pdf|json|css|m?js)(?=["'`?#]|&(?:quot|apos|#34|#39|#x27);)|(?<=["'`(\s,=])\/(?:_astro\/[^"'`\s)?#,]+|[^"'`\s)?#,]+\.(?:png|jpe?g|webp|avif|gif|svg|ico|woff2?|ttf|otf|eot|mp4|webm|mov|mp3|pdf|json|css|m?js))/gi;
const SERVED_FILE =
  /\.(?:png|jpe?g|webp|avif|gif|svg|ico|woff2?|ttf|otf|eot|mp4|webm|mov|mp3|pdf|json|css|m?js)$/i;
const REFERENCE_ATTRIBUTES = new Set(
  "src srcset imagesrcset href xlink:href poster data background".split(" "),
);
// SVG presentation attributes hold url() as a style does.
const URL_ATTRIBUTES = new Set(
  "style fill stroke filter mask clip-path marker-start marker-mid marker-end".split(
    " ",
  ),
);
// WHY quoted values are read to their quote: a name may hold ")".
const CSS_URL =
  /(url\(\s*)(?:(")([^"\\]*(?:\\[\s\S][^"\\]*)*)"|(')([^'\\]*(?:\\[\s\S][^'\\]*)*)'|((?=[^"'\s)])[^"'\s)\\]*(?:(?:\\[0-9a-f]{1,6}(?:\r\n|\s)?|\\[\s\S])[^"'\s)\\]*)*))/gi;
// WHY noscript is lifted out before parsing: jsdom reads its content as
// elements, so a <base> inside it moved every address on the page. The other
// alternatives consume what only looks like that tag.
// Unquoted text stops at "<", so tags that never close are not rescanned.
const ATTRIBUTES = `[^<>=]*(?:(?:=\\s*"[^"]*"|=\\s*'[^']*'|=(?!\\s*["']))[^<>=]*)*`;
const MARKUP = new RegExp(
  [
    `<!--(?:-?>|[\\s\\S]*?(?:--!?>|$))`,
    `<!\\[CDATA\\[[\\s\\S]*?(?:\\]\\]>|$)`,
    `<(script|style|textarea|title|xmp|iframe|noembed|noframes)(?![\\w-])${ATTRIBUTES}>[\\s\\S]*?(?:</\\1(?![\\w-])[^<>]*>|$)`,
    `(<noscript(?![\\w-])${ATTRIBUTES}>[\\s\\S]*?(?:</noscript(?![\\w-])[^<>]*>|$))`,
    `</?[a-z]${ATTRIBUTES}>`,
  ].join("|"),
  "gi",
);
// Only for resolving addresses, never requested.
const LOCAL = "http://site.invalid";
// A stylesheet a script writes out.
const SCRIPT_IMPORT = /(@import\s*["'])((?=[^"'])[^"'\\]*(?:\\[\s\S][^"'\\]*)*)/g;
// "a\20 b.svg" in a stylesheet names the file "a b.svg".
const CSS_ESCAPE =
  /\\(?:([0-9a-f]{1,6})(?:\r\n|[ \t\r\n\f])?|\r?\n|([\s\S]))/gi;
// Where a script may name a file: import "./a.js", export * from "./b.js",
// import("./c.js") and new URL("./art.svg", import.meta.url).
const SCRIPT_KEYWORD = /\b(?:import|from|new)\b/g;
const LINE_END = /[\n\r\u2028\u2029]/g;
const SCRIPT_SPACE = /\s*/y;
// What a script resolves a file name against. "location" covers location.href.
const URL_BASES = [
  "import . meta . url",
  "document . baseURI",
  "location",
  "self . location",
  "window . location",
].map((base) => base.split(" "));
const LITERALS = {
  // WHY "plain*(?:escape plain*)*": a step per character overflowed the stack,
  // and "(?:plain+|escape)*" tried every split of an unclosed string, which
  // hung on 30 characters. Every pattern here that repeats a choice has this
  // shape.
  '"': /[^\\\n\r"]*(?:\\(?:\r\n|[^])[^\\\n\r"]*)*/y,
  "'": /[^\\\n\r']*(?:\\(?:\r\n|[^])[^\\\n\r']*)*/y,
  // May run over lines; a real "${" ends it, so no closing quote follows.
  "`": /[^\\`$]*(?:(?:\\(?:\r\n|[^])|\$(?!\{))[^\\`$]*)*/y,
};
const JS_ESCAPE =
  /\\(?:x([0-9a-fA-F]{2})|u([0-9a-fA-F]{4})|u\{0*([0-9a-fA-F]{1,6})\}|(\r\n|[^]))/g;
const JS_CONTROLS = {
  b: "\b",
  f: "\f",
  n: "\n",
  r: "\r",
  t: "\t",
  v: "\v",
  0: "\0",
};
/** "./a\x62.js" in a script names the file "./ab.js". */
const jsUnescape = (value) =>
  value.replace(JS_ESCAPE, (_, two, four, many, character) =>
    character === undefined
      ? String.fromCodePoint(
          Math.min(parseInt(two ?? four ?? many, 16), 0x10ffff),
        )
      : // A backslash before a line end joins the two lines.
        /^[\r\n\u2028\u2029]/.test(character)
        ? ""
        : (JS_CONTROLS[character] ?? character),
  );
/**
 * The quoted file names in a script, as written: `start` and `end` enclose the
 * name without its quotes.
 * WHY a scanner: a pattern for the comments between the parts either rescanned
 * thousands of unclosed ones or had to refuse valid ones. Each terminator is
 * searched for once here, however many openers share it.
 */
function scriptReferences(text) {
  const last = {};
  const next = (needle, from) => {
    const known = last[needle];
    if (known && from >= known.from && (known.at < 0 || from <= known.at))
      return known.at;
    let at;
    if (needle === "\n") {
      // A line comment ends at any of the four line ends.
      LINE_END.lastIndex = from;
      at = LINE_END.exec(text)?.index ?? -1;
    } else at = text.indexOf(needle, from);
    last[needle] = { from, at };
    return at;
  };
  const ends = new Map();
  /**
   * Past any space and comments. WHY remembered: a keyword inside a run of line
   * comments walked the whole run again from each line.
   */
  const skip = (from) => {
    let i = from;
    const passed = [];
    const done = () => {
      for (const at of passed) ends.set(at, i);
      return i;
    };
    for (;;) {
      SCRIPT_SPACE.lastIndex = i;
      SCRIPT_SPACE.exec(text);
      i = SCRIPT_SPACE.lastIndex;
      const known = ends.get(i);
      if (known !== undefined) {
        i = known;
        return done();
      }
      const block = text.startsWith("/*", i);
      if (!block && !text.startsWith("//", i)) return done();
      const needle = block ? "*/" : "\n";
      const end = next(needle, i + 2);
      if (end < 0) return done();
      passed.push(i);
      i = end + needle.length;
    }
  };
  const spells = (from, parts) => {
    let i = from;
    for (const part of parts) {
      i = skip(i);
      if (!text.startsWith(part, i)) return false;
      i += part.length;
    }
    return true;
  };
  const found = [];
  for (const match of text.matchAll(SCRIPT_KEYWORD)) {
    const url = match[0] === "new";
    let i = skip(match.index + match[0].length);
    if (url) {
      if (!text.startsWith("URL", i)) continue;
      i = skip(i + 3);
      if (text[i] !== "(") continue;
      i = skip(i + 1);
    }
    while (text[i] === "(") i = skip(i + 1);
    const quote = text[i];
    const literal = LITERALS[quote];
    if (!literal) continue;
    literal.lastIndex = i + 1;
    const value = literal.exec(text)?.[0];
    const end = i + 1 + (value?.length ?? 0);
    if (!value || text[end] !== quote) continue;
    if (url) {
      let comma = skip(end + 1);
      while (text[comma] === ")") comma = skip(comma + 1);
      if (text[comma] !== ",") continue;
      // The base may sit in brackets.
      let base = skip(comma + 1);
      while (text[base] === "(") base = skip(base + 1);
      if (!URL_BASES.some((parts) => spells(base, parts))) continue;
    } else if (!/^\.{0,2}\//.test(jsUnescape(value))) continue;
    found.push({ start: i + 1, end, value });
  }
  return found.sort((a, b) => a.start - b.start);
}
/**
 * The names to rewrite, in order and apart. WHY the shorter of two that
 * overlap: a stray quote in a comment opens a long false name that runs into
 * the real one. The other may be the real one instead, so it is still listed.
 */
function apartReferences(text) {
  const kept = [];
  for (const next of scriptReferences(text)) {
    const last = kept.at(-1);
    if (!last || next.start > last.end) kept.push(next);
    else if (next.end - next.start < last.end - last.start)
      kept[kept.length - 1] = next;
  }
  return kept;
}
/** A list of pictures with sizes, split so its candidates fall at odd places. */
const splitSrcset = (value) =>
  value.split(new RegExp(`(${SRCSET_CANDIDATE.source})`));
// Only under /_astro/ is a middle part a build hash; elsewhere it is the name.
const HASH_SEGMENT = /^(\/_astro\/.+?)\.[A-Za-z0-9_-]{8}(?=\.[a-z0-9]+$)/i;

const SPACES = "\t\n\f\r ";
/** Without the spaces a browser ignores around an address or a type.
 * WHY not a pattern: "[ ]+$" starts again at every space of a long inner run. */
const trimSpace = (value) => {
  let start = 0;
  let end = value.length;
  while (start < end && SPACES.includes(value[start])) start++;
  while (end > start && SPACES.includes(value[end - 1])) end--;
  return value.slice(start, end);
};
const cssUnescape = (value) =>
  value.replace(CSS_ESCAPE, (_, hex, character) => {
    if (!hex) return character ?? "";
    const code = Number.parseInt(hex, 16);
    return String.fromCodePoint(code <= 0x10ffff ? code : 0xfffd);
  });
const safeDecode = (value) => {
  try {
    return decodeURIComponent(value);
  } catch {
    // A stray % is part of the name.
    return value;
  }
};
/** One spelling per file: no spaces, quotes or commas left in an address. */
const canonicalPath = (pathname) =>
  pathname
    .split("/")
    .map((part) => encodeURIComponent(safeDecode(part)).replace(/'/g, "%27"))
    .join("/");
/** A file's own name: decoded, without query or build hash. */
const plainPath = (address) =>
  safeDecode(address.split(/[?#]/)[0]).replace(HASH_SEGMENT, "$1");

/**
 * WHY: a page may name a file as ./photo.svg. Unresolved, its bytes were never
 * hashed, so replacing the file looked like no change. Only attribute values and
 * url() are read, so a file name in a sentence is left alone.
 * WHY a parser: patterns over the source text kept missing what a browser reads
 * (entities, spaces, a <base> in a comment or a template), and each miss hid a
 * replaced picture. Required here, not imported at the top: the publish job
 * installs no packages.
 */
export function absoluteReferences(html, route) {
  const { JSDOM, VirtualConsole } = createRequire(import.meta.url)("jsdom");
  // WHY lifted out: jsdom parses as a browser with scripts off, which reads
  // a <base> inside <noscript>. The capture browser runs scripts and does not.
  const set = [];
  const mark = `pr-noscript-${createHash("sha1").update(html).digest("hex")}`;
  const readable = html.replace(MARKUP, (token, raw, noscript) =>
    noscript ? `<!--${mark}-${set.push(token) - 1}-->` : token,
  );
  const dom = new JSDOM(readable, {
    // Silent: it logs a line per page for an @import it cannot resolve.
    virtualConsole: new VirtualConsole(),
  });
  const { document } = dom.window;
  const page = new URL(route, LOCAL);
  // WHY <base>: it moves where every relative address on the page points. The
  // first one with an address counts, even an empty one.
  const base =
    [...document.querySelectorAll("base[href]")]
      .find((element) => element.namespaceURI === document.body.namespaceURI)
      ?.getAttribute("href") ?? "";
  const root = URL.canParse(base, page) ? new URL(base, page) : page;
  /** The file of this build an address names, or null. */
  const local = (ref) => {
    const value = trimSpace(ref);
    // WHY: "\\[x.png" is no address at all.
    if (!value || /^[#?]/.test(value) || !URL.canParse(value, root))
      return null;
    const url = new URL(value, root);
    // Another host, such as "\\host\a.png", is not a file of this build.
    if (url.host !== page.host || !SERVED_FILE.test(safeDecode(url.pathname)))
      return null;
    return canonicalPath(url.pathname) + url.search + url.hash;
  };
  const resolve = (ref) => local(ref) ?? ref;
  // Left as written unless it names a file of this build. An escaped name
  // that already decodes to the full address is still rewritten.
  const fromCss = (written) => local(cssUnescape(written)) ?? written;
  // The decoded name may hold the quote it is written back inside.
  const inside = (quote, written) => {
    const found = fromCss(written);
    return found === written
      ? written
      : found.replaceAll("\\", "\\\\").replaceAll(quote, `\\${quote}`);
  };
  const styled = (css) =>
    rewriteCss(css, ({ value, quote }) => {
      if (quote) return inside(quote, value);
      const found = fromCss(value);
      // A bracket an escape protected needs quotes once the escape is gone.
      return found !== value && /[()]/.test(found) ? `"${found}"` : found;
    });
  const srcset = (value) =>
    splitSrcset(value)
      .map((part, i) =>
        i % 2 ? part.replace(/^[^\t\n\f\r ]+/, (ref) => resolve(ref)) : part,
      )
      .join("");
  const code = (element) => {
    if (element.localName === "style") {
      element.textContent = styled(element.textContent);
    }
    if (element.localName !== "script") return;
    // JSON and other data only look like code.
    const type = trimSpace(element.getAttribute("type") ?? "");
    if (type && !/^module$|(?:java|ecma|j|live)script/i.test(type)) return;
    const text = element.textContent;
    let out = "";
    let done = 0;
    const kept = apartReferences(text);
    for (const { start, end, value } of kept) {
      const found = local(jsUnescape(value));
      if (found === null) continue;
      out += text.slice(done, start) + found;
      done = end;
    }
    // WHY listed after the code: a name that was not rewritten in place would
    // stay relative, and its file would never be hashed.
    const starts = new Set(kept.map(({ start }) => start));
    const others = scriptReferences(text)
      .filter(({ start }) => !starts.has(start))
      .map(({ value }) => local(jsUnescape(value)))
      .filter((found) => found !== null)
      .map((found) => `\n//from ${JSON.stringify(found)}`);
    element.textContent = out + text.slice(done) + others.join("");
  };
  const visit = (parent) => {
    for (const element of parent.querySelectorAll("*")) {
      if (element.localName === "base") continue;
      for (const attribute of element.attributes) {
        const { name, value } = attribute;
        // WHY any bracket in an svg: "u\72l(" is url( too.
        const styles =
          URL_ATTRIBUTES.has(name) ||
          (element.namespaceURI.endsWith("/svg") &&
            !REFERENCE_ATTRIBUTES.has(name) &&
            value.includes("("));
        if (styles) attribute.value = styled(value);
        else if (REFERENCE_ATTRIBUTES.has(name)) {
          attribute.value = /srcset$/.test(name)
            ? srcset(value)
            : resolve(value);
        }
      }
      code(element);
      // A template's content is a document of its own.
      if (element.localName === "template") visit(element.content);
    }
  };
  visit(document);
  return dom
    .serialize()
    .replace(
      new RegExp(`<!--${mark}-(\\d+)-->`, "g"),
      (comment, i) => set[i] ?? comment,
    );
}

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
export function normalizeWhitespace(rawHtml) {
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

/** Where a reference found inside a stylesheet or script points, as a path under the build folder. */
function resolveReference(from, reference) {
  if (/^(?:[a-z][a-z0-9+.-]*:|\/\/|data:|#)/i.test(reference)) return null;
  const clean = reference.split(/[?#]/)[0];
  const base = new URL(from, LOCAL);
  if (!URL.canParse(clean, base)) return null;
  return canonicalPath(new URL(clean, base).pathname);
}

/** One family name: decoded, without quotes or case. */
const familyName = (written) => {
  const name = written.trim();
  const quoted = /^["']/.test(name);
  return cssUnescape(
    quoted ? name.slice(1, -1) : name.replace(/\s+/g, " "),
  ).toLowerCase();
};

// Quoted text may hold ";" or "}".
const FONT_FACE =
  /@font-face\s*\{([^}"']*(?:(?:"[^"\\]*(?:\\[\s\S][^"\\]*)*"|'[^'\\]*(?:\\[\s\S][^'\\]*)*')[^}"']*)*)\}/gi;
const FACE_FAMILY =
  /font-family\s*:\s*((?=[^;])[^;"']*(?:(?:"[^"\\]*(?:\\[\s\S][^"\\]*)*"|'[^'\\]*(?:\\[\s\S][^'\\]*)*')[^;"']*)*)/i;

/** The names in a font-family list. A quoted name may hold commas. */
const familyList = (list) =>
  (list.match(/"[^"\\]*(?:\\.[^"\\]*)*"|'[^'\\]*(?:\\.[^'\\]*)*'|[^,"']+/g) ?? [])
    .map(familyName)
    .filter(Boolean);

/**
 * WHY: a measured style names a font by family only, so a replaced font file
 * matched no element. Each family is recorded with the bytes of its files.
 */
function fontFamilies(css, from, files) {
  for (const [, face] of css.matchAll(FONT_FACE)) {
    const family = face.match(FACE_FAMILY)?.[1];
    if (!family) continue;
    const key = `font:${familyName(family)}`;
    let local = false;
    // WHY the whole face: which source comes first, and which weight or range
    // it serves, decide what is drawn as much as the files' bytes do.
    const record = rewriteCss(face, ({ value }) => {
      const target = resolveReference(from, cssUnescape(value));
      const hash = target && files.get(plainPath(target));
      if (!hash) return value;
      local = true;
      return hash;
    });
    if (!local) continue;
    const digest = createHash("sha1")
      .update(record.replace(/\s+/g, " ").replace(/ ?([;:,]) ?/g, "$1"))
      .digest("hex");
    // WHY in cascade order: of two faces that both fit, the later one wins.
    const faces = (files.get(key)?.split(",") ?? []).filter(
      (f) => f !== digest,
    );
    files.set(key, [...faces, digest].join(","));
  }
}

/**
 * What an SVG file itself loads; a link inside it loads nothing.
 * WHY a parser: patterns missed entities ("photo&#46;svg") and the HTML inside
 * <foreignObject>.
 */
const parsedSvg = new Map();
const XML_ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
function svgReferences(text) {
  const key = createHash("sha1").update(text).digest("hex");
  if (!parsedSvg.has(key)) parsedSvg.set(key, parseSvg(text));
  return parsedSvg.get(key);
}
function parseSvg(text) {
  const { JSDOM } = createRequire(import.meta.url)("jsdom");
  let document;
  try {
    document = new JSDOM(text, { contentType: "image/svg+xml" }).window
      .document;
  } catch {
    // Not well formed: the browser draws an error in its place.
    return [];
  }
  const found = [];
  const styles = (css) => {
    for (const { value } of cssReferences(css)) found.push(cssUnescape(value));
  };
  for (const node of document.childNodes) {
    if (node.nodeName !== "xml-stylesheet") continue;
    const href = node.data.match(/\bhref\s*=\s*(["'])(.*?)\1/)?.[2];
    if (href) {
      // The instruction's text is not parsed, so read its references here.
      found.push(
        href.replace(
          /&(?:#x([0-9a-fA-F]+)|#([0-9]+)|(amp|lt|gt|quot|apos));/g,
          (_, hex, decimal, name) =>
            name
              ? XML_ENTITIES[name]
              : String.fromCodePoint(
                  Math.min(parseInt(hex ?? decimal, hex ? 16 : 10), 0x10ffff),
                ),
        ),
      );
    }
  }
  for (const element of document.querySelectorAll("*")) {
    if (element.localName === "style") styles(element.textContent);
    for (const { localName, value } of element.attributes) {
      if (localName === "style") styles(`a{${value}}`);
      // WHY any bracket: "u\72l(" is url( too.
      else if (URL_ATTRIBUTES.has(localName) || value.includes("("))
        styles(`a{b:${value}}`);
      if (localName === "srcset") {
        found.push(
          ...splitSrcset(value)
            .filter((_, i) => i % 2)
            .map((part) => part.split(/[\t\n\f\r ]/)[0]),
        );
      } else if (
        ["src", "data", "poster"].includes(localName) ||
        (localName === "href" && element.localName !== "a")
      ) {
        found.push(value);
      }
    }
  }
  return found.filter((ref) => ref && !ref.startsWith("#"));
}

// WHY follow references inside stylesheets and scripts: a font or
// image replaced in place under public/ changes neither the page markup nor
// the stylesheet or script that points at it. A file that cannot be read is
// recorded as missing, so a file present on one side only counts as a change.
async function readAssetDeep(dir, ref, files, seen = new Set()) {
  if (seen.has(ref)) return Buffer.alloc(0);
  seen.add(ref);
  let content;
  try {
    // The address is percent-encoded, the file name on disk is not.
    const file = safeDecode(ref);
    content = await readFile(path.join(dir, path.posix.normalize(file)));
  } catch {
    content = Buffer.from(`missing:${ref}`);
  }
  // WHY each file by its own name: a page names /main.css, while the element
  // that redraws draws the /art.svg inside it.
  files.set(plainPath(ref), createHash("sha1").update(content).digest("hex"));
  if (!/\.(?:css|m?js|svg)$/i.test(ref)) return content;
  const text = content.toString("utf8");
  const found = new Set();
  if (/\.css$/i.test(ref)) {
    // WHY in source order: of two imported font faces the later one wins.
    for (const { value } of cssReferences(text)) found.add(cssUnescape(value));
  } else if (/\.svg$/i.test(ref)) {
    for (const value of svgReferences(text)) found.add(value);
  } else {
    // WHY lower case only: new URL(a, b) in a script is not a url().
    for (const m of text.matchAll(new RegExp(CSS_URL.source, "g"))) {
      found.add(cssUnescape(m[3] ?? m[5] ?? m[6]));
    }
    for (const m of text.matchAll(SCRIPT_IMPORT)) {
      found.add(cssUnescape(m[2]));
    }
  }
  for (const m of text.matchAll(ASSET_REFERENCE)) found.add(m[0]);
  for (const { value } of scriptReferences(text)) found.add(jsUnescape(value));
  const parts = [content];
  for (const reference of found) {
    const target = resolveReference(ref, reference);
    if (target) {
      parts.push(await readAssetDeep(dir, target, files, seen));
    }
  }
  if (/\.css$/i.test(ref)) fontFamilies(text, ref, files);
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
const SPACING_CAUSE = "source spacing";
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
    const files = new Map();
    const resolved = absoluteReferences(html, route);
    for (const ref of resolved.match(ASSET_REFERENCE) ?? []) {
      assets.set(ref, await readAssetDeep(dir, ref, files));
    }
    // A page may declare its fonts in its own <style>.
    fontFamilies(resolved, "/", files);
    const fingerprint = pageFingerprint(
      resolved,
      (ref) => assets.get(ref) ?? null,
    );
    return { html, fingerprint: { ...fingerprint, files } };
  }
  return null;
}

/**
 * What in a page's own HTML can restyle it: <style> blocks, style attributes,
 * stylesheet links (media, disabled) and the viewport. None of these is a change
 * to an asset file, and file hashes are dropped so a rebuild alone is not one.
 */
const PAGE_STYLING =
  /<style\b[\s\S]*?<\/style>|\sstyle\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'=<>`]+)|<link\b[^>]*\brel\s*=\s*["']?stylesheet[^>]*>|<meta\b[^>]*\bname\s*=\s*["']?viewport[^>]*>/gi;

const pageStyling = (html) =>
  (html.match(PAGE_STYLING) ?? []).map((part) =>
    part.replace(ASSET_REFERENCE, (ref) => ref.replace(HASHED_ASSET, "$1.$2")),
  );

/**
 * What was taken out of and put into an ordered list. WHY order counts: moving
 * a later CSS rule above an earlier one restyles the page.
 */
export function editedParts(a, b) {
  const matches = alignLists(
    a,
    b,
    (x) => x,
    (x) => x,
  );
  const out = matches.filter((m) => m.after === null).map((m) => m.before);
  const into = matches.filter((m) => m.before === null).map((m) => m.after);
  const [gone, came] = [out.map((i) => a[i]), into.map((i) => b[i])];
  // WHY neighbours only for a move: moving an item down and moving it back take
  // out and put in the same text. For any other edit the neighbours would split
  // one shared change into one per page.
  const around = (list, i) => [list[i - 1] ?? "", list[i + 1] ?? ""];
  const moves = [
    ...out.filter((i) => came.includes(a[i])).map((i) => around(a, i)),
    ...into.filter((i) => gone.includes(b[i])).map((i) => around(b, i)),
  ];
  return [...gone, "|", ...came, ...(moves.length ? ["|", ...moves] : [])];
}

/**
 * WHY a suffix: "page styling" on two unrelated pages is two changes. They share
 * a cause only when the edit itself matches, or the pages are one template.
 */
const localCause = (name, template, delta) =>
  `${name}:${template ?? createHash("sha1").update(JSON.stringify(delta)).digest("hex")}`;

/**
 * The source outside <head>, spaces as written. WHY not evened out: under
 * white-space: pre every one paints.
 */
export const sourceSpacing = (html) =>
  html
    .replace(/<head\b[\s\S]*?<\/head>/i, "")
    .replace(ASSET_REFERENCE, (ref) => ref.replace(HASHED_ASSET, "$1.$2"));

const VOID_TAGS =
  /^(area|base|br|col|embed|hr|img|input|link|meta|source|track|wbr)$/i;
const SPACED_TAG =
  /<(\/?)([a-z][a-z0-9-]*)\b([^'">]*(?:(?:"[^"]*"|'[^']*')[^'">]*)*)>(\s*)(?=<(\/?[a-z][a-z0-9-]*)|([^<]*))/gi;

/**
 * Each pair of touching tags, the gap the source has between them and the
 * elements it sits in, plus each run of spaces inside text. WHY the elements:
 * the same pair closed in the footer and in a list is two different edits.
 */
function tagGaps(html) {
  const open = [];
  const gaps = [];
  for (const m of sourceSpacing(html).matchAll(SPACED_TAG)) {
    const [, closing, name, attributes, gap, next, text] = m;
    if (closing) {
      const at = open.findLastIndex((entry) => entry.split(".")[0] === name);
      if (at >= 0) open.length = at;
    } else if (!VOID_TAGS.test(name) && !attributes.endsWith("/")) {
      const classes = attributes.match(/\sclass="([^"]*)"/)?.[1] ?? "";
      const first = classes.split(/\s+/).find((c) => !c.startsWith("astro-"));
      open.push(first ? `${name}.${first}` : name);
    }
    const where = open.join(">");
    if (next)
      gaps.push(`${where}:${closing}${name}${JSON.stringify(gap)}${next}`);
    if (next) continue;
    // WHY the edges too: under white-space: pre one space there paints.
    const spaces = [
      `${gap}${text ?? ""}`.match(/\s{2,}|[\n\t]/g),
      gap.length > 0,
      /\s$/.test(text ?? ""),
    ];
    if (spaces.some(Boolean)) {
      gaps.push(`${where}:${JSON.stringify(spaces)}`);
    }
  }
  return gaps;
}

/**
 * The gaps that were added or closed. WHY no words or links: those around one
 * shared edit differ on every page.
 */
export const spacingEdit = (a, b) => editedParts(tagGaps(a), tagGaps(b));

/** WHY not a plain pattern: a script or text box may hold the word as text. */
// WHY an empty template and not nothing: deleting could join the text around it
// into a new tag, and a template is never a block.
export const withoutNoscript = (html) =>
  html.replace(
    /(<!--[\s\S]*?-->|<(script|style|textarea|title)\b[\s\S]*?<\/\2\s*>)|<noscript\b[\s\S]*?<\/noscript\s*>/gi,
    (_, kept) => kept ?? "<template></template>",
  );

/**
 * Which pages need the pixel pass because a stylesheet, script, font or image
 * they use changed: every one-off page, then 3 examples per template and shape.
 * WHY this order: the list is capped, and each one-off page is the only page of
 * its kind while a template has many.
 */
export function selectStylePages(styleChanged, templateOf) {
  const single = [];
  const groups = new Map();
  for (const [route, { shape, causes }] of styleChanged) {
    const folder = templateOf(route);
    if (!folder) {
      single.push(route);
      continue;
    }
    // WHY the causes too: four pages that each swapped their own image are four
    // different changes, not samples of one.
    const key = `${folder}|${shape}|${[...causes].sort().join()}`;
    groups.set(key, [...(groups.get(key) ?? []), route]);
  }
  const first = (route) => (ALWAYS_FIRST.includes(route) ? 0 : 1);
  single.sort((a, b) => first(a) - first(b) || a.localeCompare(b));
  const picked = [
    ...single,
    ...takeTurns([...groups.values()].map((r) => sampleRoutes(r))),
  ];
  // A source spacing edit rarely paints, so it never takes another page's place.
  const faint = (route) =>
    styleChanged
      .get(route)
      .causes.every((c) => c.startsWith(`${SPACING_CAUSE}:`));
  return [...picked.filter((r) => !faint(r)), ...picked.filter(faint)];
}

/**
 * One entry per block and cause. Sightings share an entry when they are the same
 * block and have a changed file in common, so two different replaced images in
 * blocks of the same name stay two entries.
 */
export function groupStyleSightings(sightings) {
  const groups = [];
  for (const sighting of sightings) {
    const matches = groups.filter(
      (g) =>
        g.key === sighting.key && sighting.causes.some((c) => g.causes.has(c)),
    );
    const [group = { key: sighting.key, causes: new Set(), items: [] }] =
      matches;
    if (matches.length === 0) groups.push(group);
    for (const other of matches.slice(1)) {
      other.causes.forEach((c) => group.causes.add(c));
      group.items.push(...other.items);
      groups.splice(groups.indexOf(other), 1);
    }
    sighting.causes.forEach((c) => group.causes.add(c));
    group.items.push(sighting);
  }
  return groups.map((g) => g.items);
}

/** Read both builds and sort every page into new, removed or changed. */
export async function compareBuilds(beforeDir, afterDir) {
  const { JSDOM } = await import("jsdom");
  const parse = (html) => new JSDOM(html).window.document;
  const candidates = [
    ...new Set([
      ...(await listRoutes(beforeDir)),
      ...(await listRoutes(afterDir)),
    ]),
  ]
    .filter((route) => !NOT_PHOTOGRAPHED.test(route))
    .sort();
  const templateOf = templateFinder(candidates);
  const pages = new Map();
  const styleChanged = new Map();
  const wholeRoutes = new Set();
  const added = [];
  const removed = [];
  const overlays = new Set();
  let hidden = 0;
  for (const route of candidates) {
    const before = await fingerprintRoute(beforeDir, route);
    const after = await fingerprintRoute(afterDir, route);
    const kind = classifyPageChange(before?.fingerprint, after?.fingerprint);
    if (kind === "new") added.push(route);
    if (kind === "removed") removed.push(route);
    // WHY spacing is looked at on screen: CSS can make any element inline, so
    // a gap beside a block tag name may still paint.
    const spaced =
      kind === "same" &&
      before &&
      sourceSpacing(before.html) !== sourceSpacing(after.html);
    if (kind !== "html" && kind !== "assets" && !spaced) continue;
    const causes = changedAssetNames(before.fingerprint, after.fingerprint);
    const template = templateOf(route);
    const local = (name, delta) =>
      causes.push(localCause(name, template, delta));
    if (spaced) {
      local(SPACING_CAUSE, spacingEdit(before.html, after.html));
    }
    const [was, is] = [before, after].map((side) => pageStyling(side.html));
    if (was.join("") !== is.join("")) {
      local("page styling", editedParts(was, is));
    }
    let blocks = [];
    if (kind === "html") {
      // WHY noscript is dropped: parsed without scripts, the tracking pixel in
      // <head> moves into <body> and becomes a block no browser shows.
      const [x, y] = [before, after].map((side) =>
        parse(withoutNoscript(normalizeWhitespace(side.html))),
      );
      blocks = pageChanges(x, y);
      if (splitsWhole(x, y)) wholeRoutes.add(route);
      // WHY only the difference is hashed: every page has its own scripts and
      // hidden text, and one shared edit became one change per page.
      for (const [name, read] of [
        ["hidden content", hiddenParts],
        [
          "page wrapper or script",
          (doc) => frameParts(doc, wholeRoutes.has(route)),
        ],
      ]) {
        const [was, is] = [read(x), read(y)];
        if (was.join("\u0000") !== is.join("\u0000")) {
          local(name, editedParts(was, is));
        }
      }
      const [old, now] = [overlayWords(x), overlayWords(y)];
      for (const words of [
        ...now.filter((w) => !old.includes(w)),
        ...old.filter((w) => !now.includes(w)),
      ]) {
        overlays.add(words.slice(0, 80));
      }
    }
    // WHY anything but words: an attribute, or an added or moved element, can
    // restyle OTHER blocks through selectors, which only the rendered page shows.
    const reshaped = blocks.flatMap((b) =>
      b.changes
        // Words added to or taken from an empty element can match :empty.
        .filter(
          (c) => c.type !== "text" || !c.before.trim() !== !c.after.trim(),
        )
        .map((c) => [b.blockKey, c.type, c.name, c.path, c.before, c.after]),
    );
    if (reshaped.length > 0) local("markup", reshaped);
    // WHY here too: a gap may close in one block while another is reworded, and
    // with no other cause the page would never be looked at.
    if (kind === "html" && causes.length === 0) {
      const respaced = spacingEdit(before.html, after.html);
      // Longer than the separator alone.
      if (respaced.length > 1) local(SPACING_CAUSE, respaced);
    }
    if (causes.length > 0) {
      const swapped = changedAssetNames(
        { assets: before.fingerprint.files },
        { assets: after.fingerprint.files },
      );
      styleChanged.set(route, {
        causes,
        swapped,
        shape: after.fingerprint.shape,
      });
    }
    if (blocks.length > 0) pages.set(route, blocks);
    else if (kind === "html" && causes.length === 0) hidden += 1;
  }
  return {
    checked: candidates.length,
    templateOf,
    pages,
    styleChanged,
    wholeRoutes,
    added,
    removed,
    hidden,
    overlays: [...overlays].slice(0, 20),
  };
}

/** One entry per template for new and removed pages. */
export function pageEntries(routes, kind, templateOf) {
  const groups = new Map();
  for (const route of routes) {
    const key = templateOf(route) ?? route;
    groups.set(key, [...(groups.get(key) ?? []), route]);
  }
  return [...groups.values()].map((members) => ({
    kind,
    places: [members.length === 1 ? "Page" : "Pages"],
    routes: [...members].sort(),
    example: exampleRoute(members),
    variants: 1,
    ...describeWords([]),
  }));
}

/** Run `work` over `items` a few at a time and stop at the first failure. */
async function pool(items, work) {
  let next = 0;
  let failure = null;
  const worker = async () => {
    while (failure === null && next < items.length) {
      const item = items[next++];
      try {
        await work(item);
      } catch (error) {
        failure ??= error;
      }
    }
  };
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));
  if (failure !== null) throw failure;
}

/** First of each list, then second of each, and so on. */
export function takeTurns(lists) {
  const longest = Math.max(0, ...lists.map((list) => list.length));
  return Array.from({ length: longest }, (_, i) =>
    lists.flatMap((list) => (i < list.length ? [list[i]] : [])),
  ).flat();
}

/**
 * Where to look for one entry's picture: three of its own pages, then the blocks
 * folded into it for saying the same words. WHY pages are capped and blocks are
 * not: each new page is a load, while another block on a loaded page costs
 * nothing, and the first four of five identical sections may all be hidden.
 */
export function candidateSightings({ example, blocks, alternates = [] }) {
  const own = [...new Set([example, ...blocks.keys()])]
    .slice(0, 3)
    .map((route) => ({ route, block: blocks.get(route) }));
  const pages = new Set(own.map((o) => o.route));
  const others = alternates.filter(({ route }) => {
    if (!pages.has(route) && pages.size >= 6) return false;
    pages.add(route);
    return true;
  });
  return [...own, ...others];
}

/** True when a block sits elsewhere sideways, or further from the one above. */
function displaced(beforeBlocks, old, afterBlocks, now) {
  const gap = (blocks, block) => {
    const above = blocks[blocks.indexOf(block) - 1];
    return block.rect.y - (above ? above.rect.y + above.rect.height : 0);
  };
  return (
    Math.abs(old.rect.x - now.rect.x) > 2 ||
    Math.abs(gap(beforeBlocks, old) - gap(afterBlocks, now)) > 2
  );
}

const visible = (block) => block && block.rect.height > 0;

/** WHY: an element revealed by the change has no size, and no place, before. */
export const paintedRects = (parts) =>
  parts.map((p) => p.rect).filter((r) => r.width > 0 && r.height > 0);

const sameSize = (a, b) =>
  Math.abs(a.width - b.width) <= 1 && Math.abs(a.height - b.height) <= 1;

/** At the same spot inside its parent: CSS can move a child and nothing else. */
const samePlace = (a, outerA, b, outerB) =>
  ["x", "y"].every(
    (axis) =>
      Math.abs(
        a.rect[axis] - outerA.rect[axis] - (b.rect[axis] - outerB.rect[axis]),
      ) <= 1,
  );

/** Same elements, words, pictures, styles and sizes, wherever they now sit. */
export const sameTree = (a, b) =>
  a.tag === b.tag &&
  a.style === b.style &&
  said(a) === said(b) &&
  sameSize(a.rect, b.rect) &&
  a.children.length === b.children.length &&
  a.children.every(
    (child, i) =>
      samePlace(child, a, b.children[i], b) && sameTree(child, b.children[i]),
  );

// A script or a film paints these; no file or style comparison sees inside.
const drawn = (node) => /^video$/i.test(node.tag) || node.children.some(drawn);
const wordless = (node) => !node.text && node.children.every(wordless);
const overlaps = (a, b) =>
  a.x < b.x + b.width &&
  b.x < a.x + a.width &&
  a.y < b.y + b.height &&
  b.y < a.y + a.height;

/**
 * True for a block without words that grew exactly as much as a block with
 * words lying over it. WHY: a background picture stretched behind a section
 * grew when the words rewrapped, and one wording edit was reported twice.
 */
export function followsItsContent(pair, matched) {
  const growth = ({ old, block }) => block.rect.height - old.rect.height;
  const own = growth(pair);
  return (
    Math.abs(own) >= 1 &&
    wordless(pair.block) &&
    !drawn(pair.block) &&
    Math.abs(pair.old.rect.x - pair.block.rect.x) <= 2 &&
    Math.abs(pair.old.rect.width - pair.block.rect.width) <= 1 &&
    matched.some(
      (other) =>
        other.known &&
        Math.abs(growth(other)) >= 1 &&
        Math.sign(growth(other)) === Math.sign(own) &&
        !wordless(other.block) &&
        overlaps(other.block.rect, pair.block.rect) &&
        // WHY: a decoration that moved down and grew is its own change.
        Math.abs(
          pair.old.rect.y -
            other.old.rect.y -
            (pair.block.rect.y - other.block.rect.y),
        ) <= 2 &&
        Math.abs(growth(other) - own) <= 2,
    )
  );
}

/**
 * The first element inside a block that is styled differently, on both sides, or
 * null. WHY a listed element is skipped with everything inside it: its picture
 * already shows what its own edit restyled, including inherited colours. WHY computed styles and not pixels: the page
 * background shows through sections, so content that only moved differs in
 * pixels everywhere.
 */
export function restyledParts(
  old,
  now,
  listed = new Set(),
  worded = new Set(),
  swapped = [],
) {
  if (listed.has(now)) return [];
  // Not looked inside: children inherit, and would repeat their parent.
  if (old.style !== now.style && now.rect.height > 0) {
    return [{ before: old, after: now }];
  }
  // WHY by file name: a picture replaced in place keeps its address.
  if (
    now.rect.height > 0 &&
    holds(now, swapped) &&
    !now.children.some((child) => holds(child, swapped))
  ) {
    return [{ before: old, after: now, redrawn: true }];
  }
  // WHY words and pictures too: CSS can show a [hidden] element, which the
  // markup comparison does not read.
  const reported = worded.has(now);
  const leaf = old.children.length === 0 && now.children.length === 0;
  if (!reported && leaf && now.rect.height > 0 && said(old) !== said(now)) {
    return [{ before: old, after: now }];
  }
  // WHY: a property such as left moves a child and changes no listed style.
  // Where every child kept its size and words, only styling can have moved one.
  // WHY not beside an edit: longer words push the inline element after them.
  const shuffled =
    ![now, ...now.children].some((node) => worded.has(node)) &&
    sameSize(old.rect, now.rect) &&
    old.children.length === now.children.length &&
    old.children.every(
      (child, i) =>
        said(child) === said(now.children[i]) &&
        sameSize(child.rect, now.children[i].rect),
    ) &&
    old.children.some(
      (child, i) => !samePlace(child, old, now.children[i], now),
    );
  if (shuffled && now.rect.height > 0) return [{ before: old, after: now }];
  const matches = alignLists(
    old.children,
    now.children,
    (node) => `${node.tag}\u0001${node.text}\u0001${node.media ?? ""}`,
    (node) => node.tag,
  ).filter((match) => match.before !== null && match.after !== null);
  // WHY the written offsets and not the place: a box out of the flow also moves
  // when the words around it rewrap, and a restyle can move it while its parent
  // resizes. Only an edited offset or margin tells the two apart.
  const moved = matches.some((match) => {
    const next = now.children[match.after];
    return (
      !listed.has(next) &&
      next.insets !== undefined &&
      old.children[match.before].insets !== next.insets
    );
  });
  if (moved && now.rect.height > 0) {
    return [{ before: old, after: now, redrawn: true }];
  }
  return matches.flatMap((match) =>
    restyledParts(
      old.children[match.before],
      now.children[match.after],
      listed,
      reported ? new Set([...worded, now.children[match.after]]) : worded,
      swapped,
    ),
  );
}

/**
 * WHY: an empty spacer that grew shows two blank pictures. With no part to
 * outline, the caption says where the block is and what size changed.
 */
export function sizeNote({ old, block, parts }) {
  if (!old || !block || parts.length > 0) return "";
  const [was, is] = [old, block].map((b) => Math.round(b.rect.height));
  if (Math.abs(was - is) <= 1) return "";
  const down = Math.round(block.rect.y);
  const where = down > 0 ? `${down}px down the page` : "at the top of the page";
  return `height was ${was}px, now ${is}px, ${where}`;
}

/** The size note of each screen size, named because they can differ. */
export function sizeNotes(items) {
  return items
    .map((item) => [item.viewport, sizeNote(item)])
    .filter(([, note]) => note)
    .map(([viewport, note]) => `on ${viewport} ${note}`)
    .join("; ");
}

/** The topmost of those, or null. */
export const restyledPart = (old, now, listed, worded, swapped) =>
  restyledParts(old, now, listed, worded, swapped)[0] ?? null;

/** The files an element draws, by their own names. */
const drawnBy = (node) =>
  [
    ...(node.media ?? "").split(/\s+/),
    ...[...node.style.matchAll(/url\((?:"([^"]*)"|([^)]*))\)/g)].map(
      (m) => m[1] ?? m[2],
    ),
  ]
    .filter(Boolean)
    .map(plainPath);

/** True when an element draws one of these files or writes in one of its fonts. */
const holds = (node, files) => {
  if (files.length === 0) return false;
  const drawn = drawnBy(node);
  // Any family of the list: a browser falls back past one it cannot load.
  const list = node.style.split("\n")[FONT_FAMILY] ?? "";
  const fonts = familyList(list).map((name) => `font:${name}`);
  return files.some((file) =>
    file.startsWith("font:")
      ? Boolean(node.text) && fonts.includes(file)
      : drawn.includes(file),
  );
};

const said = (node) =>
  `${node.text}\u0001${node.media ?? ""}\u0001${node.state ?? ""}`;

/** The elements of a block whose own edit is already listed. */
function listedNodes(block, known, include) {
  return new Set(
    (known?.changes ?? [])
      .filter(include)
      .map((c) => findNode(block, c.b))
      .filter(Boolean),
  );
}

/** Each style value that differs: its position, the old and the new. */
function changedStyles({ before, after }) {
  const [was, is] = [before, after].map((side) => side.style.split("\n"));
  // WHY the longer list: only one side may have a ::before or ::after.
  return Array.from({ length: Math.max(was.length, is.length) }, (_, i) => [
    i,
    was[i],
    is[i],
  ]).filter(([, a, b]) => a !== b);
}

const FONT_FAMILY = STYLE_PROPERTIES.indexOf("font-family");
const BORDER = /^border-(?:top|right|bottom|left)$/;
const RESIZES = /^(?:border-(?:top|right|bottom|left)|padding|min-height)$/;
// These repaint a box without moving or resizing anything.
const PAINT_ONLY =
  /^(?:color|background-color|background-image|box-shadow|text-shadow|opacity|outline-.*|filter|transform|clip-path)$/;
// WHY colour is stripped: a border's colour follows the text colour by default,
// so a text colour change read as a border change, even where no border exists.
const shape = (value = "") =>
  value.replace(/ (?:rgba?|hsla?|oklab|oklch|lab|lch|color)\([^)]*\)/g, "");
/** True when one of the changed values is of this kind, colour aside. */
const restyles = (part, kind) =>
  changedStyles(part).some(
    ([i, was, is]) =>
      kind.test(STYLE_PROPERTIES[i] ?? "") && shape(was) !== shape(is),
  );
/** True when a change could move or resize something. A pseudo element can. */
const reshapes = (part) =>
  changedStyles(part).some(
    ([i, was, is]) =>
      !PAINT_ONLY.test(STYLE_PROPERTIES[i] ?? "") && shape(was) !== shape(is),
  );

// These paint beyond an element's own box, as ::before and ::after can.
const PAINTS_OUTSIDE = /shadow|^outline|^transform$|^filter$/;
const SPILL = 32;
// WHY a ceiling: a value such as width: 1000px in a ::before is not a reach.
const MAX_SPILL = 400;

/** How far a style value can reach: its lengths, and a matrix's translation. */
function reach(value = "") {
  const lengths = [...value.matchAll(/(-?[\d.]+)px/g)].map((m) => m[1]);
  const moved = [...value.matchAll(/matrix\(([^)]*)\)/g)].flatMap((m) =>
    m[1].split(",").slice(4),
  );
  return [...lengths, ...moved].reduce((sum, n) => sum + Math.abs(n), 0);
}

/** Both rectangles of a part, widened by the same amount where it can spill. */
export function paintArea(part) {
  const { before, after } = part;
  const spills = changedStyles(part).filter(
    ([i]) =>
      i >= STYLE_PROPERTIES.length || PAINTS_OUTSIDE.test(STYLE_PROPERTIES[i]),
  );
  if (spills.length === 0) return [before.rect, after.rect];
  const furthest = Math.max(
    SPILL,
    ...spills.flatMap(([, a, b]) => [reach(a), reach(b)]),
  );
  const spill = Math.min(MAX_SPILL, Math.ceil(furthest));
  const dx = Math.min(spill, before.rect.x, after.rect.x);
  const dy = Math.min(spill, before.rect.y, after.rect.y);
  return [before.rect, after.rect].map((r) => ({
    x: r.x - dx,
    y: r.y - dy,
    width: r.width + dx + spill,
    height: r.height + dy + spill,
  }));
}

const encloses = (outer, inner) =>
  outer.x <= inner.x &&
  outer.y <= inner.y &&
  outer.x + outer.width >= inner.x + inner.width &&
  outer.y + outer.height >= inner.y + inner.height;

/** Room above the highest and below the lowest of some rectangles. */
const margins = (box, rects) => [
  Math.min(...rects.map((r) => r.y)) - box.y,
  box.y + box.height - Math.max(...rects.map((r) => r.y + r.height)),
];

// Margins and gaps that come with an added element.
const SPACE = 64;

/**
 * True when the listed edits account for a part changing size. WHY the room
 * around them: a new bottom border or a taller minimum grows the part below the
 * words, which no rewording does. An edited element that is itself restyled is
 * never explained: its own growth cannot be told from rewrapping.
 */
export function explainsResize({ before, after }, edits, edited) {
  const inner = edits.filter((e) => encloses(after.rect, e.is));
  if (inner.length === 0) return false;
  if (inner.some((e) => e.type !== "text")) {
    // WHY: the room allowed below would hide the part's own new padding.
    if (before.style !== after.style) return false;
    const account = inner.reduce(
      (sum, e) => sum + e.is.height - (e.type === "added" ? 0 : e.was.height),
      0,
    );
    const growth = after.rect.height - before.rect.height;
    // WHY a range: cards added side by side grow a row by one card, not three.
    return (
      growth >= Math.min(0, account) - SPACE &&
      growth <= Math.max(0, account) + SPACE
    );
  }
  if (edited.has(after) && reshapes({ before, after })) return false;
  // WHY: a new 2px border fits the room allowed below, and is not rewording.
  if (restyles({ before, after }, RESIZES)) return false;
  const [was, is] = [
    margins(
      before.rect,
      inner.map((e) => e.was),
    ),
    margins(
      after.rect,
      inner.map((e) => e.is),
    ),
  ];
  return was.every((room, i) => Math.abs(room - is[i]) <= 2);
}

/** Where the listed edits of a block are, on the new picture. */
function editedRects(old, block, changes) {
  return changes.flatMap((c) => {
    const was = rectAt(old, c.a);
    // Shorter new words leave the old ones outside the new rectangle.
    const moved = {
      ...was,
      x: was.x - old.rect.x + block.rect.x,
      y: was.y - old.rect.y + block.rect.y,
    };
    return [rectAt(block, c.b), moved];
  });
}

/** Which computed properties differ, so two different restyles stay apart. */
export function styleDigest(part) {
  if (!part) return "";
  const styles = changedStyles(part)
    .map(([i, was, is]) => `${i}:${was}>${is}`)
    .join();
  return said(part.before) === said(part.after)
    ? styles
    : `${styles}${said(part.after)}`;
}

/** How many different restyles were located; unlocated ones say nothing. */
export const styleVariants = (items) =>
  new Set(
    items
      .map((i) => (i.parts?.length ? i.parts : [i.part]).filter(Boolean))
      .filter((parts) => parts.length > 0)
      .map((parts) => parts.map(styleDigest).join("\n")),
  ).size;

/**
 * Block pairs on one rendered page that look different, whatever the markup.
 * `markup` lists the blocks already reported for their words; in those, only
 * pixels away from the edited elements are compared.
 */
async function restyledBlocks(
  canvas,
  before,
  after,
  markup,
  onlyMarkup,
  swapped = [],
) {
  const [olds, news] = [before, after].map((s) => s.blocks.filter(visible));
  const identity = (b) => b.key;
  const exact = (b) => `${b.key}\u0001${said(b)}`;
  const pairs = [];
  const single = [];
  const restyleOnly = [];
  const matched = [];
  for (const match of alignLists(olds, news, exact, identity)) {
    const old = match.before === null ? null : olds[match.before];
    const block = match.after === null ? null : news[match.after];
    const target = block ?? old;
    const known = markup.find((m) => {
      const ref = block ? m.after : m.before;
      return ref?.key === target.key && ref.ordinal === target.ordinal;
    });
    if (!old || !block) {
      // A block the markup added or removed is already listed.
      if (!known) single.push({ block, old, row: 0 });
      continue;
    }
    matched.push({ old, block, known });
    const painted = (c) =>
      c.type === "added" || (c.type === "attribute" && isPainted(c));
    // WHY by styles: an added element shifts its neighbours and a listed edit
    // may resize the block, but a restyle elsewhere in it must still show.
    if (
      known &&
      (known.changes.some((c) => c.type !== "text" && c.type !== "attribute") ||
        !sameSize(old.rect, block.rect))
    ) {
      const edit = (c) => c.type === "text" || painted(c);
      const edited = listedNodes(block, known, edit);
      const parts = restyledParts(
        old,
        block,
        listedNodes(block, known, painted),
        edited,
        swapped,
      );
      if (parts.length > 0) {
        const ignore = editedRects(old, block, known.changes.filter(edit));
        const edits = known.changes.filter(edit).map((c) => ({
          type: c.type,
          was: rectAt(old, c.a),
          is: rectAt(block, c.b),
        }));
        restyleOnly.push({ block, old, parts, edited, edits, ignore });
      }
      continue;
    }
    // WHY skipped: where only markup changed, an identical block that moved can
    // differ only in what shows through it, such as the page's gradient. Each
    // one below an inserted section was listed as a change.
    if (
      !known &&
      onlyMarkup &&
      Math.abs(old.rect.y - block.rect.y) > 1 &&
      !displaced(olds, old, news, block) &&
      sameTree(old, block)
    ) {
      continue;
    }
    // WHY fixed bars are ignored inside other blocks: the navigation floats
    // over the first section, so its change would be reported twice.
    const ignore = [
      ...news.filter((b) => b.fixed && b !== block).map((b) => b.rect),
      ...editedRects(old, block, known?.changes ?? []),
    ];
    pairs.push({
      block,
      old,
      known,
      listed: listedNodes(block, known, painted),
      rects: {
        before: old.rect,
        after: block.rect,
        ignore,
        identical: !known && sameTree(old, block),
        still: pictureRects(block),
      },
    });
  }
  const rows = await compareBlocks(
    canvas,
    before.png,
    after.png,
    pairs.map((p) => p.rects),
  );
  const faint = [];
  const differing = [];
  pairs.forEach((pair, i) => {
    const moved = !pair.known && displaced(olds, pair.old, news, pair.block);
    const worded = listedNodes(pair.block, pair.known, () => true);
    // WHY what is already pictured is skipped: it would be reported twice.
    const parts = restyledParts(
      pair.old,
      pair.block,
      pair.listed,
      worded,
      swapped,
    );
    if (!pair.known && parts.length === 0 && followsItsContent(pair, matched)) {
      return;
    }
    const row = rows[i] ?? (moved ? 0 : null);
    if (row !== null) {
      differing.push({ ...pair, parts, row });
      return;
    }
    // A shadow or outline paints outside the block just compared.
    const styled = parts.filter(
      (p) => p.redrawn || p.before.style !== p.after.style,
    );
    if (styled.length > 0) {
      const { block, old, rects } = pair;
      const edited = new Set();
      restyleOnly.push({
        block,
        old,
        parts: styled,
        edited,
        edits: [],
        ignore: rects.ignore,
      });
    }
  });
  // WHY looked at on screen: a computed value can differ and paint the same. A
  // part with no size on one side cannot be compared and is kept.
  const sized = ({ before, after }) =>
    before.rect.height >= 1 && after.rect.height >= 1;
  const checks = restyleOnly.flatMap(({ parts, edited, edits, ignore }) =>
    parts.filter(sized).map((part) => {
      const [was, is] = paintArea(part);
      return {
        part,
        before: was,
        after: is,
        // WHY not one that covers the part: nothing would be left to compare.
        ignore: ignore.filter((r) => !encloses(r, part.after.rect)),
        exact: true,
        explained: explainsResize(part, edits, edited),
        bordered: restyles(part, BORDER),
      };
    }),
  );
  const seen = await compareBlocks(canvas, before.png, after.png, checks);
  // Where to point the camera: a shadow or a border can be far from the top.
  checks.forEach((check, i) => {
    if (seen[i] !== null) check.part.firstRow = seen[i];
  });
  const unseen = new Set(
    checks.filter((_, i) => seen[i] === null).map((c) => c.part),
  );
  // Too faint or too small to see, so it is only named in the download.
  for (const { block, old, parts } of restyleOnly) {
    const shown = parts.filter((part) => !unseen.has(part));
    if (shown.length === 0) faint.push(block.label);
    else {
      const row = shown[0].after.rect.y - block.rect.y;
      single.push({ block, old, parts: shown, row });
    }
  }
  return { restyled: [...differing, ...single], faint };
}

/**
 * Both sides of one change in one screen size, null when they look alike, or
 * "unlocated" when the block is not on the rendered page.
 */
async function pictureChange(canvas, entry, before, after) {
  const { block } = entry;
  let old = findBlock(before.blocks, block.before);
  let now = findBlock(after.blocks, block.after);
  if (!old && !now) return "unlocated";
  [old, now] = [old, now].map((b) => (visible(b) ? b : null));
  if (!old && !now) return null;
  let row = null;
  const moved = block.changes.some((c) => c.type === "moved");
  if (old && now && !moved) {
    // WHY words are compared exactly: the markup already proves they changed,
    // and one changed digit is too few pixels for the noise threshold.
    const exact = block.changes.some((c) => c.type !== "attribute");
    [row] = await compareBlocks(canvas, before.png, after.png, [
      { before: old.rect, after: now.rect, ignore: [], exact },
    ]);
    const [olds, news] = [before, after].map((s) => s.blocks.filter(visible));
    if (row === null && !displaced(olds, old, news, now)) return null;
  }
  const side = (shot, found, key, label, absent) => {
    if (!found) return { png: null, from: 0, to: 0, outlines: [], label };
    // WHY `absent`: an element added by this change has no place in the old
    // page, so its path points at a neighbour that must not be outlined.
    const located = block.changes.filter(isPainted).map((change) => ({
      rect: rectAt(found, change[key]),
      outline: change[key].length > 0 && change.type !== absent,
      whole: change.type === "added" || change.type === "removed",
      type: change.type,
      // A path as short as the parent's means there is no sibling before it.
      first: change.a.length !== change.b.length,
    }));
    const shown = located.filter((l) => l.rect.height > 0);
    const framed = focusable(shown, absent);
    const crop = (rects) =>
      cropRegion(found.rect, rects, Number.MAX_SAFE_INTEGER);
    // WHY the differing row is only a fallback: it may be the block's top (a
    // height change) while the changed element is far below it.
    const extent = (list) => [
      Math.min(...list.map((l) => l.rect.y)),
      Math.max(...list.map((l) => l.rect.y + l.rect.height)),
    ];
    const [top, bottom] = framed.length > 0 ? extent(framed) : [Infinity, 0];
    // WHY this side's own first: a card moved far down the list appears as
    // added near the top and removed far below, and BEFORE must show the latter.
    const own = framed.filter((l) => l.whole && l.outline);
    const whole = own.length > 0 ? own : framed.filter((l) => l.whole);
    const focus =
      bottom - top > MAX_HEIGHT && whole.length > 0 ? whole : framed;
    // WHY the differing row for a tall element: its first 900 pixels may not
    // hold the edited words at all.
    const rects = firstCluster(
      focus.map((l) => {
        const tall = !l.whole && row !== null && l.rect.height > MAX_HEIGHT / 2;
        const y = tall ? found.rect.y + row : null;
        return tall && y >= l.rect.y && y <= l.rect.y + l.rect.height
          ? { ...l.rect, y, height: 1 }
          : l.rect;
      }),
    );
    if (rects.length === 0 && row !== null) {
      rects.push({ y: found.rect.y + row, height: 1 });
    }
    return {
      png: shot.png,
      label,
      outlines: shown.filter((l) => l.outline).map((l) => l.rect),
      ...crop(rects),
      block: found.rect,
      top,
      bottom,
    };
  };
  const sides = [
    side(before, old, "a", "BEFORE", "added"),
    side(after, now, "b", "AFTER", "removed"),
  ];
  // WHY one height: a short side next to a tall one reads as missing content.
  // WHY twice: snapping one side off a sliced line can make it the taller one.
  for (let pass = 0; pass < 2; pass += 1) {
    const height = Math.max(...sides.map((s) => s.to - s.from));
    for (const [i, s] of sides.entries()) {
      if (!s.png) continue;
      const tree = [old, now][i];
      Object.assign(s, snapCrop(tree, growCrop(s, height, s.block)));
    }
  }
  return sides;
}

async function shoot({ beforeUrl, afterUrl, beforeDir, afterDir, outDir }) {
  assertLocalUrl(beforeUrl);
  assertLocalUrl(afterUrl);
  const found = await compareBuilds(beforeDir, afterDir);
  const { templateOf } = found;
  const markup = foldSameWords(groupChanges(found.pages, templateOf));
  const whole = [
    ...pageEntries(found.added, "new", templateOf),
    ...pageEntries(found.removed, "removed", templateOf),
  ];
  const selected = selectStylePages(found.styleChanged, templateOf);
  const stylePages = selected.slice(0, MAX_STYLE_PAGES);
  process.stdout.write(
    `${found.checked} pages compared: ${markup.length} markup changes, ${whole.length} new or removed, ${stylePages.length} to check for style\n`,
  );
  // WHY dynamic import: unit tests import this file for the pure helpers and
  // must not need a Playwright browser installed.
  const { chromium } = await import("@playwright/test");
  await mkdir(outDir, { recursive: true });
  // WHY outside outDir: everything there is uploaded.
  const spill = await mkdtemp(path.join(tmpdir(), "pr-evidence-"));
  let spilled = 0;
  // WHY on disk: full-page pictures of up to 60 pages, twice each, in both
  // screen sizes, would sit in memory until the groups are pictured.
  const keepOnDisk = async (data) => {
    const file = path.join(spill, `${(spilled += 1)}.b64`);
    await writeFile(file, data.png);
    Object.defineProperty(data, "png", {
      get: () => readFileSync(file, "utf8"),
    });
  };
  let browser;
  try {
    browser = await chromium.launch();
    const canvas = await (await browser.newContext()).newPage();
    const urls = { before: beforeUrl, after: afterUrl };
    const shots = new Map();
    // Where which answer starts open is itself the change, none is forced.
    const answers = (side, route) => ({
      keepAnswers: (found.pages.get(route) ?? [])
        .flatMap((b) => b.changes)
        .filter((c) => c.name === "open")
        .map((c) => c.asked[side === "before" ? 0 : 1]),
    });
    // WHY one bad page is reported and not fatal: it would discard every other
    // picture. A run where no page loads still fails.
    let loaded = 0;
    let lastError = null;
    const failed = new Set();
    // WHY apart: a markup picture that failed says nothing about the style check.
    const styleFailed = new Set();
    const note = (route, viewport, error) => {
      lastError = error;
      failed.add(`${route} (${viewport.name})`);
      process.stderr.write(`${route}: ${error.message}\n`);
    };
    const take = async (side, viewport, route) => {
      const data = await capture(browser, viewport, urls[side], route, {
        ...answers(side, route),
        whole: found.wholeRoutes.has(route),
      });
      loaded += 1;
      return data;
    };
    const shot = (side, viewport, route) => {
      const key = `${side} ${viewport.name} ${route}`;
      if (!shots.has(key)) {
        const stored = async (data) => {
          await keepOnDisk(data);
          return data;
        };
        shots.set(key, take(side, viewport, route).then(stored));
      }
      return shots.get(key);
    };

    // Style pass: a stylesheet can change blocks whose markup did not.
    const sightings = [];
    const faint = new Set();
    for (const viewport of VIEWPORTS) {
      const results = new Map();
      // Only pages with a sighting are kept.
      await pool(stylePages, async (route) => {
        try {
          const [before, after] = [
            await take("before", viewport, route),
            await take("after", viewport, route),
          ];
          const seen = await restyledBlocks(
            canvas,
            before,
            after,
            found.pages.get(route) ?? [],
            found.styleChanged
              .get(route)
              .causes.every((c) => /^(markup|hidden content):/.test(c)),
            found.styleChanged.get(route).swapped,
          );
          for (const label of seen.faint) faint.add(`${label} on ${route}`);
          const { restyled } = seen;
          if (restyled.length > 0) {
            await keepOnDisk(before);
            await keepOnDisk(after);
            results.set(route, { before, after, restyled });
          }
        } catch (error) {
          note(route, viewport, error);
          styleFailed.add(`${route} (${viewport.name})`);
        }
      });
      for (const route of stylePages) {
        if (!results.has(route)) continue;
        const { before, after, restyled } = results.get(route);
        for (const [side, data] of Object.entries({ before, after })) {
          shots.set(`${side} ${viewport.name} ${route}`, Promise.resolve(data));
        }
        for (const { block, old, row, parts = [] } of restyled) {
          const target = block ?? old;
          sightings.push({
            key: `${target.key}#${target.ordinal}`,
            causes: found.styleChanged.get(route).causes,
            label: target.label,
            route,
            viewport: viewport.name,
            before,
            after,
            old,
            block,
            row,
            parts,
            part: parts[0] ?? null,
          });
        }
      }
    }
    const style = groupStyleSightings(sightings)
      .map((items) => {
        const [{ route, label }] = items;
        const side = (data, found, row, name, parts, areas, seen) => {
          if (!found) {
            return { png: null, from: 0, to: 0, outlines: [], label: name };
          }
          // Each side is centred on its own element when both were located.
          const rects = paintedRects(parts);
          // WHY the block's own differing row otherwise: a change far down a
          // tall part was framed on the part's top.
          let y = row > 0 ? found.rect.y + row : (areas[0]?.y ?? found.rect.y);
          // A shadow may reach past the block.
          const top = Math.min(found.rect.y, ...areas.map((r) => r.y));
          const bottom = Math.max(
            found.rect.y + found.rect.height,
            ...areas.map((r) => r.y + r.height),
          );
          const box = { ...found.rect, y: top, height: bottom - top };
          // WHY held back from the end: a short block is shown whole.
          if (seen !== undefined) y = areas[0].y + seen;
          if (areas[0]) y = Math.max(top, Math.min(y, bottom - 600));
          const at = { ...found.rect, y, height: 600 };
          const crop = cropRegion(box, [at], Number.MAX_SAFE_INTEGER);
          return {
            get png() {
              return data.png;
            },
            label: name,
            outlines: rects,
            ...snapCrop(found, crop),
            // For the "more changes outside the picture" note, shadows too.
            top: Math.min(...[...rects, ...areas].map((r) => r.y)),
            bottom: Math.max(
              0,
              ...[...rects, ...areas].map((r) => r.y + r.height),
            ),
          };
        };
        const sides = {};
        for (const item of items.filter((i) => i.route === route)) {
          const { before: was, after: now, old, block, row, parts } = item;
          sides[item.viewport] ??= [
            side(
              was,
              old,
              row,
              "BEFORE",
              parts.map((p) => p.before),
              parts.map((p) => paintArea(p)[0]),
              parts[0]?.firstRow,
            ),
            side(
              now,
              block,
              row,
              "AFTER",
              parts.map((p) => p.after),
              parts.map((p) => paintArea(p)[1]),
              parts[0]?.firstRow,
            ),
          ];
        }
        return {
          kind: "style",
          places: [label],
          routes: [...new Set(items.map((i) => i.route))].sort(),
          example: route,
          variants: Math.max(
            1,
            ...VIEWPORTS.map(({ name }) =>
              styleVariants(items.filter((i) => i.viewport === name)),
            ),
          ),
          sides,
          restyled: [
            ...new Set(
              items.flatMap((i) =>
                i.parts.map(
                  (p) => p.after.text.slice(0, 60) || p.after.tag.toLowerCase(),
                ),
              ),
            ),
          ],
          ...describeWords([]),
          note: sizeNotes(items.filter((i) => i.route === route)),
        };
      })
      .sort((a, b) => b.routes.length - a.routes.length);

    // WHY taken in turns: with many text changes, a style change or a new page
    // must still get one of the limited places.
    const candidates = takeTurns([markup, style, whole]);
    const entries = [];
    const unseen = [];
    const unlocated = [];
    const trackingOnly = new Set();
    let examined = 0;
    for (const entry of candidates) {
      if (entries.length >= MAX_ENTRIES || examined >= MAX_CANDIDATES) break;
      examined += 1;
      let sides = entry.sides ?? {};
      let example = entry.example;
      let missing = 0;
      // WHY other pages are tried: CSS may hide the block on the example page
      // while the same change is in plain view on the next one.
      const tries =
        entry.kind === "markup" ? candidateSightings(entry) : [entry.example];
      let pictured = null;
      for (const attempt of entry.kind === "style" ? [] : tries) {
        const route = attempt.route ?? attempt;
        const taken = {};
        // WHY each size on its own: a page that fails to load on desktop must
        // not throw away its phone picture.
        for (const viewport of VIEWPORTS) {
          try {
            if (entry.kind === "markup") {
              const before = await shot("before", viewport, route);
              const after = await shot("after", viewport, route);
              const result = await pictureChange(
                canvas,
                { block: attempt.block },
                before,
                after,
              );
              if (result === "unlocated") missing += 1;
              else if (result) taken[viewport.name] = result;
            } else {
              const key = entry.kind === "new" ? "after" : "before";
              const data = await shot(key, viewport, route);
              taken[viewport.name] = [
                {
                  png: data.png,
                  label: entry.kind === "new" ? "NEW" : "REMOVED",
                  outlines: [],
                  from: 0,
                  to: 900,
                },
              ];
            }
          } catch (error) {
            note(route, viewport, error);
            missing += 1;
          }
        }
        if (Object.keys(taken).length > 0) {
          [sides, example, pictured] = [taken, route, attempt.block];
          break;
        }
      }
      // Only a pictured block renames the entry, not the last one tried.
      if (entry.kind === "markup" && pictured && pictured !== tries[0].block) {
        Object.assign(entry, describeWords(pictured.changes));
      }
      const cut = Object.values(sides)
        .flat()
        .some((side) => side.top < side.from || side.bottom > side.to);
      const dataOnly = entry.block?.changes.every(
        (c) => c.type === "attribute" && c.name.startsWith("data-"),
      );
      if (Object.keys(sides).length > 0) {
        entries.push({ ...entry, example, sides, cut });
      }
      // Tracking attributes paint nothing, so they are not worth a name.
      else if (dataOnly) entry.routes.forEach((r) => trackingOnly.add(r));
      // WHY a spacing edit that the exact pixel compare found invisible is
      // dropped: it is source formatting, not something to go and check.
      else if (entry.note !== "spacing changed" || missing > 0) {
        const whole = entry.kind === "new" || entry.kind === "removed";
        const place = whole
          ? `${entry.kind} page ${entry.example}`
          : entry.places[0];
        const name = entry.note ? `${place} (${entry.note})` : place;
        (missing > 0 ? unlocated : unseen).push(name);
      }
    }

    if (failed.size > 0 && loaded === 0) throw lastError;
    unlocated.push(...failed);

    // A page that also has a pictured change is not "only tracking data".
    for (const e of entries) e.routes.forEach((r) => trackingOnly.delete(r));

    // Every entry gets its phone picture first; desktop pictures fill the rest.
    const budget = [
      ...entries.map((e, i) => [e, i, e.sides.phone ? "phone" : "desktop"]),
      ...entries.flatMap((e, i) =>
        e.sides.phone && e.sides.desktop ? [[e, i, "desktop"]] : [],
      ),
    ].slice(0, MAX_IMAGES);
    const images = entries.map(() => ({}));
    for (const [entry, i, viewport] of budget) {
      const file = `${i + 1}-${viewport}.png`;
      const png = await compose(canvas, {
        sides: entry.sides[viewport],
        stacked: viewport === "desktop",
        maxBytes: MAX_IMAGE_BYTES,
      });
      await writeFile(path.join(outDir, file), Buffer.from(png, "base64"));
      images[i][viewport] = file;
    }

    const report = {
      version: REPORT_VERSION,
      checked: found.checked,
      hidden: found.hidden + trackingOnly.size,
      styleChecked: stylePages.filter((route) =>
        VIEWPORTS.every(({ name }) => !styleFailed.has(`${route} (${name})`)),
      ).length,
      styleTotal: found.styleChanged.size,
      more: candidates.length - examined,
      unseen: unseen.slice(0, 200).map((name) => name.slice(0, 200)),
      unlocated: unlocated.slice(0, 200).map((name) => name.slice(0, 200)),
      overlays: found.overlays,
      entries: entries.map((e, i) => ({
        kind: e.kind,
        places: e.places.slice(0, 20).map((place) => place.slice(0, 200)),
        pages: e.routes.length,
        example: encodeURI(e.example),
        variants: e.variants,
        added: e.added,
        removed: e.removed,
        note: e.note,
        cut: Boolean(e.cut),
        images: images[i],
      })),
    };
    await writeFile(path.join(outDir, "results.json"), JSON.stringify(report));
    await writeFile(
      path.join(outDir, "full-report.md"),
      fullReport(
        entries,
        candidates.filter((c) => !entries.some((e) => e.routes === c.routes)),
        selected.slice(MAX_STYLE_PAGES),
        [...faint].sort(),
      ),
    );
  } finally {
    await rm(spill, { recursive: true, force: true });
    await browser?.close();
  }
}

/** Page text as plain Markdown: no images, links, HTML or mentions. */
const plain = (text) =>
  String(text)
    .replace(/\p{Cf}/gu, "")
    .replace(/\s+/g, " ")
    .replace(/[\\`*_{}[\]()<>!|#~@&:]/g, "\\$&")
    .replace(/www\./gi, (found) => `${found.slice(0, 3)}\\.`);

/** Every change with every page it is on, for the download. */
export function fullReport(entries, others = [], skipped = [], faint = []) {
  const listed = (route) => `- ${plain(encodeURI(route))}`;
  const section = (title, e) =>
    [
      `## ${title} ${e.places.map(plain).join(", ")} (${e.routes.length} ${e.routes.length === 1 ? "page" : "pages"})`,
      e.added && `Added: ${plain(e.added)}`,
      e.removed && `Removed: ${plain(e.removed)}`,
      e.note && `Note: ${plain(e.note)}`,
      e.restyled?.length > 0 && `Restyled: ${e.restyled.map(plain).join("; ")}`,
      ...e.routes.map((route) => {
        const own = e.variants > 1 && e.blocks?.get(route);
        if (!own) return listed(route);
        const { added, removed, note } = describeWords(own.changes);
        const words = [
          added && `added ${plain(added)}`,
          removed && `removed ${plain(removed)}`,
          note && plain(note),
        ].filter(Boolean);
        return `${listed(route)}: ${words.join("; ")}`;
      }),
    ]
      .filter(Boolean)
      .join("\n");
  return [
    ...entries.map((e, i) => section(`${i + 1}.`, e)),
    ...others.map((e) => section("Not in the description:", e)),
    ...(skipped.length > 0
      ? [
          `## Pages with style changes cut by the page limit\n${skipped.map(listed).join("\n")}`,
        ]
      : []),
    ...(faint.length > 0
      ? [
          `## Style values differ but the pictures look alike\n${faint.map((line) => `- ${plain(line)}`).join("\n")}`,
        ]
      : []),
  ].join("\n\n");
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
  if (command === "validate") {
    // Prints the only files the publish job may copy.
    const outDir = requireEnv("OUT_DIR");
    const report = await validateReport(
      JSON.parse(await readFile(path.join(outDir, "results.json"), "utf8")),
      outDir,
    );
    for (const entry of report.entries) {
      for (const file of Object.values(entry.images)) {
        process.stdout.write(`${file}\n`);
      }
    }
    return;
  }
  if (command === "failed") {
    await updatePrBody({
      repo: requireEnv("REPO"),
      pr: requireEnv("PR_NUMBER"),
      token: requireEnv("GITHUB_TOKEN"),
      block: buildFailureBlock({
        runUrl: requireEnv("RUN_URL"),
        sha: requireEnv("SHA"),
      }),
    });
    return;
  }
  if (command === "body") {
    const repo = requireEnv("REPO");
    const sha = requireEnv("SHA");
    const outDir = requireEnv("OUT_DIR");
    const report = await validateReport(
      JSON.parse(await readFile(path.join(outDir, "results.json"), "utf8")),
      outDir,
    );
    const block = buildEvidenceBlock({
      report,
      previewUrl: process.env.PREVIEW_URL || null,
      runUrl: requireEnv("RUN_URL"),
      imageBase: `https://raw.githubusercontent.com/${repo}/pr-screenshots/pr-${requireEnv("PR_NUMBER")}/${sha.slice(0, 7)}`,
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
