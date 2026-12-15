import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { InfiniteGrid } from "./InfiniteGrid";
import { INFINITE_BATCH } from "./useInfiniteList";

interface Row {
  id: string;
}
const rows = (n: number): Row[] =>
  Array.from({ length: n }, (_, i) => ({ id: `row-${i}` }));
const renderRow = (row: Row) => (
  <div key={row.id} data-testid="row">
    {row.id}
  </div>
);

type ObserverCallback = (entries: { isIntersecting: boolean }[]) => void;
let trigger: ObserverCallback | null = null;

function stubObserver() {
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(cb: ObserverCallback) {
        trigger = cb;
      }
      observe() {}
      disconnect() {}
    },
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
  trigger = null;
});

describe("InfiniteGrid", () => {
  it("renders only the first batch, then more each time the sentinel is reached", () => {
    stubObserver();
    render(<InfiniteGrid items={rows(60)} renderItem={renderRow} />);
    expect(screen.getAllByTestId("row")).toHaveLength(INFINITE_BATCH);

    act(() => trigger?.([{ isIntersecting: true }]));
    expect(screen.getAllByTestId("row")).toHaveLength(INFINITE_BATCH * 2);

    act(() => trigger?.([{ isIntersecting: true }]));
    expect(screen.getAllByTestId("row")).toHaveLength(60);
  });

  it("keeps loading while the sentinel stays on screen (a tall monitor)", () => {
    // A real observer reports its initial state when it starts watching. This
    // one reports "visible" every time, so the list only fills if a fresh
    // observer is created after each batch; without `count` in the hook's
    // effect dependencies it would stop after the second batch.
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        private readonly cb: ObserverCallback;
        constructor(cb: ObserverCallback) {
          this.cb = cb;
        }
        observe() {
          this.cb([{ isIntersecting: true }]);
        }
        disconnect() {}
      },
    );
    render(<InfiniteGrid items={rows(100)} renderItem={renderRow} />);
    expect(screen.getAllByTestId("row")).toHaveLength(100);
  });

  it("does not load more while the sentinel is off screen", () => {
    stubObserver();
    render(<InfiniteGrid items={rows(60)} renderItem={renderRow} />);
    act(() => trigger?.([{ isIntersecting: false }]));
    expect(screen.getAllByTestId("row")).toHaveLength(INFINITE_BATCH);
  });

  it("renders everything and no sentinel when the whole list fits in one batch", () => {
    stubObserver();
    const { container } = render(
      <InfiniteGrid items={rows(5)} renderItem={renderRow} />,
    );
    expect(screen.getAllByTestId("row")).toHaveLength(5);
    expect(container.querySelector('[aria-hidden="true"]')).toBeNull();
  });

  it("shows every row when the browser has no IntersectionObserver", () => {
    vi.stubGlobal("IntersectionObserver", undefined);
    render(<InfiniteGrid items={rows(60)} renderItem={renderRow} />);
    expect(screen.getAllByTestId("row")).toHaveLength(60);
  });
});
