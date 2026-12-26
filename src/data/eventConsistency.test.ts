// Guardrail: events.ts is the single source of truth for every show surface.
// If one of these fails, a show was added or edited in a way that would leave
// a page, badge, summary file or ad value stale. Fix the event (or see
// docs/ADDING-A-SHOW.md), never the test.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { events } from "./events";
import { cities } from "./cities";
import {
  buildLiveCityCopy,
  isAnnouncedEvent,
  isCityLive,
  isUpcomingEvent,
} from "../utils/cityEvents";
import { getEventCurrency, getEventZone } from "../utils/eventZone";

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];
const FULL_MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const TODAY = new Date().toISOString().slice(0, 10);

// Only announced shows are asserted: past, hidden and canceled records are
// permanent history and are allowed to be incomplete or outdated.
const announced = events.filter((e) => isAnnouncedEvent(e, TODAY));
const label = (e: (typeof events)[number]) => `${e.city} ${e.isoDate}`;

const EASTERN_REGIONS = new Set([
  "NY",
  "NJ",
  "CT",
  "MA",
  "PA",
  "DC",
  "MD",
  "VA",
  "GA",
  "FL",
  "NC",
  "SC",
  "OH",
  "MI",
  "RI",
  "VT",
  "NH",
  "ME",
  "DE",
  "WV",
  "ON",
  "QC",
]);

describe("every announced show is complete", () => {
  it.each(announced.map((e) => [label(e), e] as const))(
    "%s has a city, venue and valid ticket setup",
    (_name, e) => {
      expect(e.citySlug, "citySlug missing").toBeTruthy();
      expect(
        cities[e.citySlug!],
        `no city file for ${e.citySlug}`,
      ).toBeTruthy();
      expect(e.venue, "venue missing").toBeTruthy();
      if (e.ticketSource === "none") {
        expect(e.url).toBe("");
        return;
      }
      expect(e.url, "ticket url missing (use ticketSource: none)").toMatch(
        /^https:\/\//,
      );
      const host = new URL(e.url).hostname;
      const onEventbrite = /(^|\.)eventbrite\./.test(host);
      if (e.ticketSource === "other-platform") expect(onEventbrite).toBe(false);
      else
        expect(onEventbrite, "ticketSource must match the url host").toBe(true);
      expect(isCityLive(e.citySlug!, TODAY)).toBe(true);
    },
  );

  it.each(announced.map((e) => [label(e), e] as const))(
    "%s has a currency and zone that match its venue",
    (_name, e) => {
      if (e.venue?.addressCountry === "CA") {
        expect(getEventCurrency(e)).toBe("CAD");
      }
      if (e.venue && !EASTERN_REGIONS.has(e.venue.addressRegion)) {
        expect(e.timezone, "non-Eastern venue needs a timezone").toBeTruthy();
      }
      // Throws RangeError on an invalid IANA zone.
      expect(
        () => new Intl.DateTimeFormat("en", { timeZone: getEventZone(e) }),
      ).not.toThrow();
      expect(e.startTime, "startTime is required").toBeTruthy();
      expect(e.endTime, "endTime is required").toBeTruthy();
    },
  );
});

describe("slugs and history", () => {
  it("every event slug is unique across all events", () => {
    const seen = new Set<string>();
    for (const e of events) {
      expect(seen.has(e.slug), `duplicate slug ${e.slug}`).toBe(false);
      seen.add(e.slug);
    }
  });

  it("every upcoming ticketed show is recorded in EVENTS-HISTORY.md", () => {
    const lines = readFileSync(
      resolve(process.cwd(), "EVENTS-HISTORY.md"),
      "utf8",
    ).split("\n");
    for (const e of events.filter((x) => isUpcomingEvent(x, TODAY))) {
      const [, m, d] = e.isoDate!.split("-").map(Number);
      // History lines write dates as "Apr 3" or "April 3"; older lines vary.
      const stamps = [MONTHS[m - 1], FULL_MONTHS[m - 1]].map(
        (mon) => `${mon} ${d}`,
      );
      expect(
        lines.some(
          (l) =>
            l.includes(e.city) &&
            stamps.some((s) => new RegExp(`\\b${s}\\b`).test(l)),
        ),
        `EVENTS-HISTORY.md needs a line naming "${e.city}" and "${stamps[0]}"`,
      ).toBe(true);
    }
  });
});

describe("a live city never shows copy about some other show", () => {
  const liveSlugs = Object.keys(cities).filter((s) => isCityLive(s, TODAY));

  it.each(liveSlugs)(
    "%s generated FAQ and meta match its live show",
    (slug) => {
      const live = events
        .filter((e) => e.citySlug === slug && isUpcomingEvent(e, TODAY))
        .sort((a, b) => a.isoDate!.localeCompare(b.isoDate!))[0];
      const copy = buildLiveCityCopy(cities[slug], TODAY)!;
      const text = [
        copy.metaDescription,
        ...copy.faqItems.map((f) => `${f.q} ${f.a}`),
      ].join("\n");
      // Independent of the filter's own regex on purpose: a broader net so a
      // new stale phrasing in stored copy fails here instead of shipping.
      expect(text).not.toMatch(
        /waitlist|presale|\btbd\b|no (confirmed )?date|not (yet )?(been )?(confirmed|announced)|first show|first to know|when we (announce|confirm)/i,
      );
      const [, m, d] = live.isoDate!.split("-").map(Number);
      const month = new Date(Date.UTC(2000, m - 1, 1)).toLocaleString("en-US", {
        month: "long",
        timeZone: "UTC",
      });
      const others = [
        ...text.matchAll(
          /\b(January|February|March|April|May|June|July|August|September|October|November|December) (\d{1,2})\b/g,
        ),
      ].filter((x) => !(x[1] === month && Number(x[2]) === d));
      expect(others.map((x) => x[0])).toEqual([]);
      for (const other of events) {
        if (other.venue && other.venue.name !== live.venue?.name) {
          expect(text).not.toContain(other.venue.name);
        }
      }
    },
  );
});
