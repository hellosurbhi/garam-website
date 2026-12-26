/**
 * City data aggregator.
 * Imports all regional city files and exports a unified record.
 */
export type { CityData, CityCta, CityRegion, CitySection } from "./types";
import type { CityData, CityRegion } from "./types";
import { isCityLive } from "../../utils/cityEvents";
import { activeCities } from "./active";
import { usNortheastCities } from "./us-northeast";
import { usSoutheastCities } from "./us-southeast";
import { usMidwestCities } from "./us-midwest";
import { usSouthTexasCities } from "./us-south-texas";
import { usWestCities } from "./us-west";
import { canadaCities } from "./canada";
import { indiaCities } from "./india";
import { ukCities } from "./uk";
import { australiaCities } from "./australia";
import { europeCities } from "./europe";
import { southeastAsiaCities } from "./southeast-asia";
import { eastAsiaCities } from "./east-asia";
import { internationalOtherCities } from "./international-other";

/** All cities keyed by slug */
export const cities: Record<string, CityData> = {
  ...activeCities,
  ...usNortheastCities,
  ...usSoutheastCities,
  ...usMidwestCities,
  ...usSouthTexasCities,
  ...usWestCities,
  ...canadaCities,
  ...indiaCities,
  ...ukCities,
  ...australiaCities,
  ...europeCities,
  ...southeastAsiaCities,
  ...eastAsiaCities,
  ...internationalOtherCities,
};

/** Region display order for the hub page */
const REGION_ORDER: CityRegion[] = [
  "US Northeast",
  "US Southeast",
  "US Midwest",
  "US South & Texas",
  "US West",
  "Canada",
  "India",
  "United Kingdom",
  "Australia",
  "Europe",
  "Southeast Asia",
  "East Asia",
  "South Asia",
  "Africa",
  "Pacific Islands",
  "Caribbean",
];

/**
 * Cities grouped by region. Active cities sort first within each group.
 */
export function citiesByRegion(): { region: CityRegion; cities: CityData[] }[] {
  const grouped = new Map<CityRegion, CityData[]>();
  for (const region of REGION_ORDER) {
    grouped.set(region, []);
  }
  for (const city of Object.values(cities)) {
    const list = grouped.get(city.region);
    if (list) {
      list.push(city);
    } else {
      grouped.set(city.region, [city]);
    }
  }
  // A city is "active" for ordering when its stored status says so OR
  // events.ts holds an upcoming ticketed show for it.
  const isActive = (c: CityData): boolean =>
    c.status === "active" || isCityLive(c.slug);
  for (const list of grouped.values()) {
    list.sort((a, b) => {
      if (isActive(a) && !isActive(b)) return -1;
      if (isActive(b) && !isActive(a)) return 1;
      return a.displayName.localeCompare(b.displayName);
    });
  }
  return REGION_ORDER.filter((r) => {
    const list = grouped.get(r);
    return list !== undefined && list.length > 0;
  }).map((region) => ({ region, cities: grouped.get(region)! }));
}

/**
 * The two city lists the llms files publish. Membership comes from the stored
 * status plus events.ts, never from which city file a city sits in (Toronto
 * lives in canada.ts, most coming-soon cities live outside active.ts).
 * `today` (YYYY-MM-DD) overrides the clock for tests.
 */
export function partitionCitiesForLlms(
  cityMap: Record<string, CityData> = cities,
  today?: string,
): { active: CityData[]; comingSoon: CityData[] } {
  const all = Object.values(cityMap);
  const isActive = (c: CityData): boolean =>
    c.status === "active" || isCityLive(c.slug, today);
  return {
    active: all.filter(isActive),
    comingSoon: all.filter((c) => !isActive(c)),
  };
}

export function getCityBySlug(slug: string): CityData | undefined {
  return cities[slug];
}
