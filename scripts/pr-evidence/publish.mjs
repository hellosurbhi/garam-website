/**
 * Turn the capture's report into the PR description block.
 * WHY Node built-ins only: this runs in the job that holds the write token and
 * installs no packages.
 */
import { lstat, readFile } from "node:fs/promises";
import path from "node:path";

export const BLOCK_START = "<!-- pr-evidence:start -->";
export const BLOCK_END = "<!-- pr-evidence:end -->";
export const MAX_ENTRIES = 12;
export const MAX_IMAGES = 16;
export const REPORT_VERSION = 2;

const IMAGE_NAME = /^\d{1,2}-(?:phone|desktop)\.png$/;
// Percent-encoded paths only: no spaces, backticks or angle brackets.
const ROUTE = /^\/[A-Za-z0-9._~/%+'()!*,;:@&=$#-]{0,300}$/;
const PREVIEW = /^https:\/\/[A-Za-z0-9.-]+\.vercel\.app\/?$/;
export const MAX_IMAGE_BYTES = 5_000_000;
const PNG_SIGNATURE = Buffer.from("89504e470d0a1a0a", "hex");

const fail = (what) => {
  throw new Error(`Invalid capture report: ${what}`);
};
const count = (value) =>
  Number.isInteger(value) && value >= 0 && value <= 100_000;
const short = (value) => typeof value === "string" && value.length <= 200;

/**
 * WHY strict: the capture job runs PR code, so the report is untrusted and is
 * about to be written into a PR with a write token.
 */
export async function validateReport(report, outDir) {
  if (report?.version !== REPORT_VERSION) fail("version");
  for (const key of [
    "checked",
    "more",
    "hidden",
    "styleChecked",
    "styleTotal",
  ]) {
    if (!count(report[key])) fail(key);
  }
  if (!Array.isArray(report.entries) || report.entries.length > MAX_ENTRIES) {
    fail("entries");
  }
  for (const key of ["unseen", "unlocated", "overlays"]) {
    const list = report[key];
    if (!Array.isArray(list) || list.length > 200 || !list.every(short)) {
      fail(key);
    }
  }
  let images = 0;
  for (const entry of report.entries) {
    if (!["markup", "style", "new", "removed"].includes(entry.kind)) {
      fail("kind");
    }
    if (!count(entry.pages) || !count(entry.variants)) fail("page count");
    if (!ROUTE.test(entry.example)) fail("route");
    const { places } = entry;
    if (
      !Array.isArray(places) ||
      places.length < 1 ||
      places.length > 20 ||
      !places.every(short)
    ) {
      fail("places");
    }
    for (const key of ["added", "removed", "note"]) {
      if (!short(entry[key])) fail(key);
    }
    if (typeof entry.cut !== "boolean") fail("cut");
    if (typeof entry.images !== "object" || entry.images === null) {
      fail("images");
    }
    for (const [viewport, file] of Object.entries(entry.images)) {
      if (!["phone", "desktop"].includes(viewport)) fail("viewport");
      if (!IMAGE_NAME.test(file)) fail("image name");
      const full = path.join(outDir, file);
      const info = await lstat(full);
      if (!info.isFile() || info.size > MAX_IMAGE_BYTES) fail("image file");
      // WHY the signature: the file goes to a public branch with a write token.
      const head = (await readFile(full)).subarray(0, 8);
      if (!head.equals(PNG_SIGNATURE)) fail("image content");
      images += 1;
    }
  }
  if (images > MAX_IMAGES) fail("too many images");
  return report;
}

/** Page text as an inert code span: no markup, links, mentions or markers. */
function quote(text) {
  const safe = text
    // Invisible and text-direction characters would hide or reorder words.
    .replace(/\p{Cf}/gu, "")
    .replace(/[`<>|\r\n]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return safe ? `\`${safe}\`` : "";
}

const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;

function heading(entry, index) {
  const [first, ...rest] = entry.places;
  const where = quote(first) || "page";
  const also = rest.length
    ? ` and ${plural(rest.length, "other place")} (${[...new Set(rest)].slice(0, 3).map(quote).join(", ")})`
    : "";
  // A style change is only known for the pages the pixel pass opened.
  const unit = entry.kind === "style" ? "checked pages" : "pages";
  const pages =
    entry.pages === 1
      ? quote(entry.example)
      : `${entry.pages} ${unit}, e.g. ${quote(entry.example)}`;
  const parts = [];
  if (entry.kind === "new") parts.push("new");
  if (entry.kind === "removed") parts.push("removed");
  if (entry.kind === "style") parts.push("looks different (style or script)");
  if (entry.added) parts.push(`added ${quote(entry.added)}`);
  if (entry.removed) parts.push(`removed ${quote(entry.removed)}`);
  if (!entry.added && !entry.removed && entry.note) {
    parts.push(quote(entry.note));
  }
  if (entry.variants > 1) {
    parts.push(`${entry.variants} different versions, one shown`);
  }
  if (entry.cut) parts.push("more changes outside the picture");
  return `**${index}. ${where}${also}** (${pages}): ${parts.join(", ") || "changed"}`;
}

function entryLines(entry, index, imageBase) {
  const image = (viewport, file) => `![${viewport}](${imageBase}/${file})`;
  const { phone, desktop } = entry.images;
  const lines = [heading(entry, index), ""];
  if (phone) lines.push(image("phone", phone), "");
  if (phone && desktop) {
    lines.push(
      "<details><summary>Desktop</summary>",
      "",
      image("desktop", desktop),
      "",
      "</details>",
      "",
    );
  } else if (desktop) {
    lines.push("Desktop only:", "", image("desktop", desktop), "");
  }
  return lines;
}

export function buildEvidenceBlock({
  report,
  previewUrl,
  runUrl,
  imageBase,
  sha,
}) {
  const { entries, unseen, unlocated, overlays, more, hidden, checked } =
    report;
  const some = (list) =>
    `${[...new Set(list)].slice(0, 5).map(quote).join(", ")}${list.length > 5 ? " and others" : ""}`;
  const lines = [
    BLOCK_START,
    entries.length === 0
      ? "## What changed visually: nothing detected"
      : `## What changed visually (${entries.length}${more > 0 ? "+" : ""})`,
    "",
  ];
  entries.forEach((entry, i) => {
    lines.push(...entryLines(entry, i + 1, imageBase));
  });
  if (more > 0) {
    lines.push(
      `${plural(more, "more possible change")} not checked, listed in the full report.`,
      "",
    );
  }
  if (overlays.length > 0) {
    lines.push(
      `Pop-up or sticky bar text changed (not pictured): ${some(overlays)}.`,
      "",
    );
  }
  if (unlocated.length > 0) {
    lines.push(
      `Changed but could not be pictured: ${some(unlocated)}. Check the preview.`,
      "",
    );
  }
  if (unseen.length > 0) {
    lines.push(
      `Code changed but no difference detected on screen: ${some(unseen)}.`,
      "",
    );
  }
  if (hidden > 0) {
    lines.push(
      `${plural(hidden, "page")} changed only in parts a screenshot cannot show (search, sharing and tracking data, closed pop-ups).`,
      "",
    );
  }
  if (report.styleTotal > report.styleChecked) {
    lines.push(
      `Styling may have changed for ${report.styleTotal} pages; a sample of ${report.styleChecked} was compared.`,
      "",
    );
  } else if (
    report.styleTotal > 0 &&
    !entries.some((e) => e.kind === "style")
  ) {
    lines.push(
      `Styling may have changed for ${plural(report.styleTotal, "page")}; no other visible difference found.`,
      "",
    );
  }
  if (PREVIEW.test(previewUrl ?? "")) {
    lines.push(
      `**[Open the live preview](${previewUrl})** (sign in to Vercel if asked)`,
      "",
    );
  }
  lines.push(
    `_${plural(checked, "page")} compared at \`${sha.slice(0, 7)}\`, using local builds with test data. [Full report](${runUrl})._`,
    BLOCK_END,
  );
  return lines.join("\n");
}

/** Replaces older pictures, which would otherwise pass for this commit's. */
export function buildFailureBlock({ runUrl, sha }) {
  return [
    BLOCK_START,
    "## What changed visually: screenshots failed",
    "",
    `No pictures for \`${sha.slice(0, 7)}\`. [See the run](${runUrl}).`,
    BLOCK_END,
  ].join("\n");
}

const BLANK_LINE = "blank line";
const HTML_BLOCK_TAGS =
  "address|article|aside|base|basefont|blockquote|body|caption|center|col|colgroup|dd|details|dialog|dir|div|dl|dt|fieldset|figcaption|figure|footer|form|frame|frameset|h[1-6]|head|header|hr|html|iframe|legend|li|link|main|menu|menuitem|nav|noframes|ol|optgroup|option|p|param|search|section|summary|table|tbody|td|tfoot|th|thead|title|tr|track|ul";
const BLOCK_TAG_LINE = new RegExp(
  `^ {0,3}</?(?:${HTML_BLOCK_TAGS})(?=[\\s/>]|$)`,
  "i",
);

// One whole tag alone on its line. A quoted value may hold ">".
const LONE_TAG =
  /^ {0,3}<(?:[a-z][a-z0-9-]*(?:\s+[a-z_:][a-z0-9_.:-]*(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'=<>`]+))?)*\s*\/?|\/[a-z][a-z0-9-]*\s*)>\s*$/i;

// Any of these closes a block that any of them opened.
const RAW_END = /<\/(?:pre|script|style|textarea)>/;

/** What ends the Markdown HTML block a line opens, or null. */
function htmlBlockEnd(line, inParagraph) {
  if (/^ {0,3}<(?:pre|script|style|textarea)(?=[\s>]|$)/i.test(line)) {
    return RAW_END;
  }
  if (/^ {0,3}<!--/.test(line)) return "-->";
  if (/^ {0,3}<\?/.test(line)) return "?>";
  if (/^ {0,3}<!\[CDATA\[/.test(line)) return "]]>";
  if (/^ {0,3}<![a-z]/i.test(line)) return ">";
  if (BLOCK_TAG_LINE.test(line)) return BLANK_LINE;
  // WHY not in a paragraph: a lone inline tag there only continues the text.
  return !inParagraph && LONE_TAG.test(line) ? BLANK_LINE : null;
}

/**
 * Where the last evidence block sits. WHY whole lines outside code fences: a
 * marker quoted in a sentence or an example must never take words with it.
 */
function ownBlock(text) {
  let fence = null;
  let html = null;
  let opened = null;
  let start = null;
  let found = null;
  let offset = 0;
  let paragraph = false;
  const ends = (bare, end) =>
    end === RAW_END
      ? end.test(bare.toLowerCase())
      : bare.toLowerCase().includes(end);
  for (const line of text.split("\n")) {
    const bare = line.trimEnd();
    const inParagraph = paragraph;
    paragraph = false;
    // A backtick run followed by another backtick is inline code, not a fence.
    const mark = bare.match(/^ {0,3}(`{3,}(?=[^`]*$)|~{3,})/)?.[1];
    if (html === BLANK_LINE) {
      if (bare === "") html = null;
    } else if (html) {
      if (ends(bare, html)) html = null;
    } else if (fence) {
      if (mark?.startsWith(fence) && bare.trim() === mark) fence = null;
    } else if (mark) [fence, opened] = [mark, offset];
    else if (bare === BLOCK_START) start = offset;
    else if (bare === BLOCK_END && start !== null) {
      found = { from: start, to: offset + bare.length };
      start = null;
    } else {
      const end = htmlBlockEnd(bare, inParagraph);
      if (end === BLANK_LINE) html = end;
      else if (end && !ends(bare, end)) [html, opened] = [end, offset];
      // Headings and rules are one line each; other text carries on.
      paragraph =
        !end &&
        // Four spaces outside a paragraph make a code line.
        (inParagraph || !/^(?: {4}|\t)/.test(bare)) &&
        bare !== "" &&
        !/^ {0,3}(?:#{1,6}(?:\s|$)|([-*_])(?: *\1){2,}$)/.test(bare) &&
        // A line of = or - under text makes it a heading.
        !(inParagraph && /^ {0,3}(?:=+|-+)$/.test(bare));
    }
    offset += line.length + 1;
  }
  // A block that a blank line ends is closed by the one written before ours.
  const open = fence || (html && html !== BLANK_LINE);
  return { found, unclosed: open ? opened : null };
}

/** Swap the evidence block in place, or append it. Everything outside the markers is left byte for byte. */
export function replaceEvidenceBlock(body, block) {
  const text = body ?? "";
  const { found, unclosed } = ownBlock(text);
  if (found) {
    return text.slice(0, found.from) + block + text.slice(found.to);
  }
  // WHY before an unclosed fence: after it the block would render as code and
  // never be found again, so every run would add another.
  if (unclosed !== null) {
    const head = text.slice(0, unclosed);
    // WHY a blank line: without one an open HTML block swallows ours.
    const gap = head === "" || /\n\r?\n$/.test(head) ? "" : "\n";
    return `${head}${gap}${block}\n\n${text.slice(unclosed)}`;
  }
  return `${text.trimEnd()}\n\n${block}\n`;
}

export async function updatePrBody({ repo, pr, token, block }) {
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
  // WHY: GitHub rejects PR descriptions over 65536 characters. The block is a
  // few thousand, so this only trips when the handwritten text is already huge.
  if (next.length > 65536) {
    throw new Error(
      `The PR description would be ${next.length} characters; GitHub allows 65536.`,
    );
  }
  const update = await fetch(url, {
    method: "PATCH",
    headers,
    body: JSON.stringify({ body: next }),
  });
  if (!update.ok) throw new Error(`Update PR failed: ${update.status}`);
}
