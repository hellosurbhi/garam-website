import type { JournalFaq, JournalPost } from "@/data/journal/types";
import { stripHtml } from "@/utils/stripHtml";

type FaqSource = Pick<JournalPost, "body" | "faqs">;

export interface ResolvedFaqs {
  /** FAQs the body does not already answer: render these after the article. */
  extra: JournalFaq[];
  /** Every FAQ, with the answer a reader actually sees: use for FAQPage markup. */
  all: JournalFaq[];
}

function normalize(text: string): string {
  return stripHtml(text)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function answerUnderHeading(
  body: JournalPost["body"],
  question: string,
): string | null {
  const wanted = normalize(question);
  const start = body.findIndex(
    (block) => block.type !== "p" && normalize(block.text) === wanted,
  );
  if (start === -1) return null;
  const rest = body.slice(start + 1);
  const end = rest.findIndex((block) => block.type !== "p");
  const paragraphs = end === -1 ? rest : rest.slice(0, end);
  return paragraphs.length
    ? paragraphs.map((block) => block.text).join(" ")
    : null;
}

/**
 * WHY: many older articles repeat an FAQ question as a body heading. Printing
 * `faqs` as is showed those questions twice, sometimes with two different
 * answers. The body wins, and the markup quotes the body so it matches the page.
 */
export function resolveFaqs({ body, faqs = [] }: FaqSource): ResolvedFaqs {
  const extra: JournalFaq[] = [];
  const all = faqs.map((faq) => {
    const answer = answerUnderHeading(body, faq.q);
    if (answer === null) {
      extra.push(faq);
      return faq;
    }
    return { q: faq.q, a: answer };
  });
  return { extra, all };
}
