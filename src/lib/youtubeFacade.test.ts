import { beforeEach, describe, expect, it, vi } from "vitest";

const trackLeadEvent = vi.fn();

vi.mock("@/lib/analytics", () => ({ trackLeadEvent }));

const { wireYouTubeFacades } = await import("@/lib/youtubeFacade");

describe("wireYouTubeFacades", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    document.body.innerHTML =
      '<button data-youtube-id="abc123" data-youtube-title="Clip">Play</button>';
    wireYouTubeFacades();
  });

  it("loads no player until the thumbnail is tapped", () => {
    expect(document.querySelector("iframe")).toBeNull();
    expect(trackLeadEvent).not.toHaveBeenCalled();
  });

  it("swaps in the player and counts one play on tap", () => {
    document.querySelector("button")?.click();

    const iframe = document.querySelector("iframe");
    expect(iframe?.src).toBe(
      "https://www.youtube-nocookie.com/embed/abc123?rel=0&autoplay=1",
    );
    expect(iframe?.title).toBe("Clip");
    expect(document.querySelector("button")).toBeNull();
    expect(trackLeadEvent).toHaveBeenCalledExactlyOnceWith("video_played", {
      video_id: "abc123",
      page: window.location.pathname,
    });
  });
});
