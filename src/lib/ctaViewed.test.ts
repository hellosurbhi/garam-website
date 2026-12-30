import { afterEach, describe, expect, it, vi } from "vitest";
import { wireCtaViewed } from "./ctaViewed";
import { capture } from "@/lib/analytics";
import { socialEventName } from "./analyticsCapture";

vi.mock("@/lib/analytics", () => ({ capture: vi.fn() }));

describe("wireCtaViewed", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    document.body.innerHTML = "";
  });

  it("counts a block once, when it becomes visible", () => {
    let notify: IntersectionObserverCallback = () => {};
    const unobserve = vi.fn();
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(callback: IntersectionObserverCallback) {
          notify = callback;
        }
        observe() {}
        unobserve = unobserve;
      },
    );
    document.body.innerHTML = '<div data-ph-view="article_email"></div>';
    wireCtaViewed();
    const target = document.querySelector("div")!;

    const entry = (isIntersecting: boolean, intersectionRatio: number) =>
      ({
        isIntersecting,
        intersectionRatio,
        target,
      }) as unknown as IntersectionObserverEntry;
    const fire = (...entries: IntersectionObserverEntry[]) =>
      notify(entries, {} as IntersectionObserver);
    fire(entry(false, 0), entry(true, 0.1));
    expect(capture).not.toHaveBeenCalled();
    fire(entry(true, 0.6), entry(true, 0.4), entry(true, 0.6));

    expect(capture).toHaveBeenCalledExactlyOnceWith("cta_viewed", {
      block: "article_email",
    });
    expect(unobserve).toHaveBeenCalledWith(target);
  });
});

describe("socialEventName", () => {
  it("names YouTube and Instagram clicks and nothing else", () => {
    expect(socialEventName("https://youtu.be/abc")).toBe("youtube_click");
    expect(socialEventName("https://www.youtube.com/@x")).toBe("youtube_click");
    expect(socialEventName("https://instagram.com/x")).toBe("instagram_click");
    expect(socialEventName("https://tiktok.com/@x")).toBeNull();
    expect(socialEventName("not a url")).toBeNull();
  });
});
