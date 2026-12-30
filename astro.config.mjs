import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";
import vercel from "@astrojs/vercel";
import { execSync } from "child_process";
import { journalPostsPublished } from "./src/data/journal/index.ts";
import {
  events,
  allEvents,
  comingSoonEvents,
  isDisplayable,
} from "./src/data/events.ts";
import { cities } from "./src/data/cities/index.ts";
import { isUpcomingEvent } from "./src/utils/cityEvents.ts";

import {
  buildEndedShowRedirects,
  buildEventRedirects,
} from "./src/utils/eventRedirects.ts";
import { isSitemapPage, sitemapLastmod } from "./src/utils/sitemap.ts";

const aliasRedirects = buildEventRedirects(allEvents, comingSoonEvents);
// WHY one clock: the redirects here and the pages built later must agree on
// which shows are over, or a build running past midnight leaves a 404.
const buildStartedAt = new Date();
const endedRedirects = buildEndedShowRedirects(
  allEvents,
  new Set(Object.keys(cities)),
  buildStartedAt,
);
// An old date of a show that is over goes straight to the city, in one hop.
const eventRedirects = {
  ...endedRedirects,
  ...Object.fromEntries(
    Object.entries(aliasRedirects).map(([from, to]) => [
      from,
      endedRedirects[to.destination] ?? to,
    ]),
  ),
};

// WHY: a canceled or hidden show keeps its permanent /events page (never-delete
// rule) so old links still resolve, but it must not be offered to search
// engines. The page itself also sends noindex; this keeps the sitemap in step.
const withdrawnEventUrls = new Set(
  allEvents
    .filter((e) => !isDisplayable(e))
    .map((e) => `https://garammasaladating.com/events/${e.slug}`),
);

const SITE = "https://garammasaladating.com";

// WHY only articles send a lastmod: they carry an authored date. Cities and
// shows have none, and git dates read as the deploy day on a shallow clone,
// which teaches search engines to ignore every date we send.
const articleLastmod = new Map(
  journalPostsPublished.map((p) => [
    `${SITE}/journal/${p.slug}`,
    sitemapLastmod(p.dateModified, new Date()),
  ]),
);

/** City slugs with an upcoming ticketed show: the shared "city is live" rule. */
const citiesWithEvents = new Set(
  events.filter((e) => isUpcomingEvent(e)).map((e) => e.citySlug),
);

/** Assign sitemap priority by page type. */
function getPriority(url) {
  if (url === `${SITE}/`) return 1.0;
  if (
    /\/(tickets|apply|faq|hosts|corporate|sponsorship|singles-mixers)$/.test(
      url,
    )
  )
    return 0.8;
  // Per-event landing pages: the page paid ads land on and the highest-intent
  // conversion surface on the site (single show, single "get tickets" goal),
  // grouped with /tickets rather than with the city index pages below.
  if (/\/events\//.test(url)) return 0.8;
  if (/\/(journal|cities)$/.test(url)) return 0.7;
  if (/\/journal\//.test(url)) return 0.6;
  if (/\/cities\//.test(url)) {
    const slug = url.split("/cities/")[1];
    const city = cities[slug];
    if (city?.status === "active" || citiesWithEvents.has(slug)) return 0.6;
    return 0.4;
  }
  if (/\/(links|privacy|terms|waiver)$/.test(url)) return 0.3;
  return 0.5;
}

/** Assign crawl frequency hints by page type. */
function getChangefreq(url) {
  if (url === `${SITE}/`) return "daily";
  if (/\/(journal|cities)$/.test(url)) return "weekly";
  if (/\/(journal|cities)\//.test(url)) return "monthly";
  if (/\/events\//.test(url)) return "monthly";
  return "monthly";
}

export default defineConfig({
  site: SITE,
  output: "static",
  trailingSlash: "never",
  compressHTML: true,
  build: {
    inlineStylesheets: "auto",
  },
  adapter: vercel(),
  redirects: {
    ...eventRedirects,
    "/south-asian-dating-tips": "/journal",
    "/south-asian-dating-tips/how-to-find-love-as-a-desi-in-new-york":
      "/journal/how-to-find-love-as-a-desi-in-new-york",
    "/south-asian-dating-tips/how-to-find-someone-before-your-parents-arrange-marry-you-off":
      "/journal/how-to-find-someone-before-your-parents-arrange-marry-you-off",
    "/south-asian-dating-tips/why-going-with-the-flow-is-ruining-your-dating-life":
      "/journal/why-going-with-the-flow-is-ruining-your-dating-life",
  },
  integrations: [
    react(),
    sitemap({
      filter: (page) =>
        isSitemapPage(page, {
          redirects: eventRedirects,
          withdrawnUrls: withdrawnEventUrls,
          articleUrls: new Set(articleLastmod.keys()),
        }),
      serialize(item) {
        return {
          ...item,
          priority: getPriority(item.url),
          lastmod: articleLastmod.get(item.url),
          changefreq: getChangefreq(item.url),
        };
      },
    }),
  ],
  vite: {
    define: {
      "import.meta.env.BUILD_STARTED_AT": JSON.stringify(
        buildStartedAt.toISOString(),
      ),
      "import.meta.env.BUILD_COMMIT_SHA": JSON.stringify(
        process.env.VERCEL_GIT_COMMIT_SHA ||
          execSync("git rev-parse HEAD", { encoding: "utf8" }).trim(),
      ),
    },
    resolve: {
      alias: {
        "@": "/src",
      },
    },
  },
});
