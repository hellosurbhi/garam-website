import { describe, it, expect, vi } from "vitest";
import {
  announcedDetails,
  announcedNotifyAttrs,
  buildLiveCityCopy,
  getAnnouncedEventForCity,
  getAnnouncedEventsForCity,
  isAnnouncedEvent,
  isCityLive,
  isPastEvent,
  isStaleCityAnswer,
  isUpcomingEvent,
  resolveCityBadge,
} from "./cityEvents";
import { cities } from "../data/cities";
import type { EventEntry } from "@/data/events";
import { events } from "../data/events";

function makeEvent(overrides: Partial<EventEntry> = {}): EventEntry {
  return {
    date: "Aug 30",
    city: "Washington, DC",
    citySlug: "washington-dc",
    url: "https://www.dccomedyloft.com/shows/378527",
    isoDate: "2026-08-30",
    price: "20",
    ...overrides,
  } as EventEntry;
}

const TODAY = "2026-08-30";

describe("isUpcomingEvent date boundary (drives the CTA state machine)", () => {
  it("includes an event dated today", () => {
    expect(isUpcomingEvent(makeEvent({ isoDate: "2026-08-30" }), TODAY)).toBe(
      true,
    );
  });

  it("includes an event dated tomorrow", () => {
    expect(isUpcomingEvent(makeEvent({ isoDate: "2026-08-31" }), TODAY)).toBe(
      true,
    );
  });

  it("excludes an event dated yesterday (page reverts to no-event state)", () => {
    expect(isUpcomingEvent(makeEvent({ isoDate: "2026-08-29" }), TODAY)).toBe(
      false,
    );
  });

  it("excludes hidden events", () => {
    expect(isUpcomingEvent(makeEvent({ hidden: true }), TODAY)).toBe(false);
  });

  it("excludes canceled events (city page reverts to no-event state)", () => {
    expect(isUpcomingEvent(makeEvent({ status: "canceled" }), TODAY)).toBe(
      false,
    );
  });

  it("excludes events without an isoDate", () => {
    expect(isUpcomingEvent(makeEvent({ isoDate: undefined }), TODAY)).toBe(
      false,
    );
  });

  it("excludes placeholder and empty ticket URLs", () => {
    expect(isUpcomingEvent(makeEvent({ url: "#" }), TODAY)).toBe(false);
    expect(isUpcomingEvent(makeEvent({ url: "" }), TODAY)).toBe(false);
  });

  it("excludes events without a city slug", () => {
    expect(isUpcomingEvent(makeEvent({ citySlug: undefined }), TODAY)).toBe(
      false,
    );
  });

  it("accepts a non-Eventbrite vendor URL (State B still counts as upcoming)", () => {
    expect(
      isUpcomingEvent(
        makeEvent({ url: "https://www.dccomedyloft.com/shows/378527" }),
        TODAY,
      ),
    ).toBe(true);
  });
});

// Fixtures: real venues and real stored city copy, so these tests fail if the
// stored copy ever changes in a way the filter no longer handles.
const NYC_VENUE = {
  name: "The Loft at City Winery NYC",
  addressLocality: "New York",
  addressRegion: "NY",
  addressCountry: "US",
};
const BOSTON_VENUE = {
  name: "City Winery Boston",
  addressLocality: "Boston",
  addressRegion: "MA",
  addressCountry: "US",
};
const EC_VENUE = {
  name: "Elephant & Castle",
  addressLocality: "Boston",
  addressRegion: "MA",
  addressCountry: "US",
};
const FAIGHT_VENUE = {
  name: "Faight Collective",
  addressLocality: "San Francisco",
  addressRegion: "CA",
  addressCountry: "US",
};
const TORONTO_VENUE = {
  name: "Comedy Bar Danforth",
  addressLocality: "Toronto",
  addressRegion: "ON",
  addressCountry: "CA",
};

describe("announced and past share one boundary", () => {
  it("a show dated today is announced and not past", () => {
    const e = makeEvent({ isoDate: TODAY });
    expect(isAnnouncedEvent(e, TODAY)).toBe(true);
    expect(isPastEvent(e, TODAY)).toBe(false);
  });

  it("a show dated yesterday is past and not announced", () => {
    const e = makeEvent({ isoDate: "2026-08-29" });
    expect(isAnnouncedEvent(e, TODAY)).toBe(false);
    expect(isPastEvent(e, TODAY)).toBe(true);
  });

  it("hidden and canceled shows are neither", () => {
    expect(isAnnouncedEvent(makeEvent({ hidden: true }), TODAY)).toBe(false);
    expect(isPastEvent(makeEvent({ hidden: true }), TODAY)).toBe(false);
    expect(isAnnouncedEvent(makeEvent({ status: "canceled" }), TODAY)).toBe(
      false,
    );
  });

  it("a ticket-less announced show counts as announced but not live", () => {
    const e = makeEvent({ url: "", citySlug: "manhattan" });
    expect(isAnnouncedEvent(e, TODAY)).toBe(true);
    expect(isCityLive("manhattan", TODAY, [e])).toBe(false);
  });
});

