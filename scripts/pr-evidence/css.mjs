/**
 * One candidate of a srcset: its address, then its sizes. WHY as a browser
 * splits it: the address runs to the next space and drops trailing commas, and
 * the sizes run to the next comma outside brackets. So "a.png 1x,b.png" is two
 * files and a data: address keeps its own commas. A space is one of the five a
 * browser splits on: a no break space is part of a name.
 */
export const SRCSET_CANDIDATE =
  /[^\t\n\f\r ,](?:[^\t\n\f\r ]*[^\t\n\f\r ,])?(?:[\t\n\f\r ]+(?=[^,\t\n\f\r ])[^,(]*(?:\([^)]*\)?[^,(]*)*)?/g;

// The space that may end a hex escape; a Windows line end counts as one.
const END = String.raw`(?:\r\n|\s)?`;
// One letter of "url", plain or escaped.
const letter = (char, ...codes) =>
  String.raw`(?:\\?${char}|\\0{0,4}(?:${codes.join("|")})${END})`;
// A character of a name. WHY the hex form first: the space that ends "\\72 "
// belongs to the escape, not between two names.
const PLAIN = String.raw`[-\w\u0080-\uffff]`;
const ESCAPE = String.raw`(?:\\[0-9a-f]{1,6}(?:\r\n|\s)?|\\[\s\S])`;
const NAME = String.raw`(?=${PLAIN}|\\[\s\S])${PLAIN}*(?:${ESCAPE}${PLAIN}*)*`;
const URL_NAME =
  letter("u", 75, 55) + letter("r", 72, 52) + letter("l", "6c", "4c");

/**
 * Where a stylesheet names a file.
 *
 * WHY tokens, not one pattern per spelling: patterns for url(), @import and
 * image-set() each swallowed the next one's quote, stopped at a nested bracket
 * or at the other kind of quote, and visited imports out of order. Each miss
 * hid a replaced picture or font. Node built-ins only: the publish job installs
 * no packages.
 */
const TOKEN = new RegExp(
  [
    String.raw`(?<comment>\/\*[\s\S]*?(?:\*\/|$))`,
    // WHY "plain*(?:escape plain*)*": see LITERALS in ../pr-evidence.mjs.
    String.raw`(?<string>"[^"\\\n]*(?:\\(?:\r\n|[\s\S])[^"\\\n]*)*"?|'[^'\\\n]*(?:\\(?:\r\n|[\s\S])[^'\\\n]*)*'?)`,
    String.raw`(?<lead>${URL_NAME}\(\s*)(?<bare>(?=[^"'\s)])[^"'\s)\\]*(?:(?:\\[0-9a-f]{1,6}${END}|\\[\s\S])[^"'\s)\\]*)*)`,
    String.raw`@(?<at>${NAME})`,
    String.raw`(?<name>${NAME})(?<call>\()?`,
    String.raw`(?<open>\()`,
    String.raw`(?<close>\))`,
    String.raw`(?<space>\s+)`,
    String.raw`[\s\S]`,
  ].join("|"),
  "gi",
);
// Functions whose quoted argument is a file.
const TAKES_NAMES = new Set(
  "url src image image-set -webkit-image-set".split(" "),
);
// "u\\72l" is another way to write "url".
const unescaped = (name) =>
  name.replace(
    /\\(?:([0-9a-f]{1,6})(?:\r\n|\s)?|([\s\S]))/gi,
    (_, hex, char) =>
      hex ? String.fromCodePoint(Math.min(parseInt(hex, 16), 0x10ffff)) : char,
  );

/**
 * Every file name in source order, as written: `start` and `end` enclose the
 * name without its quotes, `quote` is empty for a bare url().
 */
export function cssReferences(css) {
  const found = [];
  const inside = [];
  let importing = false;
  const add = (start, value, quote) =>
    found.push({ start, end: start + value.length, value, quote });
  for (const { index, groups } of css.matchAll(TOKEN)) {
    const { comment, space, string, lead, bare, at, name } = groups;
    if (comment || space) continue;
    if (bare) {
      add(index + lead.length, bare, "");
      inside.push("url");
    } else if (string && (importing || TAKES_NAMES.has(inside.at(-1)))) {
      const closed = string.length > 1 && string.endsWith(string[0]);
      add(index + 1, string.slice(1, closed ? -1 : undefined), string[0]);
    } else if (groups.call || groups.open) {
      inside.push(unescaped(name ?? "").toLowerCase());
    } else if (groups.close) inside.pop();
    importing = unescaped(at ?? "").toLowerCase() === "import";
  }
  return found;
}

/** The stylesheet with each file name replaced by what `replace` returns. */
export function rewriteCss(css, replace) {
  let out = "";
  let done = 0;
  for (const reference of cssReferences(css)) {
    const next = replace(reference);
    if (next === reference.value) continue;
    out += css.slice(done, reference.start) + next;
    done = reference.end;
  }
  return out + css.slice(done);
}
