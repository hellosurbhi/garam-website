import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, within } from "@testing-library/react";
import ShowsTab from "./ShowsTab";

describe("ShowsTab", () => {
  afterEach(() => vi.useRealTimers());

  it("splits shows into upcoming and past by today's date", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 1, 12));
    render(<ShowsTab />);
    expect(
      screen.getByRole("heading", { name: /Upcoming shows/ }),
    ).toBeTruthy();
    expect(screen.getByRole("heading", { name: /Past shows/ })).toBeTruthy();
    const upcoming = screen
      .getByRole("heading", { name: /Upcoming shows/ })
      .closest("section") as HTMLElement;
    const past = screen
      .getByRole("heading", { name: /Past shows/ })
      .closest("section") as HTMLElement;
    expect(within(upcoming).getByText(/Sun, Dec 6, 2026/)).toBeTruthy();
    expect(within(upcoming).queryByText(/Sat, Oct 24, 2026/)).toBeNull();
    expect(within(past).getByText(/Sat, Oct 24, 2026/)).toBeTruthy();
    expect(within(past).queryByText(/Sun, Dec 6, 2026/)).toBeNull();
  });

  it("keeps canceled shows visible and labeled", () => {
    render(<ShowsTab />);
    expect(screen.getAllByText("Canceled").length).toBeGreaterThan(0);
  });
});
