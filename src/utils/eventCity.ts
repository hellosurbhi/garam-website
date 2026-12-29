import type { EventEntry } from "@/data/events";

const countryNames = new Intl.DisplayNames(["en"], { type: "region" });

/** Country name for a place outside the US, or undefined for US places. */
export function foreignCountryName(code?: string): string | undefined {
  return code && code !== "US" ? countryNames.of(code) : undefined;
}

export function formatEventLocation(
  event: Pick<EventEntry, "city" | "stateAbbr" | "country" | "venue">,
): string {
  const country = foreignCountryName(
    event.venue?.addressCountry ?? event.country,
  );
  return `${event.city}, ${country ?? event.stateAbbr}`;
}
