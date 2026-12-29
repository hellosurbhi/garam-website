import { describe, expect, it } from "vitest";
import { journalPosts } from "@/data/journal";
import { resolveFaqs } from "./journalFaqs";

describe("resolveFaqs", () => {
  const body = [
    { type: "h2" as const, text: "Is it free?" },
    { type: "p" as const, text: "Yes." },
    { type: "p" as const, text: "Always." },
    { type: "h2" as const, text: "Next" },
  ];

  it("answers from the body and drops the repeat", () => {
    const { extra, all } = resolveFaqs({
      body,
      faqs: [
        { q: "Is it free?", a: "Sometimes." },
        { q: "Is it safe?", a: "Mostly." },
      ],
    });
    expect(extra).toEqual([{ q: "Is it safe?", a: "Mostly." }]);
    expect(all[0]).toEqual({ q: "Is it free?", a: "Yes. Always." });
  });

  it("keeps a question whose heading has no paragraph under it", () => {
    const faqs = [{ q: "Next", a: "Soon." }];
    expect(resolveFaqs({ body, faqs }).extra).toEqual(faqs);
  });

  it("never repeats a body heading in any article", () => {
    const repeats = journalPosts.flatMap((post) => {
      const headings = new Set(
        post.body
          .filter(
            (block, i) => block.type !== "p" && post.body[i + 1]?.type === "p",
          )
          .map((block) => block.text.toLowerCase()),
      );
      return resolveFaqs(post)
        .extra.filter(({ q }) => headings.has(q.toLowerCase()))
        .map(({ q }) => `${post.slug}: ${q}`);
    });
    expect(repeats).toEqual([]);
  });
});
