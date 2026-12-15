import type { ReactNode } from "react";
import styles from "./AdminDashboard.module.css";
import { useInfiniteList } from "./useInfiniteList";

interface InfiniteGridProps<T> {
  items: readonly T[];
  /** Must return an element with its own `key`. */
  renderItem: (item: T) => ReactNode;
  id?: string;
}

export function InfiniteGrid<T>({
  items,
  renderItem,
  id,
}: InfiniteGridProps<T>) {
  const { visible, hasMore, sentinelRef } = useInfiniteList(items);
  return (
    <>
      <div id={id} className={styles.grid}>
        {visible.map((item) => renderItem(item))}
      </div>
      {hasMore && (
        <div
          ref={sentinelRef}
          className={styles.scrollSentinel}
          aria-hidden="true"
        />
      )}
    </>
  );
}
