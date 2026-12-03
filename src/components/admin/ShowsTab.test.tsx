import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen } from "@testing-library/react";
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
    expect(screen.getByText(/Sun, Dec 6, 2026/)).toBeTruthy();
    expect(screen.getByText(/Sat, Oct 24, 2026/)).toBeTruthy();
  });

  it("keeps canceled shows visible and labeled", () => {
    render(<ShowsTab />);
    expect(screen.getAllByText("Canceled").length).toBeGreaterThan(0);
  });
});
