import { stripHtml } from "@/utils/stripHtml";
import { describe, expect, it } from "vitest";
import type { PostBlock } from "@/data/journal/types";
import { journalPostsPublished } from "@/data/journal";
import { articleSlots } from "./articleSlots";

const blocks = (types: string): PostBlock[] =>
  [...types].map((t) => ({ type: t === "h" ? "h2" : "p", text: t }));

describe("articleSlots", () => {
  it("places blocks at section ends near the targets", () => {
    expect(articleSlots(blocks("hpphpphpphpphpp"))).toEqual([3, 6, 9]);
  });

  it("uses a paragraph break when no section end is close", () => {
    expect(articleSlots(blocks("pppppppppp"))).toEqual([2, 4, 6]);
  });

  it("keeps room for later blocks when the words sit at the end", () => {
    const body = blocks("pppp");
    body[3] = { type: "p", text: "word ".repeat(100) };
    expect(articleSlots(body)).toEqual([1, 2, 3]);
  });

  it("leaves an early enough break for each later block", () => {
    const body = blocks("phphphphp");
    [33, 2, 70, 7, 85, 9, 79, 9, 68].forEach((count, i) => {
      body[i] = { ...body[i], text: "word ".repeat(count) };
    });
    expect(articleSlots(body)).toEqual([1, 3, 5]);
  });

  it("measures position by words, not by block count", () => {
    const body = blocks("pppppppppp");
    body[9] = { type: "p", text: "<a href='/x'>word</a> ".repeat(9) };
    expect(articleSlots(body)).toEqual([4, 7, 9]);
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

  it("asks early enough on every published article", () => {
    const words = (body: PostBlock[]) =>
      body
        .map((block) => stripHtml(block.text))
        .join(" ")
        .split(/\s+/)
        .filter(Boolean).length;
    for (const post of journalPostsPublished) {
      const slots = articleSlots(post.body);
      expect(slots).toHaveLength(3);
      [0.3, 0.5, 0.7].forEach((latest, k) => {
        const share = words(post.body.slice(0, slots[k])) / words(post.body);
        expect(share, post.slug).toBeLessThanOrEqual(latest);
      });
    }
  });
});
