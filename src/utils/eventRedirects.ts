import type { EventEntry } from "../data/events";

type EventRedirect = { destination: string; status: 307 | 308 };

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
