import { capture } from "@/lib/analytics";

/**
 * Fire `cta_viewed` once for each `[data-ph-view]` block that scrolls into
 * view, so clicks on a block can be read against how often it was seen.
 */
export function wireCtaViewed(root: ParentNode = document): void {
  if (typeof IntersectionObserver === "undefined") return;
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const block = entry.target as HTMLElement;
        observer.unobserve(block);
        capture("cta_viewed", { block: block.dataset.phView });
      }
    },
    { threshold: 0.5 },
  );
  root
    .querySelectorAll<HTMLElement>("[data-ph-view]")
    .forEach((block) => observer.observe(block));
}
