import { describe, expect, it } from "vitest";
import type { PostBlock } from "@/data/journal/types";
import { journalPostsPublished } from "@/data/journal";
import { articleSlots } from "./articleSlots";

const blocks = (types: string): PostBlock[] =>
  [...types].map((t) => ({ type: t === "h" ? "h2" : "p", text: t }));

describe("articleSlots", () => {
  it("places blocks at section ends near a quarter, half and three quarters", () => {
    expect(articleSlots(blocks("hpphpphpphpp"))).toEqual([3, 6, 9]);
  });

  it("keeps room for later blocks when headings bunch up early", () => {
    expect(articleSlots(blocks(`hphphph${"p".repeat(33)}`))).toEqual([2, 4, 6]);
  });

  it("falls back to paragraph breaks without enough headings", () => {
    expect(articleSlots(blocks("pppppppp"))).toEqual([2, 4, 6]);
  });

  it("returns fewer slots for a very short article", () => {
    expect(articleSlots(blocks("hp"))).toEqual([]);
  });

  it("never splits a heading from its text or opens a published article", () => {
    for (const post of journalPostsPublished) {
      const slots = articleSlots(post.body);
      expect(new Set(slots).size).toBe(slots.length);
      for (const i of slots) {
        expect(i).toBeGreaterThan(0);
        expect(post.body[i - 1].type).toBe("p");
      }
    }
  });
});
