import type { EventEntry } from "@/data/events";
import type { Visitor } from "@/lib/visitorMarket";
import { isDisplayable } from "@/data/events";
import { vendorFromUrl } from "@/lib/analyticsCapture";
import { formatEventLocation } from "@/utils/eventCity";
import {
  getUpcomingDated,
  hasPurchasableTickets,
  isAwaitingOnSale,
} from "@/utils/eventFilters";

/** States whose residents realistically travel to each other's shows. */
const METRO_AREAS = [
  ["NY", "NJ", "CT"],
  ["DC", "MD", "VA"],
];

export interface VisitorLocation {
  city?: string;
  region?: string;
  country?: string;
}

function isSameArea(a: string, b: string): boolean {
  return a === b || METRO_AREAS.some((m) => m.includes(a) && m.includes(b));
}

function countryOf(event: EventEntry): string {
  return event.venue?.addressCountry ?? "US";
}

export function classifyVisitor(
  location: VisitorLocation,
  events: EventEntry[],
  now = new Date(),
): Visitor {
  const { city, region, country } = location;
  if (!country) return { situation: "unknown" };

  const nearby = getUpcomingDated(events).filter(
    (event) =>
      !!region &&
      countryOf(event) === country &&
      isSameArea(region, event.stateAbbr),
  );
  const onSale = nearby.filter((event) => hasPurchasableTickets(event, now));
  const candidates = onSale.length
    ? onSale
    : nearby.filter((event) => !event.soldOut);
  const show =
    candidates.find(
      (event) => event.city.toLowerCase() === city?.toLowerCase(),
    ) ?? candidates[0];

  if (show) {
    return {
      situation: onSale.length ? "on_sale_near" : "announced_near",
      show: {
        slug: show.slug,
        city: formatEventLocation(show),
        date: show.date,
        vendor: vendorFromUrl(show.url),
        ...(isAwaitingOnSale(show, now) ? { onSaleAt: show.onSaleAt } : {}),
      },
    };
  }

  const toured = events.some(
    (event) => isDisplayable(event) && countryOf(event) === country,
  );
  return { situation: toured ? "touring_country" : "outside_tour" };
}
