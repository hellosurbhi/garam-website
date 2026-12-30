import { isEventRedirectUrl } from "./eventRedirects";

/**
 * Pages kept out of search.
 * WHY exact paths: matching on "contains" dropped the article
 * /journal/cuffing-season-desi-edition along with the /cuffing-season share
 * link, and let /stage-waiver through.
 */
const PRIVATE_PATHS = new Set([
  "/admin",
  "/consent",
  "/contestant-portal",
  "/contestant-prep",
  "/cuffing-season",
  "/stage-waiver",
  "/thank-you",
  "/waiver",
]);

/** Its own page file, so it is not in the journal data. */
const STANDALONE_ARTICLES = new Set(["/journal/situationship-masterclass"]);

export interface SitemapRules {
  redirects: Record<string, unknown>;
  /** Canceled or hidden shows: the page still resolves but is not offered. */
  withdrawnUrls: ReadonlySet<string>;
  /** Published articles only. */
  articleUrls: ReadonlySet<string>;
}

export function isSitemapPage(page: string, rules: SitemapRules): boolean {
  const { search, pathname } = new URL(page);
  const path = pathname.replace(/\/+$/, "");
  if (search || PRIVATE_PATHS.has(path)) return false;
  if (isEventRedirectUrl(page, rules.redirects)) return false;
  if (rules.withdrawnUrls.has(page)) return false;
  if (path.startsWith("/journal/")) {
    return STANDALONE_ARTICLES.has(path) || rules.articleUrls.has(page);
  }
  return true;
}

/**
 * WHY nothing for a future date: some published articles carry a later
 * dateModified. Sending it reports a change that has not happened, and sending
 * the build time instead reports a new change on every deploy.
 */
export function sitemapLastmod(
  dateModified: string,
  now: Date,
): Date | undefined {
  const authored = new Date(dateModified);
  return authored > now ? undefined : authored;
}
