import { isDisplayable } from "@/data/events";
import type { EventEntry } from "@/data/events";

export function isDatedUpcoming(e: EventEntry, todayISO: string): boolean {
  return isDisplayable(e) && !!e.isoDate && e.isoDate >= todayISO;
}

export function getUpcomingDated(
  events: EventEntry[],
  todayISO: string,
): EventEntry[] {
  return events
    .filter((e) => isDatedUpcoming(e, todayISO))
    .sort((a, b) => a.isoDate!.localeCompare(b.isoDate!));
}

/** A checkout must be open now, not sold out or awaiting its on-sale time. */
export function hasPurchasableTickets(
  event: EventEntry,
  now = new Date(),
): boolean {
  return (
    isDisplayable(event) &&
    Boolean(event.url && event.url !== "#") &&
    !event.soldOut &&
    (!event.onSaleAt || Date.parse(event.onSaleAt) <= now.getTime())
  );
}

/** Shows with an open checkout. Used where only a buy action makes sense (hero CTAs). */
export function getPurchasableUpcoming(
  events: EventEntry[],
  todayISO: string,
  now = new Date(),
): EventEntry[] {
  return getUpcomingDated(events, todayISO).filter((event) =>
    hasPurchasableTickets(event, now),
  );
}
