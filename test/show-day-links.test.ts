import { describe, it, expect } from "vitest";
import { events } from "@/data/events";
import type { EventEntry } from "@/data/events";
import { isEventDatePast } from "@/utils/eventDate";
import { buildTicketUrl, utmOptOut } from "@/utils/eventUrl";
import { showDay, DEFAULT_EVENT_ZONE } from "@/utils/eventZone";
import {
  forwardUtmsToVendorAnchor,
  preserveUtmsOnInternalLinks,
} from "@/utils/utmForwarding";

const show = { date: "Dec 26", isoDate: "2026-12-26" };
const pacific = { ...show, timezone: "America/Los_Angeles" };
const PARTNER = "https://www.eventbrite.com/e/1?aff=oddtdtcreator";
const OWN = "https://www.eventbrite.com/e/2";

function link(
  ticketSource: EventEntry["ticketSource"],
  url: string,
): Pick<EventEntry, "url" | "ticketSource"> {
  return { ticketSource, url };
}

describe("a show is past only once its own local day ends", () => {
  it.each(["16:00", "20:00", "23:59"])(
    "keeps a Pacific show live at %s on show day",
    (time) => {
      const now = new Date(`2026-12-26T${time}:00-08:00`);
      expect(isEventDatePast(pacific, now)).toBe(false);
    },
  );

  it("keeps an Eastern show live at 7:30 PM on show day", () => {
    const now = new Date("2026-12-26T19:30:00-05:00");
    expect(isEventDatePast(show, now)).toBe(false);
  });

  it("marks it past on the next local day", () => {
    const now = new Date("2026-12-27T00:01:00-08:00");
    expect(isEventDatePast(pacific, now)).toBe(true);
    expect(showDay(pacific, now)).toBe("2026-12-27");
  });

  // Without a timezone a western show would be judged by the Eastern default.
  it("gives every upcoming show outside Eastern states a timezone", () => {
    const western = ["CA", "WA", "OR", "NV", "IL", "TX", "CO", "AZ", "BC"];
    // Fixed clock: with the real one the check empties as these shows pass.
    const audited = new Date("2026-12-26T12:00:00Z");
    const missing = events.filter(
      (e) =>
        e.isoDate &&
        e.isoDate >= showDay(e, audited) &&
        western.includes(e.stateAbbr) &&
        (e.timezone ?? DEFAULT_EVENT_ZONE) === DEFAULT_EVENT_ZONE,
    );
    expect(missing.map((e) => e.slug)).toEqual([]);
  });
});

describe("ticket link labels", () => {
  const visitor = { utmSource: "ig", utmMedium: "social" };

  it.each(["their-eventbrite", "other-platform"] as const)(
    "leaves a %s link exactly as stored",
    (source) => {
      expect(buildTicketUrl(link(source, PARTNER), visitor)).toBe(PARTNER);
      expect(utmOptOut({ ticketSource: source })).toBe("true");
    },
  );

  it("adds only aff to our own show when the visitor has no UTMs", () => {
    expect(buildTicketUrl(link("our-eventbrite", OWN), {})).toBe(
      `${OWN}?aff=garamsite`,
    );
  });

  it("passes the visitor's UTMs through on our own show", () => {
    const url = new URL(buildTicketUrl(link("our-eventbrite", OWN), visitor));
    expect(url.searchParams.get("utm_source")).toBe("ig");
    expect(utmOptOut({ ticketSource: "our-eventbrite" })).toBeUndefined();
  });

  it("does not label an anchor that opted out", () => {
    const anchor = document.createElement("a");
    anchor.href = PARTNER;
    anchor.dataset.noUtmForward = "true";
    forwardUtmsToVendorAnchor(anchor, visitor);
    expect(anchor.href).toBe(PARTNER);
    delete anchor.dataset.noUtmForward;
    forwardUtmsToVendorAnchor(anchor, visitor);
    expect(anchor.href).toContain("utm_source=ig");
  });

  it("carries visitor labels on to /api/go and no other api route", () => {
    sessionStorage.setItem("gmd-utm-source", "ig");
    document.body.innerHTML =
      '<a id="go" href="/api/go/show">A</a><a id="api" href="/api/other">B</a>';
    preserveUtmsOnInternalLinks();
    const href = (id: string): string =>
      document.getElementById(id)?.getAttribute("href") ?? "";
    expect(href("go")).toContain("utm_source=ig");
    expect(href("api")).toBe("/api/other");
    sessionStorage.clear();
    document.body.innerHTML = "";
  });
});
