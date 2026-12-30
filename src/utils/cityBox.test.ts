import { describe, expect, it } from "vitest";
import { getOnSaleEvents, resolveCityBox } from "./cityBox";
import { events, type EventEntry } from "@/data/events";

const show = (over: Partial<EventEntry>): EventEntry => ({
  ...events[0],
  isoDate: "2027-04-11",
  url: "https://example.com/tickets",
  soldOut: false,
  onSaleAt: undefined,
  ...over,
});
const state = (ticketed: EventEntry[], unlinked: EventEntry[] = []) => ({
  confirmed: [...ticketed, ...unlinked],
  ticketed,
  unlinked,
});
const later = "2099-01-05T12:00:00-05:00";

describe("resolveCityBox", () => {
  it("asks for a date when nothing is booked", () => {
    const box = resolveCityBox("Austin", state([]));
    expect(box.heading).toBe("Want the show in Austin?");
    expect(box.source).toBe("city_no_date");
    expect(box.done).toBe("Got it. We'll email you when Austin has a date.");
  });

  it("leads with the date of a booked show with no link", () => {
    const booked = show({ url: "" });
    const box = resolveCityBox("Dallas", state([], [booked]));
    expect(box.heading).toBe("Next Dallas show: Sunday, April 11");
    expect(box.button).toBe("Email Me the Link");
    expect(box.showHref).toBe(`/events/${booked.slug}`);
    expect(box.details?.length).toBeGreaterThan(0);
  });

  it("lists a second booked date inside the same box", () => {
    const first = show({ url: "" });
    const second = show({ url: "", isoDate: "2027-05-09" });
    const box = resolveCityBox("Dallas", state([], [first, second]));
    expect(box.details?.join(" ")).toContain("May 9");
  });

  it("names the date someone might miss", () => {
    const box = resolveCityBox("Boston", state([show({})]));
    expect(box.heading).toBe("Can't make April 11?");
    expect(box.button).toBe("Keep Me Posted");
  });

  it("speaks of dates when several are on sale", () => {
    const box = resolveCityBox(
      "Boston",
      state([show({}), show({ isoDate: "2027-05-09" })]),
    );
    expect(box.heading).toBe("Can't make these dates?");
  });

  it("waits for the earliest opening, not the first show's", () => {
    const box = resolveCityBox(
      "Boston",
      state([
        show({ onSaleAt: "2099-01-10T12:00:00Z" }),
        show({ isoDate: "2027-05-09", onSaleAt: "2099-01-02T12:00:00Z" }),
      ]),
    );
    expect(box.opened?.at).toBe("2099-01-02T12:00:00Z");
    expect(box.opened?.heading).toBe("Can't make May 9?");
  });

  it("speaks of several dates when sales open together or join a live show", () => {
    const at = "2099-01-02T12:00:00Z";
    const pair = [
      show({ onSaleAt: at }),
      show({ isoDate: "2027-05-09", onSaleAt: at }),
    ];
    const several = resolveCityBox("Boston", state([show({}), show({})]));
    expect(resolveCityBox("Boston", state(pair)).opened?.heading).toBe(
      several.heading,
    );
    const mixed = resolveCityBox("Boston", state([show({}), pair[1]]));
    expect(mixed.heading).toBe("Can't make April 11?");
    expect(mixed.opened?.heading).toBe(several.heading);
  });

  it("says when tickets go on sale before they do", () => {
    const early = show({ onSaleAt: later });
    expect(getOnSaleEvents([early])).toEqual([]);
    expect(resolveCityBox("Boston", state([early])).heading).toMatch(
      "Want the Boston ticket link?",
    );
  });

  it("says a show is sold out", () => {
    const full = show({ soldOut: true });
    expect(getOnSaleEvents([full])).toEqual([]);
    expect(resolveCityBox("Boston", state([full])).heading).toBe(
      "Sold out. Want the next one?",
    );
  });

  it("names a later booked date when the ticketed show is sold out", () => {
    const booked = show({ isoDate: "2099-03-06", url: undefined });
    const box = resolveCityBox("Boston", {
      ...state([show({ soldOut: true })]),
      unlinked: [booked],
    });
    expect(box.source).toBe("city_announced");
    expect(box.heading).toBe("Next Boston show: Friday, March 6");
    expect(box.details).toBeUndefined();
  });
});
