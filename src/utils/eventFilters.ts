import { isDisplayable, type EventEntry } from "@/data/events";
import { showDay } from "@/utils/eventZone";
import type { DayClock } from "@/utils/eventZone";

export function isDatedUpcoming(e: EventEntry, clock?: DayClock): boolean {
  return isDisplayable(e) && !!e.isoDate && e.isoDate >= showDay(e, clock);
}

/**
 * Every dated show in date order, with or without a ticket link. This is the
 * list the home and tickets pages display.
 *
 * WHY: the owner chose pure date order on 2026-12-29. It replaces the
 * "buyable shows first" grouping from #450, which pushed dated shows without a
 * link to the bottom. Do not group by ticket availability again.
 */
export function getUpcomingDated(
  events: EventEntry[],
  clock?: DayClock,
): EventEntry[] {
  return events
    .filter((e) => isDatedUpcoming(e, clock))
    .sort((a, b) => a.isoDate!.localeCompare(b.isoDate!));
}

/** Shows that already happened, newest first. Canceled ones stay hidden. */
export function getPastDated(
  events: EventEntry[],
  clock?: DayClock,
): EventEntry[] {
  return events
    .filter((e) => e.isoDate && isDisplayable(e) && !isDatedUpcoming(e, clock))
    .sort((a, b) => b.isoDate!.localeCompare(a.isoDate!));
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
