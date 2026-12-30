// WHY: relative imports, not the "@/" alias, because astro.config.mjs imports
// this file directly (sitemap priority must use the same "city is live" rule as
// the pages) and Astro's config loader does not apply the alias defined inside
// that same config. If this file stops being imported by astro.config.mjs and
// cities/index.ts, the restriction no longer applies.
import { events, isDisplayable } from "../data/events";
import type { EventEntry } from "../data/events";
import type { CityData } from "../data/cities/types";
import {
  formatDisplayTime,
  formatOnSaleDate,
  longDate,
  monthDay,
  MONTH_NAMES,
  weekdayName,
} from "./eventDate";
import { formatVenueAddress } from "./eventCity";
import { showDay } from "./eventZone";
import { vendorFromUrl } from "../lib/analyticsCapture";

/** True when there is somewhere to buy. "" and "#" both mean no link yet. */
export function hasTicketLink(e: EventEntry): boolean {
  return e.url !== "" && e.url !== "#";
}

/**
 * Everything known about a booked show, one line each: full date, then time,
 * venue and address when stored. Never the ticket price.
 */
export function announcedDetails(e: EventEntry): string[] {
  if (!e.isoDate) return [];
  const time = [e.startTime, e.endTime]
    .filter((t): t is string => !!t)
    .map(formatDisplayTime)
    .join(" to ");
  return [
    `${weekdayName(e.isoDate)}, ${longDate(e.isoDate)}`,
    e.startTime ? time : "",
    e.venue?.name ?? "",
    e.venue ? formatVenueAddress(e.venue) : "",
  ].filter(Boolean);
}

/**
 * Data attributes that make the notify popup show the date and details. Empty
 * for undated, ticketed and future-presale shows, which keep their own wording.
 */
export function announcedNotifyAttrs(e: EventEntry): Record<string, string> {
  const presale = !!e.onSaleAt && Date.parse(e.onSaleAt) > Date.now();
  if (!e.isoDate || hasTicketLink(e) || presale) return {};
  return {
    "data-notify-date": monthDay(e.isoDate),
    "data-notify-city-name": e.city,
    "data-notify-details": announcedDetails(e).join("\n"),
  };
}

/** Soonest booked show in a city that has no ticket link yet. */
export function getAnnouncedEventForCity(
  citySlug: string,
  today?: string,
  eventList: EventEntry[] = events,
): EventEntry | undefined {
  return eventList
    .filter(
      (e) =>
        e.citySlug === citySlug &&
        isAnnouncedEvent(e, today) &&
        !hasTicketLink(e),
    )
    .sort((a, b) => (a.isoDate ?? "").localeCompare(b.isoDate ?? ""))[0];
}

/**
 * An event is "upcoming" for a city when it is displayable (not hidden, not
 * canceled), has an ISO date on or after `today`, a real ticket URL and a
 * city slug. This is the single gate behind the city page CTA state machine:
 * once an event's isoDate falls before today or the show is canceled, it
 * drops out here and the page reverts to the no-event state automatically on
 * the next build. `today` is injectable for tests.
 */
export function isUpcomingEvent(e: EventEntry, today?: string): boolean {
  return (
    isDisplayable(e) &&
    !!e.isoDate &&
    e.isoDate >= showDay(e, today) &&
    hasTicketLink(e) &&
    !!e.citySlug
  );
}

export function getUpcomingEventsForCity(citySlug: string): EventEntry[] {
  return events.filter((e) => isUpcomingEvent(e) && e.citySlug === citySlug);
}

/**
 * Confirmed dates for a city, soonest first, with or without a ticket link. A
 * city page uses this so a booked show is never presented as "no date".
 */
export function getAnnouncedEventsForCity(
  citySlug: string,
  today?: string,
  eventList: EventEntry[] = events,
): EventEntry[] {
  return eventList
    .filter((e) => e.citySlug === citySlug && isAnnouncedEvent(e, today))
    .sort((a, b) => (a.isoDate ?? "").localeCompare(b.isoDate ?? ""));
}

export interface CityPageState {
  /** Every confirmed upcoming show. */
  confirmed: EventEntry[];
  /** Those with a ticket link, sold out and not yet on sale included. */
  ticketed: EventEntry[];
  /** Those with a date and no ticket link. */
  unlinked: EventEntry[];
}

/**
 * Everything a city page branches on. `confirmed` is every dated show, soonest
 * first, so a second date without a ticket link is never hidden behind one
 * that is on sale.
 */
