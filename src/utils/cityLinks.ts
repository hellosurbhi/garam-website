import { cities } from "../data/cities";
import { evenLinks } from "./internalLinks";

/** Links each city page gets, and receives. */
export const CITY_LINKS_PER_PAGE = 3;

/** Neighbours a page always shows, ahead of its stored nearby list. */
const PREFERRED: Record<string, string[]> = {
  manhattan: ["jersey-city", "stamford", "providence"],
};

/** The "More cities" links, shared by the city page and its tests. */
export function cityLinkGraph(): Map<string, string[]> {
  return evenLinks(
    Object.values(cities).map((c) => ({
      id: c.slug,
      links: c.nearbyCities ?? [],
      group: c.region,
      locked: PREFERRED[c.slug],
    })),
    CITY_LINKS_PER_PAGE,
  );
}
