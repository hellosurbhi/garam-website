import { isDisplayable } from "@/data/events";
import type { EventEntry } from "@/data/events";
import { showDay } from "@/utils/eventZone";
import type { DayClock } from "@/utils/eventZone";

export function isDatedUpcoming(e: EventEntry, clock?: DayClock): boolean {
  return isDisplayable(e) && !!e.isoDate && e.isoDate >= showDay(e, clock);
}

export function getUpcomingDated(
  events: EventEntry[],
  clock?: DayClock,
): EventEntry[] {
  return events
    .filter((e) => isDatedUpcoming(e, clock))
    .sort((a, b) => a.isoDate!.localeCompare(b.isoDate!));
}

/** Announced with an on-sale time that has not arrived yet. */
export function isAwaitingOnSale(
  event: Pick<EventEntry, "onSaleAt">,
  now = new Date(),
): boolean {
  return !!event.onSaleAt && Date.parse(event.onSaleAt) > now.getTime();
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
    !isAwaitingOnSale(event, now)
  );
}

/** Shows with an open checkout. Used where only a buy action makes sense (hero CTAs). */
export function getPurchasableUpcoming(
  events: EventEntry[],
  now = new Date(),
): EventEntry[] {
  return getUpcomingDated(events, now).filter((event) =>
    hasPurchasableTickets(event, now),
  );
}

/**
 * Every dated show for display: open checkouts first, then announced shows
 * without a buyable link, each group in date order.
 *
 * WHY: #440 started listing no-link shows and sorted all of them by date
 * alone, which put "Notify Me" Manhattan Jan 29 between two live shows. This
 * is the one place that owns the rule. Do not re-sort a display list by
 * isoDate inline.
 */
export function getListedShows(
  events: EventEntry[],
  now = new Date(),
): EventEntry[] {
  const dated = getUpcomingDated(events, now);
  return [
    ...dated.filter((event) => hasPurchasableTickets(event, now)),
    ...dated.filter((event) => !hasPurchasableTickets(event, now)),
  ];
}
