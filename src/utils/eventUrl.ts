import type { EventEntry } from "@/data/events";
import { getStoredUtms } from "@/lib/leadAttribution";
import type { StoredUtms } from "@/lib/leadAttribution";
import { applyUtmsToUrl } from "@/utils/utmForwarding";

type TicketLinkEvent = Pick<EventEntry, "url" | "ticketSource">;

/** Only our own Eventbrite account has reports where a label can be read. */
function isOwnShow(event: Pick<EventEntry, "ticketSource">): boolean {
  return event.ticketSource === "our-eventbrite";
}

/** `data-no-utm-forward` value: stops BaseLayout labelling partner links. */
export function utmOptOut(
  event: Pick<EventEntry, "ticketSource">,
): "true" | undefined {
  return isOwnShow(event) ? undefined : "true";
}

/**
 * The outbound checkout link for a show, used by both page markup and /api/go.
 *
 * Our own shows get one `aff=garamsite` label plus whatever UTMs the visitor
 * arrived with (ads, bio links). Everyone else's link is the stored url
 * exactly: labels on an account we cannot open tell nobody anything.
 */
export function buildTicketUrl(
  event: TicketLinkEvent,
  visitor: StoredUtms = typeof window !== "undefined" ? getStoredUtms() : {},
): string {
  if (!event.url || !isOwnShow(event)) return event.url;
  try {
    const u = new URL(event.url);
    u.searchParams.set("aff", "garamsite");
    return applyUtmsToUrl(u.toString(), visitor);
  } catch {
    return event.url;
  }
}
