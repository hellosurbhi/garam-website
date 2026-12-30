import { capture } from "@/lib/analytics";

/**
 * Fire `cta_viewed` once for each `[data-ph-view]` block that scrolls into
 * view, so clicks on a block can be read against how often it was seen.
 */
export function wireCtaViewed(root: ParentNode = document): void {
  if (typeof IntersectionObserver === "undefined") return;
  // One batch can hold several entries for a block already unobserved.
  const seen = new WeakSet<Element>();
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        // WHY: isIntersecting turns true as soon as an edge touches the
        // viewport, before the 50% threshold, so the ratio is checked too.
        if (!entry.isIntersecting || entry.intersectionRatio < 0.5) continue;
        if (seen.has(entry.target)) continue;
        seen.add(entry.target);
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
