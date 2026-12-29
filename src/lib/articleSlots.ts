import type { PostBlock } from "@/data/journal/types";
import { stripHtml } from "@/utils/stripHtml";

/**
 * How far through the article's words the three in-body blocks aim to sit.
 * WHY: phone readers typically leave before the end, so the asks sit early
 * without coming before the reader has had some of what the title promised.
 */
const TARGETS = [0.2, 0.4, 0.6];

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

  const slots: number[] = [];
  for (const [index, target] of TARGETS.entries()) {
    const distance = (i: number) => Math.abs(wordsBefore[i] / total - target);
    const later = safe.filter((i) => i > (slots.at(-1) ?? 0));
    // Leave one candidate for each block still to be placed.
    const reserved = TARGETS.length - index - 1;
    const open = later
      .slice(0, Math.max(1, later.length - reserved))
      .sort((a, b) => distance(a) - distance(b));
    const sectionEnd = open.find(
      (i) => body[i].type !== "p" && distance(i) <= SECTION_REACH,
    );
    const best = sectionEnd ?? open[0];
    if (best !== undefined) slots.push(best);
  }
  return slots;
}