export function resolveCityPageState(
  citySlug: string,
  today?: string,
  eventList: EventEntry[] = events,
): CityPageState {
  const confirmed = getAnnouncedEventsForCity(citySlug, today, eventList);
  return {
    confirmed,
    ticketed: confirmed.filter((e) => isUpcomingEvent(e, today)),
    unlinked: confirmed.filter((e) => !hasTicketLink(e)),
  };
}

/**
 * Unique slugs of cities with at least one upcoming event, ordered by each
 * city's soonest show date. Consumers render these as "tickets on sale"
 * lists, so the order must not depend on how events.ts happens to be
 * arranged. `today` and `eventList` are injectable for tests.
 */
export function citySlugsWithUpcomingEvents(
  today?: string,
  eventList: EventEntry[] = events,
): string[] {
  const upcoming = eventList
    .filter((e) => isUpcomingEvent(e, today))
    .sort((a, b) => (a.isoDate ?? "").localeCompare(b.isoDate ?? ""));
  const slugs = new Set<string>();
  for (const e of upcoming) {
    if (e.citySlug) {
      slugs.add(e.citySlug);
    }
  }
  return [...slugs];
}

/** Announced = displayable and dated today or later; ticket URL not required. */
export function isAnnouncedEvent(e: EventEntry, today?: string): boolean {
  return isDisplayable(e) && !!e.isoDate && e.isoDate >= showDay(e, today);
}

/** Exact complement of isAnnouncedEvent among dated displayable events. */
export function isPastEvent(e: EventEntry, today?: string): boolean {
  return isDisplayable(e) && !!e.isoDate && e.isoDate < showDay(e, today);
}

/** A city is live when events.ts holds an upcoming ticketed show for it. */
export function isCityLive(
  citySlug: string,
  today?: string,
  eventList: EventEntry[] = events,
): boolean {
  return eventList.some(
    (e) => e.citySlug === citySlug && isUpcomingEvent(e, today),
  );
}

/**
 * Hub and summary badge. Live cities read "Tickets Available" and booked ones
 * without a link read "Announced". Otherwise the stored label, except one that
 * claims tickets (nothing is on sale), which becomes "Coming Soon".
 */
export function resolveCityBadge(
  city: Pick<CityData, "slug" | "badgeLabel">,
  today?: string,
  eventList: EventEntry[] = events,
): string {
  if (isCityLive(city.slug, today, eventList)) return "Tickets Available";
  if (getAnnouncedEventForCity(city.slug, today, eventList)) return "Announced";
  return /ticket|upcoming/i.test(city.badgeLabel)
    ? "Coming Soon"
    : city.badgeLabel;
}

// Waitlist-era wording. Any stored answer that says one of these describes a
// city with no show, so it is wrong the moment a show is live. Deliberately
// broad: dropping a good waitlist answer on a live page costs nothing, keeping
// a stale one tells visitors there is no date.
const STALE_PHRASES =
  /waitlist|presale|\btbd\b|no (confirmed )?date|date (is |has )?(not|n't|yet)|not (yet )?(been )?(confirmed|announced)|(first|next) show|first to know|when we (announce|confirm|land)|is coming to|before tickets go public|stay tuned|(announced|listed) with each date/i;

/** Clock times ("7 PM", "7:30 PM") in stored copy go stale when a show moves. */
const CLOCK_TIME = /\b\d{1,2}(:\d{2})?\s?(am|pm)\b/i;

function normalizeVenue(name: string): string {
  return name
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^the /, "");
}

/** Full normalized name plus the part after " at ". Needs 2+ words. */
function venueAliases(name: string): string[] {
  const full = normalizeVenue(name);
  const after = full.includes(" at ") ? full.split(" at ").pop()! : "";
  return [full, after].filter((a) => a.split(" ").length >= 2);
}

