# Adding a show

One edit in `src/data/events.ts` updates the whole site. Beyond the history and changelog lines in step 5, nothing else is hand-edited per show.

## Steps

1. Add a venue constant at the top of `events.ts` if the venue is new (name, street, city, region, postal code, two-letter country). Never delete a venue constant.
2. Add one entry to the `events` array. Required for a ticketed show: `date`, `isoDate`, `city`, `state`, `stateAbbr`, `citySlug` (must match a file in `src/data/cities/`), `slug` (unique), `venue`, `ticketSource`, `url`, `startTime`, `endTime`, `price`, `description` and `lineup`. For `our-eventbrite` also set `eventbriteId`, or order sync skips the show.
3. Set `ticketSource`: `our-eventbrite` (our checkout), `their-eventbrite` (a venue's Eventbrite page), `other-platform` (any other site, such as the venue's own page) or `none` (announced, no ticket link yet; `url` stays empty).
4. Outside the US set `priceCurrency` (Canada is `"CAD"`). Outside Eastern time set `timezone` (an IANA name such as `"America/Toronto"` or `"America/Los_Angeles"`).
5. Add one line to `EVENTS-HISTORY.md` naming the city and date, and one entry to `CHANGELOG.md`.
6. Run `npm test`. The consistency test names anything missing.

## What updates by itself

- The city page: "Upcoming show" box, ticket button, generated meta description and FAQ answers for the date and venue, and the FAQ structured data.
- The cities hub badge ("Tickets Available") and its active-first sort.
- The tickets page, home show cards, `/events/<slug>` page, event structured data (price currency, time zone), the sitemap priority, `llms.txt` and `llms-full.txt`.
- When the show date passes, every one of these reverts on the next build (deploys rebuild the site; a show stays upcoming until midnight in its own time zone).

## Do not edit per show

`status`, `badgeLabel` and `venueName` in a city file. They are the fallback for a city with no show. Stored city copy is never rewritten: stale answers about another date or venue are filtered out at build time instead.

## If the consistency test fails

`src/data/eventConsistency.test.ts` fails with the field to fix: a missing city file, a ticket URL that does not match `ticketSource`, a Canadian venue without CAD, a non-Eastern venue without `timezone`, a duplicate slug or a missing history line. Fix the event entry, never the test. Past, hidden and canceled events skip every check except slug uniqueness.
