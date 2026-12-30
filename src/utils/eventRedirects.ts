import type { EventEntry } from "../data/events";
import { isEventDatePast } from "./eventDate";
import type { DayClock } from "./eventZone";

type EventRedirect = { destination: string; status: 307 | 308 };

/** A show nobody can attend any more: its date has gone or it was called off. */
export function isEndedShow(event: EventEntry, clock?: DayClock): boolean {
  return event.status === "canceled" || isEventDatePast(event, clock);
}

// WHY: visitors are never shown a past or canceled show, so its page sends them
// to the city instead. The record stays in events.ts. 307 and not permanent, so
// a browser does not remember it if the show is put back on.
export function buildEndedShowRedirects(
  events: readonly EventEntry[],
  citySlugs: ReadonlySet<string>,
  clock?: DayClock,
): Record<string, EventRedirect> {
  return Object.fromEntries(
    events
      .filter((e) => isEndedShow(e, clock))
      .map((event) => [
        `/events/${event.slug}`,
        {
          destination:
            event.citySlug && citySlugs.has(event.citySlug)
              ? `/cities/${event.citySlug}`
              : "/tickets",
          status: 307,
        },
      ]),
  );
}

/**
 * Generate direct redirects without renaming a show's permanent slug.
 * `suppressed` are "date to be announced" entries with no page right now
 * because their city has a show booked.
 */
export function buildEventRedirects(
  events: readonly EventEntry[],
  suppressed: readonly EventEntry[] = [],
): Record<string, EventRedirect> {
  const owners = new Map<string, EventEntry>();
  for (const event of events) {
    if (owners.has(event.slug)) {
      throw new Error(`Duplicate event slug: ${event.slug}`);
    }
    owners.set(event.slug, event);
  }

  const redirects: Record<string, EventRedirect> = {};
  for (const event of events) {
    if (!event.citySlug) continue;
    const dates = new Set([
      event.isoDate,
      event.previousDate,
      ...(event.previousDates ?? []),
    ]);
    for (const date of dates) {
      if (!date) continue;
      const alias = `${event.citySlug}-${date}`;
      if (alias === event.slug) continue;
      const owner = owners.get(alias);
      if (owner && owner !== event) {
        throw new Error(`Event alias ${alias} conflicts with ${owner.slug}`);
      }
      owners.set(alias, event);
      for (const prefix of ["/events/", "/api/go/"]) {
        redirects[`${prefix}${alias}`] = {
          destination: `${prefix}${event.slug}`,
          status: 308,
        };
      }
    }
  }
  // WHY: a "date to be announced" page says less than its city page, and no
  // page links to it. Temporary, because the address may earn a show later.
  for (const { slug, citySlug } of suppressed) {
    if (!citySlug) continue;
    redirects[`/events/${slug}`] = {
      destination: `/cities/${citySlug}`,
      status: 307,
    };
  }
  return redirects;
}

/** Match redirect aliases independently of sitemap trailing-slash formatting. */
export function isEventRedirectUrl(
  page: string,
  redirects: Record<string, unknown>,
): boolean {
  return Object.hasOwn(redirects, new URL(page).pathname.replace(/\/+$/, ""));
}