describe("Toronto goes live from events.ts alone, then reverts", () => {
  const toronto = makeEvent({
    city: "Toronto",
    citySlug: "toronto",
    isoDate: "2027-04-03",
    url: "https://comedybar.ca/shows/garam-masala-dating-show",
    venue: TORONTO_VENUE,
  });

  it("is live and badged while the show is ahead", () => {
    expect(isCityLive("toronto", "2027-01-01", [toronto])).toBe(true);
    expect(resolveCityBadge(cities.toronto, "2027-01-01", [toronto])).toBe(
      "Tickets Available",
    );
  });

  it("builds copy from the event: date, venue and no waitlist wording", () => {
    const copy = buildLiveCityCopy(cities.toronto, "2027-01-01", [toronto]);
    expect(copy).not.toBeNull();
    expect(copy!.metaDescription).toContain("April 3, 2027");
    expect(copy!.metaDescription).toContain("Comedy Bar Danforth");
    const all = copy!.faqItems.map((f) => `${f.q} ${f.a}`).join(" ");
    expect(all).toContain("April 3, 2027");
    expect(all).not.toMatch(/no date confirmed|venue tbd|join the waitlist/i);
  });

  it("reverts the day after the show", () => {
    expect(isCityLive("toronto", "2027-04-04", [toronto])).toBe(false);
    expect(
      buildLiveCityCopy(cities.toronto, "2027-04-04", [toronto]),
    ).toBeNull();
    expect(resolveCityBadge(cities.toronto, "2027-04-04", [toronto])).toBe(
      cities.toronto.badgeLabel,
    );
  });
});

describe("a confirmed show with no ticket link", () => {
  const linkless = makeEvent({
    city: "New York",
    citySlug: "manhattan",
    url: "",
    isoDate: "2027-01-29",
    venue: NYC_VENUE,
  });

  it("is announced for its city until the day passes", () => {
    expect(
      getAnnouncedEventsForCity("manhattan", "2027-01-01", [linkless]),
    ).toEqual([linkless]);
    expect(
      getAnnouncedEventsForCity("manhattan", "2027-01-30", [linkless]),
    ).toEqual([]);
  });

  it("lists soonest first", () => {
    const later = { ...linkless, isoDate: "2027-03-01" };
    expect(
      getAnnouncedEventsForCity("manhattan", "2027-01-01", [later, linkless]),
    ).toEqual([linkless, later]);
  });

  it("states the date without claiming tickets are on sale", () => {
    const copy = buildLiveCityCopy(cities.manhattan, "2027-01-01", [linkless])!;
    const text = copy.faqItems.map((f) => `${f.q} ${f.a}`).join("\n");
    expect(text).toMatch(/January 29, 2027\. Tickets are not on sale yet\./);
    expect(copy.metaDescription).not.toMatch(/get tickets/i);
  });
});

describe("resolveCityBadge never claims tickets that do not exist", () => {
  it("Manhattan's stored 'Tickets Live' becomes Announced when only a ticket-less show exists", () => {
    const e = makeEvent({
      city: "New York",
      citySlug: "manhattan",
      url: "",
      isoDate: "2027-01-29",
      venue: NYC_VENUE,
    });
    expect(resolveCityBadge(cities.manhattan, "2027-01-01", [e])).toBe(
      "Announced",
    );
  });

  it("falls back to Coming Soon with no show at all", () => {
    expect(resolveCityBadge(cities.manhattan, "2027-01-01", [])).toBe(
      "Coming Soon",
    );
  });
});

describe("isStaleCityAnswer (real stored copy against live shows)", () => {
  const liveBoston = makeEvent({
    city: "Boston",
    citySlug: "boston",
    isoDate: "2027-02-12",
    venue: BOSTON_VENUE,
  });
  const allVenues = [
    liveBoston,
    makeEvent({ citySlug: "manhattan", venue: NYC_VENUE }),
    makeEvent({ citySlug: "boston", venue: EC_VENUE }),
    makeEvent({ citySlug: "san-francisco", venue: FAIGHT_VENUE }),
  ];

  it("drops a stale phrase", () => {
    expect(
      isStaleCityAnswer("No date confirmed yet.", liveBoston, allVenues),
    ).toBe(true);
  });

  it("drops a different date, keeps the live date", () => {
    expect(
      isStaleCityAnswer(
        "Thursday, August 13 at Elephant and Castle.",
        liveBoston,
        allVenues,
      ),
    ).toBe(true);
    expect(
      isStaleCityAnswer(
        "Join us February 12 for the show.",
        liveBoston,
        allVenues,
      ),
    ).toBe(false);
  });

  it("a date answer that names the live venue is still dropped when the date differs", () => {
    expect(
      isStaleCityAnswer(
        "August 13 at City Winery Boston.",
        liveBoston,
        allVenues,
      ),
    ).toBe(true);
  });

  it("drops another city's venue, keeps the live venue", () => {
    expect(
      isStaleCityAnswer(
        "Doors open at City Winery NYC.",
        liveBoston,
        allVenues,
      ),
    ).toBe(true);
    expect(
      isStaleCityAnswer(
        "Doors open at City Winery Boston.",
        liveBoston,
        allVenues,
      ),
    ).toBe(false);
  });

  it("matches the venue alias after 'at' (Loft at City Winery NYC)", () => {
    const liveNyc = makeEvent({
      citySlug: "manhattan",
      isoDate: "2027-02-12",
      venue: NYC_VENUE,
    });
    expect(
      isStaleCityAnswer("Doors open at City Winery NYC.", liveNyc, allVenues),
    ).toBe(false);
    expect(
      isStaleCityAnswer(
        "Doors open at City Winery Boston.",
        liveNyc,
        allVenues,
      ),
    ).toBe(true);
  });

  it("drops San Francisco's old venue when another venue is live", () => {
    expect(
      isStaleCityAnswer("It is at Faight Collective.", liveBoston, allVenues),
    ).toBe(true);
  });

  it("keeps a generic answer with no date or venue", () => {
    expect(
      isStaleCityAnswer(
        "Where do South Asian singles in Boston actually meet? Right here.",
        liveBoston,
        allVenues,
      ),
    ).toBe(false);
  });
});

