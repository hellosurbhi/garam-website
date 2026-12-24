import type { EventEntry } from "../data/events";

/** Zone every show is assumed to be in unless `timezone` says otherwise. */
export const DEFAULT_EVENT_ZONE = "America/New_York";

/** IANA zone for a show: the event's own, else Eastern. */
export function getEventZone(e: Pick<EventEntry, "timezone">): string {
  return e.timezone ?? DEFAULT_EVENT_ZONE;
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
