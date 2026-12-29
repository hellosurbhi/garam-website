import { describe, it, expect } from "vitest";
import { isSitemapPage, sitemapLastmod } from "../src/utils/sitemap";

const SITE = "https://garammasaladating.com";
const article = `${SITE}/journal/cuffing-season-desi-edition`;
const included = (path: string) =>
  isSitemapPage(`${SITE}${path}`, {
    redirects: { "/events/old-date": {} },
    withdrawnUrls: new Set([`${SITE}/events/canceled-show`]),
    articleUrls: new Set([article]),
  });

describe("isSitemapPage", () => {
  it.each([
    "/admin",
    "/consent",
    "/contestant-portal",
    "/contestant-prep",
    "/cuffing-season",
    "/stage-waiver",
    "/thank-you",
    "/waiver",
    "/tickets?ref=email",
    "/events/old-date",
    "/events/canceled-show",
    "/journal/not-published-yet",
  ])("leaves out %s", (path) => {
    expect(included(path)).toBe(false);
  });

  it.each([
    "/",
    "/apply",
    "/links",
    "/cities/manhattan",
    "/events/manhattan-2027-01-29",
    "/journal",
    "/journal/cuffing-season-desi-edition",
    "/journal/situationship-masterclass",
    "/singles-mixers",
  ])("lists %s", (path) => {
    expect(included(path)).toBe(true);
  });
});

describe("sitemapLastmod", () => {
  const now = new Date("2026-12-29T12:00:00Z");

  it("keeps the authored date and never reports a future one", () => {
    expect(sitemapLastmod("2026-10-07", now)).toEqual(new Date("2026-10-07"));
    expect(sitemapLastmod("2027-01-07", now)).toBeUndefined();
  });
});
