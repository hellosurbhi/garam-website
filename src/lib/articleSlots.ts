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
  for (const target of TARGETS) {
    const distance = (i: number) => Math.abs(i / body.length - target);
    const [best] = pool
      .filter((i) => i > (slots.at(-1) ?? 0))
      .sort((a, b) => distance(a) - distance(b));
    if (best !== undefined) slots.push(best);
  }
  return slots;
}
