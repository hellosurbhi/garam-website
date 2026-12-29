import { useEffect, useState } from "react";

export const INFINITE_BATCH = 24;

/**
 * Progressive rendering for a list that is already fully in memory: shows the
 * first `batch` items and reveals `batch` more each time the sentinel element
 * scrolls near the viewport.
 *
 * WHY the whole list stays loaded and only rendering is windowed: the admin
 * needs real counts, search, filters and section jump links over every
 * applicant. Paging the Firestore query (the old "Load more") hid applicants
 * past 50 from all of those. Loading all ~150 records is cheap; mounting 150
 * photo cards at once is what this avoids.
 * WHY `count` is an effect dependency: an observer only reports changes, so if
 * the sentinel is still on screen after a batch renders (tall monitor), the
 * old observer would never fire again. A fresh observer reports its initial
 * state, which keeps loading until the sentinel is pushed off screen.
 * WHY everything renders when IntersectionObserver is missing: without it the
 * sentinel could never trigger, and hiding applicants is the bug this fixes.
 */
export function useInfiniteList<T>(
  items: readonly T[],
  batch = INFINITE_BATCH,
) {
  const [count, setCount] = useState(batch);
  const [sentinel, setSentinel] = useState<Element | null>(null);
  const canObserve = typeof IntersectionObserver !== "undefined";
  const visible = canObserve ? items.slice(0, count) : items;
  const hasMore = canObserve && count < items.length;

  useEffect(() => {
    if (!sentinel || !hasMore) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setCount((c) => c + batch);
        }
      },
      { rootMargin: "400px" },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [sentinel, hasMore, count, batch]);

  return { visible, hasMore, sentinelRef: setSentinel };
}