describe("real stored Toronto copy once a show is live", () => {
  it("drops every waitlist-era answer and keeps no stale claim", () => {
    const toronto = cities.toronto;
    const live = events.find((e) => e.citySlug === "toronto")!;
    const copy = buildLiveCityCopy(toronto, "2027-01-01", [live])!;
    const text = copy.faqItems.map((f) => `${f.q} ${f.a}`).join("\n");
    expect(text).not.toMatch(/waitlist|presale|first show|go public/i);
    expect(text).toMatch(/April 3, 2027/);
  });
});

describe("the upcoming cutoff uses the show's own time zone", () => {
  it("keeps a Pacific show upcoming for the whole show day", () => {
    const sf = events.find((e) => e.timezone === "America/Los_Angeles");
    if (!sf) return;
    // 2026-12-27 01:00 UTC is still Dec 26 evening in Los Angeles.
    vi.useFakeTimers();
    vi.setSystemTime(new Date(`${sf.isoDate}T23:59:00-08:00`));
    try {
      expect(isAnnouncedEvent(sf)).toBe(true);
      expect(isPastEvent(sf)).toBe(false);
    } finally {
      vi.useRealTimers();
    }
  });
});

describe("booked show with no ticket link yet", () => {
  const booked = makeEvent({
    citySlug: "dallas",
    city: "Dallas",
    isoDate: "2027-04-11",
    url: "",
    venue: {
      name: "Dallas Comedy Club",
      streetAddress: "3036 Elm St",
      addressLocality: "Dallas",
      addressRegion: "TX",
      postalCode: "75226",
      addressCountry: "US",
    },
  });

  it("announces the date and venue and drops the stale waitlist copy", () => {
    const copy = buildLiveCityCopy(cities.dallas, "2027-01-01", [booked])!;
    expect(copy.metaDescription).toBe(
      "Garam Masala Dating comes to Dallas on April 11, 2027 at Dallas Comedy Club. Sign up to hear when tickets open.",
    );
    expect(copy.faqItems[0].a).toBe(
      "April 11, 2027. Tickets are not on sale yet.",
    );
    expect(copy.faqItems.map((i) => i.a).join(" ")).not.toMatch(
      /no date|waitlist/i,
    );
    expect(resolveCityBadge(cities.dallas, "2027-01-01", [booked])).toBe(
      "Announced",
    );
  });

  it("switches to buying once a link is added", () => {
    const linked = { ...booked, url: "https://example.com/tickets" };
    expect(
      getAnnouncedEventForCity("dallas", "2027-01-01", [linked]),
    ).toBeUndefined();
    expect(announcedNotifyAttrs(linked)).toEqual({});
    expect(resolveCityBadge(cities.dallas, "2027-01-01", [linked])).toBe(
      "Tickets Available",
    );
  });

  it("lists the date, time, venue and address, never the price", () => {
    const timed = { ...booked, startTime: "17:00", price: "15" };
    expect(announcedDetails(timed)).toEqual([
      "Sunday, April 11, 2027",
      "5 PM",
      "Dallas Comedy Club",
      "3036 Elm St, Dallas, TX, 75226",
    ]);
    expect(announcedDetails({ ...timed, endTime: "19:00" })[1]).toBe(
      "5 PM to 7 PM",
    );
    expect(
      announcedDetails({ ...booked, startTime: undefined, venue: undefined }),
    ).toEqual(["Sunday, April 11, 2027"]);
  });

  it("gives the popup the date, city and details", () => {
    expect(announcedNotifyAttrs(booked)).toEqual({
      "data-notify-date": "April 11",
      "data-notify-city-name": "Dallas",
      "data-notify-details": announcedDetails(booked).join("\n"),
    });
    expect(announcedNotifyAttrs({ ...booked, isoDate: undefined })).toEqual({});
  });
});
