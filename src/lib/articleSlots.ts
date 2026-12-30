import type { PostBlock } from "@/data/journal/types";
import { stripHtml } from "@/utils/stripHtml";

/**
 * How far through the article's words the three in-body blocks aim to sit.
 * WHY: phone readers typically leave before the end, so the asks sit early
 * without coming before the reader has had some of what the title promised.
 */
const TARGETS = [0.2, 0.4, 0.6];

/** The furthest through the words each block may sit. */
const LATEST = [0.3, 0.5, 0.7];

/** A section break wins over a paragraph break only when it is this close. */
const SECTION_REACH = 0.08;

const countWords = (html: string) =>
  stripHtml(html).split(/\s+/).filter(Boolean).length;

/**
 * Body indices to insert a block before, in reading order. A block ends a
 * section (before a heading) where one is near its target, otherwise it sits
 * between two paragraphs. It never splits a heading from its text.
 */
export function articleSlots(body: PostBlock[]): number[] {
  const wordsBefore = [0];
  for (const block of body) {
    wordsBefore.push(
      wordsBefore[wordsBefore.length - 1] + countWords(block.text),
    );
  }
  const total = wordsBefore[body.length];
  const safe = body
    .map((_, i) => i)
    .filter((i) => i > 0 && body[i - 1].type === "p");

  // WHY planned from the last block back: picking each nearest break in turn
  // let the first one take the only break the second could use, which pushed
  // the later asks near the end of a short article.
  const deadlines: number[] = [];
  let before = body.length;
  for (let k = LATEST.length - 1; k >= 0; k -= 1) {
    const last = safe
      .filter((i) => i < before && wordsBefore[i] / total <= LATEST[k])
      .at(-1);
    deadlines[k] = last ?? before;
    before = deadlines[k];
  }

  const slots: number[] = [];
  for (const [index, target] of TARGETS.entries()) {
    const distance = (i: number) => Math.abs(wordsBefore[i] / total - target);
    const later = safe.filter((i) => i > (slots.at(-1) ?? 0));
    // Leave one candidate for each block still to be placed.
    const reserved = TARGETS.length - index - 1;
    const room = later.slice(0, Math.max(1, later.length - reserved));
    const inTime = room.filter((i) => i <= deadlines[index]);
    const open = (inTime.length ? inTime : room).sort(
      (a, b) => distance(a) - distance(b),
    );
    const sectionEnd = open.find(
      (i) => body[i].type !== "p" && distance(i) <= SECTION_REACH,
    );
    const best = sectionEnd ?? open[0];
    if (best !== undefined) slots.push(best);
  }
  return slots;
}
