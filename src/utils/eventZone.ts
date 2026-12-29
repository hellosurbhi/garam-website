import type { EventEntry } from "../data/events";

/** Zone every show is assumed to be in unless `timezone` says otherwise. */
export const DEFAULT_EVENT_ZONE = "America/New_York";

/** IANA zone for a show: the event's own, else Eastern. */
export function getEventZone(e: Pick<EventEntry, "timezone">): string {
  return e.timezone ?? DEFAULT_EVENT_ZONE;
}

/** A moment (read in each show's zone) or a fixed YYYY-MM-DD day. */
export type DayClock = Date | string;

/**
 * The calendar day (YYYY-MM-DD) to compare a show's isoDate against.
 *
 * WHY: never `new Date().toISOString()`. That is the UTC day, which rolls over
 * at 4 PM Pacific and 7 PM Eastern, so on show day the site called the show
 * over and /api/go sent ticket buyers back to /tickets (San Francisco,
 * Dec 26 2026). Every "has this show passed" check must go through here.
 */
export function showDay(
  e: Pick<EventEntry, "timezone">,
  clock: DayClock = new Date(),
): string {
  if (typeof clock === "string") return clock;
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: getEventZone(e),
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(clock);
}

/** ISO 4217 currency of a show's ticket price: the event's own, else USD. */
export function getEventCurrency(e: Pick<EventEntry, "priceCurrency">): string {
  return e.priceCurrency ?? "USD";
}

/**
 * Short zone label for plain-text surfaces (llms-full.txt). Eastern shows keep
 * the bare "ET" they always printed; other zones print their own short name
 * ("PDT") so a Vancouver show never reads as Eastern time.
 */
export function zoneLabel(e: Pick<EventEntry, "timezone" | "isoDate">): string {
  const zone = getEventZone(e);
  if (zone === DEFAULT_EVENT_ZONE) return "ET";
  const at = new Date(`${e.isoDate ?? "2027-01-01"}T12:00:00Z`);
  return (
    new Intl.DateTimeFormat("en-US", { timeZone: zone, timeZoneName: "short" })
      .formatToParts(at)
      .find((p) => p.type === "timeZoneName")?.value ?? zone
  );
}
