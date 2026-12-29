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
    String.raw`(?<string>"(?:\\[\s\S]|[^"\\\n])*"?|'(?:\\[\s\S]|[^'\\\n])*'?)`,
    String.raw`(?<lead>url\(\s*)(?<bare>(?:\\[0-9a-f]{1,6}\s?|\\[\s\S]|[^"'\s)\\])+)`,
    String.raw`@(?<at>[-\w]+)`,
    String.raw`(?<name>(?:\\[\s\S]|[-\w\u0080-\uffff])+)(?<call>\()?`,
    String.raw`(?<open>\()`,
    String.raw`(?<close>\))`,
    String.raw`(?<space>\s+)`,
    String.raw`[\s\S]`,
  ].join("|"),
  "gi",
);
// Functions whose quoted argument is a file.
const TAKES_NAMES = new Set(["url", "image-set", "-webkit-image-set"]);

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
    if (bare) add(index + lead.length, bare, "");
    else if (string && (importing || TAKES_NAMES.has(inside.at(-1)))) {
      const closed = string.length > 1 && string.endsWith(string[0]);
      add(index + 1, string.slice(1, closed ? -1 : undefined), string[0]);
    } else if (groups.call || groups.open) {
      inside.push((name ?? "").toLowerCase());
    } else if (groups.close) inside.pop();
    importing = at?.toLowerCase() === "import";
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
