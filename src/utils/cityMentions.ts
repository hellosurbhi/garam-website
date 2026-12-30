import { cities } from "@/data/cities";
import type { PostBlock } from "@/data/journal/types";

/** More than this and an article reads like a link farm. */
const MAX_CITIES = 3;

/**
 * After one of these in a list, "New York" means the state. Only a state before
 * it counts: "New York, New Jersey, Chicago" is a list of cities.
 */
const STATES =
  "California|New Jersey|Texas|Illinois|Pennsylvania|Massachusetts|Virginia|Georgia|Florida|Michigan";
const STATE_BEFORE = new RegExp(
  `(?:(?:${STATES}),? (?:and )?|\\b[Ss]tates (?:of|like|such as|including) )$`,
);
const isStateName = (text: string, start: number, name: string) =>
  name === "New York" && STATE_BEFORE.test(text.slice(0, start));

/** Other names writers use for a city that has a page. */
const ALIASES: Record<string, string> = {
  "New York City": "manhattan",
  "New York": "manhattan",
  NYC: "manhattan",
  "New Delhi": "delhi",
  Delhi: "delhi",
  Gurgaon: "gurgaon",
  Gurugram: "gurgaon",
  Bangalore: "bangalore",
  Bengaluru: "bangalore",
  Kochi: "kochi",
  Trivandrum: "thiruvananthapuram",
  Thiruvananthapuram: "thiruvananthapuram",
  Vadodara: "vadodara",
  Visakhapatnam: "visakhapatnam",
  Mysore: "mysore",
  Mysuru: "mysore",
  Trichy: "trichy",
  Allahabad: "allahabad",
  Prayagraj: "allahabad",
  "Washington DC": "washington-dc",
};

const slugByName = new Map<string, string>([
  ...Object.values(cities).map(
    (c) => [c.displayName, c.slug] as [string, string],
  ),
  ...Object.entries(ALIASES),
]);

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Longest first, so "New York City" wins over "New York". "York" alone never
// matches inside "New York". Newspaper names are not places, and "Namastey
// London" is a film.
const MENTION = new RegExp(
  `(?<![\\w-])(?<!New )(?<!Namastey )(${[...slugByName.keys()]
    .sort((a, b) => b.length - a.length)
    .map(escape)
    .join("|")})(?![\\w-])(?! (?:Times|Post|Magazine))`,
  "g",
);

/**
 * Turns the first mention of a city in an article into a link to its page.
 * WHY: done at render time so the written articles stay plain and new ones are
 * linked without anyone remembering to. One link per paragraph, none in a
 * paragraph that already has one.
 */
export function linkCityMentions(body: PostBlock[]): PostBlock[] {
  const linked = new Set(
    body.flatMap((b) =>
      [...b.text.matchAll(/href=["']\/cities\/([\w-]+)["']/g)].map((m) => m[1]),
    ),
  );
  let added = 0;

  return body.map((block) => {
    if (block.type !== "p" || added >= MAX_CITIES) return block;
    if (block.text.includes("<a ")) return block;
    for (const match of block.text.matchAll(MENTION)) {
      const slug = slugByName.get(match[1])!;
      if (linked.has(slug)) continue;
      if (isStateName(block.text, match.index, match[1])) continue;
      linked.add(slug);
      added += 1;
      const end = match.index + match[1].length;
      return {
        ...block,
        text: `${block.text.slice(0, match.index)}<a href="/cities/${slug}">${match[1]}</a>${block.text.slice(end)}`,
      };
    }
    return block;
  });
}
