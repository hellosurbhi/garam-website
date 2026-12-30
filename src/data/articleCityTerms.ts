/** Spellings in a title or slug that name a city its display name does not. */
export const ARTICLE_CITY_ALIASES: Record<string, string[]> = {
  manhattan: ["nyc", "new york city", "new york"],
  "washington-dc": ["washington dc"],
  bangalore: ["bangalore", "bengaluru"],
};

/** City names that read as ordinary words in a headline, so never matched. */
export const AMBIGUOUS_CITY_TERMS = [
  "bath",
  "derby",
  "kingston",
  "london on",
  "reading",
  "victoria",
];
