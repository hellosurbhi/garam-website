import type { PostBlock } from "@/data/journal/types";

/** Where in an article the three in-body blocks aim to sit. */
const TARGETS = [0.25, 0.5, 0.75];

/**
 * Body indices to insert a block before, in reading order. A block ends a
 * section (before a heading) where there are enough headings, otherwise it
 * sits between two paragraphs. It never splits a heading from its text.
 */
export function articleSlots(body: PostBlock[]): number[] {
  const safe = body
    .map((_, i) => i)
    .filter((i) => i > 0 && body[i - 1].type === "p");
  const sectionEnds = safe.filter((i) => body[i].type !== "p");
  const pool = sectionEnds.length >= TARGETS.length ? sectionEnds : safe;

  const slots: number[] = [];
  for (const [index, target] of TARGETS.entries()) {
    const distance = (i: number) => Math.abs(i / body.length - target);
    const later = pool.filter((i) => i > (slots.at(-1) ?? 0));
    // Leave one candidate for each block still to be placed.
    const reserved = TARGETS.length - index - 1;
    const [best] = later
      .slice(0, Math.max(1, later.length - reserved))
      .sort((a, b) => distance(a) - distance(b));
    if (best !== undefined) slots.push(best);
  }
  return slots;
}