function mentionedDates(text: string): Array<{ month: number; day: number }> {
  const out: Array<{ month: number; day: number }> = [];
  const re =
    /\b(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\.?\s+(\d{1,2})\b/gi;
  for (const m of text.matchAll(re)) {
    const month = MONTH_NAMES.findIndex((n) =>
      n.toLowerCase().startsWith(m[1].toLowerCase().slice(0, 3)),
    );
    out.push({ month: month + 1, day: Number(m[2]) });
  }
  return out;
}

/**
 * True when a stored FAQ answer still describes some other show. Ordered,
 * independent checks: stale phrase, then a date other than the live show's,
 * then a venue defined in events.ts other than the live venue (an answer that
 * names the live venue is never dropped for venue reasons).
 */
export function isStaleCityAnswer(
  answer: string,
  live: EventEntry,
  eventList: EventEntry[] = events,
): boolean {
  if (STALE_PHRASES.test(answer) || CLOCK_TIME.test(answer)) return true;
  const [ly, lm, ld] = (live.isoDate ?? "").split("-").map(Number);
  if (mentionedDates(answer).some((d) => d.month !== lm || d.day !== ld)) {
    return true;
  }
  // A year written after a month and day must be the live show's year.
  for (const m of answer.matchAll(
    /\b[A-Za-z]{3,9}\.?\s+\d{1,2},?\s+(20\d{2})\b/g,
  )) {
    if (Number(m[1]) !== ly) return true;
  }
  const text = normalizeVenue(answer);
  const liveAliases = live.venue ? venueAliases(live.venue.name) : [];
  if (liveAliases.some((a) => text.includes(a))) return false;
  return eventList.some(
    (e) =>
      e.venue &&
      e.venue.name !== live.venue?.name &&
      venueAliases(e.venue.name).some((a) => text.includes(a)),
  );
}

/**
 * Meta description and FAQ for a city with a confirmed show, built from the
 * event so the stored waitlist-era copy never contradicts it. A show with a
 * ticket link wins over one without. Stored copy is only filtered at render
 * time, never edited. Returns null when no show is announced.
 */
export function buildLiveCityCopy(
  city: CityData,
  today?: string,
  eventList: EventEntry[] = events,
): {
  metaDescription: string;
  faqItems: Array<{ q: string; a: string }>;
} | null {
  const announced = getAnnouncedEventsForCity(city.slug, today, eventList);
  const live = announced.find((e) => isUpcomingEvent(e, today)) ?? announced[0];
  if (!live?.isoDate) return null;
  const when = longDate(live.isoDate);
  const venue = live.venue?.name;
  const soon = live.onSaleAt && Date.parse(live.onSaleAt) > Date.now();
  const linked = hasTicketLink(live);
  const saleLine = live.soldOut
    ? "This show is sold out."
    : !linked && !soon
      ? "Tickets are not on sale yet."
      : soon
        ? `Tickets go on sale ${formatOnSaleDate(live.onSaleAt!, live.timezone)}.`
        : `<a href="/api/go/${live.slug}" target="_blank" rel="noopener" data-go-ticket data-event-slug="${live.slug}" data-event-vendor="${vendorFromUrl(live.url)}" data-event-city="${city.displayName}" data-event-date="${live.isoDate}" data-cta-position="city_faq" data-cta-text="Tickets are on sale now">Tickets are on sale now</a>.`;
  const where = venue
    ? [venue, live.venue?.streetAddress].filter(Boolean).join(", ")
    : `${city.displayName}`;
  const at = venue ? ` at ${venue}` : "";
  const invite = linked
    ? "Get tickets to the live comedy dating show."
    : "Sign up to hear when tickets open.";
  const generatedMeta = `Garam Masala Dating ${linked ? "is live in" : "comes to"} ${city.displayName} on ${when}${at}. ${invite}`;
  // Hand-written meta that is still true stays untouched.
  const metaDescription = isStaleCityAnswer(
    city.metaDescription,
    live,
    eventList,
  )
    ? generatedMeta
    : city.metaDescription;
  const whenQuestion = /^when (is|will)\b/i;
  const kept = (city.faqItems ?? [])
    .filter(
      (item) =>
        !isStaleCityAnswer(item.a, live, eventList) &&
        !isStaleCityAnswer(item.q, live, eventList),
    )
    // A stored "when" answer that names no date gets the booked one first.
    .map((item) =>
      whenQuestion.test(item.q) && !item.a.includes(monthDay(live.isoDate!))
        ? { q: item.q, a: `${when}. ${saleLine} ${item.a}` }
        : item,
    );
  // A kept stored when/where question already answers it: do not duplicate.
  const answers = (re: RegExp) => kept.some((i) => re.test(i.q));
  const faqItems = [
    ...(answers(whenQuestion)
      ? []
      : [
          {
            q: `When is Garam Masala Dating in ${city.displayName}?`,
            a: `${when}. ${saleLine}`,
          },
        ]),
    ...(answers(/^where (is|will|are)\b/i)
      ? []
      : [{ q: `Where is the ${city.displayName} show?`, a: `${where}.` }]),
    ...kept,
  ];
  return { metaDescription, faqItems };
}
