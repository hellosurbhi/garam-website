// WHY: relative imports, not the "@/" alias, because astro.config.mjs imports
// this file directly (sitemap priority must use the same "city is live" rule as
// the pages) and Astro's config loader does not apply the alias defined inside
// that same config. If this file stops being imported by astro.config.mjs and
// cities/index.ts, the restriction no longer applies.
import { events, isDisplayable } from "../data/events";
import type { EventEntry } from "../data/events";
import type { CityData } from "../data/cities/types";
import { formatOnSaleDate } from "./eventDate";
import { showDay } from "./eventZone";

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
    e.url !== "#" &&
    e.url !== "" &&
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
 * Hub and summary badge. Live cities read "Tickets Available". Otherwise the
 * stored label, except one that claims tickets (nothing is on sale), which
 * becomes "Announced" when a ticket-less show exists and "Coming Soon" if not.
 */
export function resolveCityBadge(
  city: Pick<CityData, "slug" | "badgeLabel">,
  today?: string,
  eventList: EventEntry[] = events,
): string {
  if (isCityLive(city.slug, today, eventList)) return "Tickets Available";
  if (!/ticket|upcoming/i.test(city.badgeLabel)) return city.badgeLabel;
  const announced = eventList.some(
    (e) => e.citySlug === city.slug && isAnnouncedEvent(e, today),
  );
  return announced ? "Announced" : "Coming Soon";
}

const MONTHS = [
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

// Waitlist-era wording. Any stored answer that says one of these describes a
// city with no show, so it is wrong the moment a show is live. Deliberately
// broad: dropping a good waitlist answer on a live page costs nothing, keeping
// a stale one tells visitors there is no date.
const STALE_PHRASES =
  /waitlist|presale|\btbd\b|no (confirmed )?date|date (is |has )?(not|n't|yet)|not (yet )?(been )?(confirmed|announced)|(first|next) show|first to know|when we (announce|confirm|land)|is coming to|before tickets go public|stay tuned/i;

/** Clock times ("7 PM", "7:30 PM") in stored copy go stale when a show moves. */
const CLOCK_TIME = /\b\d{1,2}(:\d{2})?\s?(am|pm)\b/i;

/** "April 3, 2027" from an ISO date, with no timezone math. */
function longDate(isoDate: string): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  return `${MONTHS[m - 1]} ${d}, ${y}`;
}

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
    const month = MONTHS.findIndex((n) =>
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
  const ticketed = announced.find((e) => isUpcomingEvent(e, today));
  const live = ticketed ?? announced[0];
  if (!live?.isoDate) return null;
  const when = longDate(live.isoDate);
  const venue = live.venue?.name;
  const soon = live.onSaleAt && Date.parse(live.onSaleAt) > Date.now();
  const saleLine = live.soldOut
    ? "This show is sold out."
    : !ticketed
      ? "Tickets are not on sale yet."
      : soon
        ? `Tickets go on sale ${formatOnSaleDate(live.onSaleAt!, live.timezone)}.`
        : "Tickets are on sale now.";
  const where = venue
    ? [venue, live.venue?.streetAddress].filter(Boolean).join(", ")
    : `${city.displayName}`;
  const at = venue ? ` at ${venue}` : "";
  const invite = ticketed
    ? "Get tickets to the live comedy dating show."
    : "Sign up to hear when tickets open.";
  const generatedMeta = `Garam Masala Dating is live in ${city.displayName} on ${when}${at}. ${invite}`;
  // Hand-written meta that is still true stays untouched.
  const metaDescription = isStaleCityAnswer(
    city.metaDescription,
    live,
    eventList,
  )
    ? generatedMeta
    : city.metaDescription;
  const kept = (city.faqItems ?? []).filter(
    (item) =>
      !isStaleCityAnswer(item.a, live, eventList) &&
      !isStaleCityAnswer(item.q, live, eventList),
  );
  // A kept stored when/where question already answers it: do not duplicate.
  const answers = (re: RegExp) => kept.some((i) => re.test(i.q));
  const faqItems = [
    ...(answers(/^when (is|will)\b/i)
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
