import {
  AMBIGUOUS_CITY_TERMS,
  ARTICLE_CITY_ALIASES,
} from "@/data/articleCityTerms";
import { cities, type CityData } from "@/data/cities";
import { events, isDisplayable, type EventEntry } from "@/data/events";
import { getPurchasableUpcoming, getUpcomingDated } from "@/utils/eventFilters";

/** The one thing an article asks its reader to do first. */
export type ArticleNextStep =
  | { kind: "ticket"; event: EventEntry; city: CityData }
  | { kind: "email"; city?: CityData }
  | { kind: "youtube" }
  | { kind: "dates" };

const words = (text: string) =>
  ` ${text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()} `;

// WHY: longest first, and each match is removed, so "new york" is not also
// read as York (England) and "new amsterdam" is not also read as Amsterdam.
const CITY_TERMS = Object.values(cities)
  .flatMap((city) =>
    [
      ...city.displayName.replace(/\(.*?\)/g, "").split("/"),
      ...(ARTICLE_CITY_ALIASES[city.slug] ?? []),
    ].map((term) => ({ term: words(term), slug: city.slug })),
  )
  .filter(({ term }) => !AMBIGUOUS_CITY_TERMS.includes(term.trim()))
  .sort((a, b) => b.term.length - a.term.length);

/**
 * The single city an article is about, read from its title and slug. Not from
 * ctaConfig.cityLinks: most articles carry the same default list there, which
 * says nothing about where the reader is. Two cities means neither.
 */
export function findArticleCity(post: {
  slug: string;
  title: string;
}): CityData | undefined {
  // Title and slug are searched apart so no name is formed across the two.
  let texts = [words(post.title), words(post.slug)];
  const found = new Set<string>();
  const matched: string[] = [];
  for (const { term, slug } of CITY_TERMS) {
    // A term already claimed by an earlier city (two Newcastles) counts too.
    if (!matched.includes(term) && !texts.some((t) => t.includes(term))) {
      continue;
    }
    matched.push(term);
    found.add(slug);
    texts = texts.map((t) => t.split(term).join(" | "));
  }
  return found.size === 1 ? cities[[...found][0]] : undefined;
}

/**
 * Priority: ticket, then email, then YouTube. Evaluated at build time.
 * A touring country is one where events.ts lists a show that was not hidden or
 * canceled.
 */
export function getArticleNextStep(
  post: { slug: string; title: string },
  now = new Date(),
  eventList: EventEntry[] = events,
): ArticleNextStep {
  const onSale = getPurchasableUpcoming(eventList, now);
  const city = findArticleCity(post);
  if (!city) return onSale.length ? { kind: "dates" } : { kind: "email" };

  const event = onSale.find((e) => e.citySlug === city.slug);
  if (event) return { kind: "ticket", event, city };

  const announced = getUpcomingDated(eventList, now).some(
    (e) => e.citySlug === city.slug,
  );
  const touring = eventList.some(
    (e) => isDisplayable(e) && e.venue?.addressCountry === city.addressCountry,
  );
  return announced || touring ? { kind: "email", city } : { kind: "youtube" };
}
