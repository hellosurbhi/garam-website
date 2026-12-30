# Changelog

## feat(seo): get every page that belongs in Google into Google (2026-12-29)

- Show pages for upcoming shows are linked from ticket cards and city pages.
- The first mention of a city in an article links to its page.
- Automatic related articles stay within the same topic.
- City apply links, ticket tracking links and the sitemap no longer waste
  Google's visits or leave pages out.
- The sitemap sends no date for an article whose update date is still in the future.
- "Date to be announced" pages go to their city page, and a film title or a state
  name is no longer linked as a city.

## content: couples matched and audience split now agree (2026-12-30)

- The home page and banner say 40+ couples matched, not 13.
- Every page puts the non South Asian share of the audience at about 30%, matching the sponsorship page.

## content: all city and site FAQs rewritten (2026-12-30)

- Every question and answer on the city pages, home, FAQ, desi events, sponsorship, celebrate, corporate and mixer pages is rewritten in plain short English.
- Claims nothing backs up are gone ("first ever" boasts, promised venues, past gigs, presale promises). Manhattan no longer asks about old venues.

## fix: past and canceled shows are no longer shown (2026-12-30)

- The page for a past or canceled show now sends visitors to that city's page. Nothing on the site says a show was canceled. The record stays in events.ts.
- "Tickets are on sale now" in city questions is now a link to the tickets.

## content(cities): no venue promises outside New York (2026-12-30)

- Los Angeles, San Francisco, Philadelphia and New Jersey pages no longer name a venue, since it can change between shows. A confirmed date still shows its venue.
- New Jersey no longer says tickets are on sale for a show that is over.

## fix: popup heading, coverage gate and local browser tests (2026-12-30)

- The close button on the home page popup no longer covers its heading on phones.
- The coverage check no longer counts type declarations and re-export lists as untested code.
- The local browser tests for the home and tickets pages no longer fail on a part only the live site can load.

## feat(cities): a calmer city page with no jumping (2026-12-29)

- Each city page has one signup box, the video, the article and about half as many links.
- No button or link scrolls the reader somewhere else on the page.
- A show with a date and no ticket link shows its time and venue in the box.
- The email button stays off for an address with no ending, and the box asks about "these dates" when more than one show is on sale.

- Every city still gets three links from other city pages.
- Signup buttons stay off until the email or number is valid.
- Presale, sold out and can't make it signups are now counted apart.
- A sold out show with a later booked date names that date.
- A page left open over the on sale time now shows the ticket button by itself.
- Ticket cards say "Show" next to the time, which was wrongly labeled "Doors".
- Dates stay in calendar order, signups report their city again and screen
  readers get the city headline on phones.

## fix(review): sold-early button, article boxes and saved location (2026-12-29)

- The "notify me" button on city pages now hides once ticket sales open.
- Long articles with headings bunched at the top keep all three blocks.
- A block counts as seen only when at least half of it was on screen, once.
- A saved location from the previous format survives a failed refresh.
- A booking without times no longer risks breaking the site build.

## fix(screenshots): finish on changes that reach hundreds of pages (2026-12-29)

- The capture job hit its 30 minute limit because city pages that differ only by city name were each photographed. The same layout edit on 8 or more pages of one kind is now sampled: 165 pages for this change instead of 628. Pages with a different picture, a repeated block or reordered content are still photographed separately.

## fix(leads): review findings on the new signup boxes (2026-12-29)

- A city filled in from location on the tickets and article signup boxes no longer counts as demand for that city unless the visitor types it.
- One email signup now reports one Meta Lead instead of two or three.
- A nearby show lookup older than 30 minutes is asked for again the next time a page needs it.

## fix(cities): remove past show details from the Boston page (2026-12-29)

- The body text and FAQs no longer name the August 13 show or Elephant and Castle. Dates and venues come from the show listing on the page.

## fix(cities): one signup box on city pages without tickets (2026-12-29)

- A city page with no tickets on sale says its status once, in one box with one email field: booked cities show the date, time, venue and address, others say "Tell me when {city} has a date". The red waitlist box, the lower button, the repeated signup box and the "no dates are live" paragraph are gone. That box asks for email, then offers an optional phone number.
- People already on the list still see a booked show's details. Cities with tickets on sale do not change.

## fix(popup,sponsorship,footer): show details for booked shows, no sponsor prices (2026-12-29)

- The signup popup for a booked show with no ticket link lists the date, time, venue and address.
- Sponsorship packages show no prices anywhere (page, search data, `llms-full.txt`). The contact is the shared contact@ address.
- "Links" is gone from the footer. The `/links` page stays.
- The live `/sponsorship` URL is still redirected by a Vercel Firewall rule, which has to be turned off after this deploys.

## fix(shows): shows outside the US name the country, not the province (2026-12-29)

- Toronto and Vancouver shows read "Toronto, Canada" and "Vancouver, Canada" everywhere a show is labelled. Waitlist cards abroad do the same. US labels are unchanged, and street addresses keep the province with the country added. Signups that send the new label still count toward the right city.

## fix(shows): booked shows without a ticket link read as booked (2026-12-29)

- A show with a date and venue but no ticket link is now "announced". The popup names the city, date and venue, cards say "Get the Link", the event page says "Send Me the Ticket Link" and the city page headline, button, signup box and badge all announce the date. Adding a ticket link to `events.ts` switches every one of these to buying.
- These shows now publish Google Event data, without a ticket offer or price.
- Popup and city signup wording moved into `src/data/copy.ts`.
- The `pr-screenshots` branch now carries a `vercel.json` that turns deployments off, so it stops showing up as failed Vercel builds.
- Nothing emails the list when a ticket link is added. That send is still manual.

## feat(events): Dallas Apr 11 and Vancouver Apr 18, shows listed in date order (2026-12-29)

- Added Dallas Comedy Club (Sun, Apr 11 2027, 5 PM) and Little Mountain Gallery in Vancouver (Sun, Apr 18 2027, 8 PM). Neither has a ticket link yet, so both show Notify Me.
- The home and tickets pages list every dated show by date. Shows without a ticket link, sold out or not yet on sale are no longer moved below the others.

## fix: review findings on signup and ticket blocks (2026-12-29)

- The Notify Me button on a city ticket card now hides once tickets open.
- Article and tickets page signups no longer count an autofilled city as demand.
- A signup no longer shows an error when only analytics fails.
- Article asks update when sales open, never render without a show and skip sold-out shows.
- A block counts as viewed only when half of it is on screen.

## feat(cities): one ask per city page and better linking (2026-12-29)

- A city with a confirmed date and no ticket link now shows the date and venue with "tickets are not on sale yet". Adding the link switches it to ticket buttons.
- City pages have one signup box (email then phone). The waitlist popup, status card, second email box and footer signup are gone there, and "join the waitlist" words scroll to the box. Instagram and All Shows are text links.
- Journal cards on city pages are a short list, and "More cities" adds cities with shows on sale.
- Every city page and published article is linked from at least 3 others, worked out at build time.

## feat(conversion): make each page ask for the right next thing (2026-12-29)

- Checkout, social and "block seen" events are counted once and only when true, and visitors are tagged by whether a show is near them.
- Shows are never offered for sale before their on-sale time on /links or city pages.
- An email field sits in the page on /links, /tickets, articles and city pages with no date.
- Articles place a show or email ask, a clip and a second email ask about 20%, 40% and 60% of the way through the words, with a named show in the phone bar. The waitlist popup button they replaced is gone.
- Ticket cards show venue and time. /links leads with tickets and Full Episodes. The home hero buttons say "Buy Tickets" and "Apply to Be on Stage".
- The home hero shows the minutes of a show's start time (a 7:30 show read as 7 PM).
- Unused PostHog preconnects removed: analytics goes through /ingest.
- Pull request screenshots sample a page type when the whole template changes, so the job finishes inside its time limit.

## fix(ci): PR screenshots list each change once (2026-12-29)

- The description used to show every page that looked different, so one new footer link produced hundreds of pictures. It now lists each distinct change once with the number of pages it is on, one phone picture with BEFORE and AFTER side by side and the desktop view folded away. Limits are 12 items and 16 pictures. Replaying the Toronto show PR gives 12 items and 16 pictures instead of 334 images.
- Each page is compared block by block (navigation, each section, footer), so content added higher up no longer marks everything below it as changed. A stylesheet change is checked even when text changed in the same PR, on a sample of pages, and the description says how many were opened.
- The shader background and other canvas drawings are left out of the pictures because they draw differently on every load.
- A picture or font file replaced under the same name is now noticed and pictured, including names with spaces or brackets. So is a border that got thicker, even by one pixel.
- A page that will not load is listed as not pictured while the other pictures still publish.
- Long sections are cropped to the change itself, restyled content gets the pink box too and FAQ answers are opened before each picture. If the pictures cannot be taken or published, the description says so instead of showing pictures from an older commit.

## content(journal): link the India dating app guide with related India articles (2026-12-30)

- The Hinge in India and India dating culture articles link to `/journal/best-dating-apps-in-india`, and the guide lists both as related reading once they are published.

## content(journal): second claim correction pass on the 2027 refresh (2026-12-30)

- Removed weekly show promises, unsupported app audience size comparisons, "largest" and "only" style show claims and dating show history firsts. The show is described as one blind date and about 90 minutes.
- Corrected Muzz chaperone mode (weekly chat transcripts to a wali), Bumble Notes counting as the opening message, pausing a profile before deleting an app, the Indian Matchmaking link and the current home of Married at First Sight.

## content(journal): 2027 refresh of older articles and a new India guide (2026-12-29)

- Older articles that presented 2026 as the current year were fact-checked against live sources, corrected and moved to 2027 with a new `dateModified`. Publish dates and URLs are unchanged.
- Notable corrections: Yuzu removed from the Indian dating apps ranking (gone from the app stores since August 2026), closed NYC venues removed, and several unsupported statistics taken out.
- New article `/journal/best-dating-apps-in-india`. The Indian dating apps ranking and the Dil Mil review now answer the searches people use to find them.

## content(journal): daily articles for February and March 2027, true update dates (2026-12-29)

- 59 new journal articles, one for every day from Feb 1 to Mar 31 2027, each hidden until its date.
- Article "updated" dates now come only from the article data. Git history made untouched articles look updated, 93 future dates were reset and the monthly restamping workflow is deleted.
- Article FAQs are now visible on the page, matching the FAQ search markup. A question the article body already answers is shown once.
- Corrected older claims that became visible or were linked from the new articles: Bumble messaging rules, the dowry definition, marriage and immigration status, advice when parents threaten, dating event statistics, Muzz user counts, Sikh marriage details, two population and literacy figures and a closed NYC show.
- Restored the real edit dates on articles the old monthly script had restamped.

## content(journal): daily articles for January 2027 (2026-12-29)

- 31 new journal articles, one for every day from Jan 1 to Jan 31 2027. Existing articles ran out after Dec 31 2026. Each stays hidden until its date.
- Topics follow Search Console demand: dating apps, meeting in person, parents and family, culture and movies.
- New tests require one article per day in the range, no dash punctuation and no link to an article that is not live yet.

## fix(tickets): show-day ticket links, share links and partner labels (2026-12-28)

- A show now counts as past only once its date has ended in its own time zone. The old check used the UTC date, so from 4 PM Pacific (7 PM Eastern) on show day `/api/go` sent buyers back to `/tickets`, which looked like the page reloading. The daily rebuild moved to 09:00 UTC so it runs after midnight Pacific.
- The share button on ticket cards sends our `/api/go/<show>` link, not the vendor link.
- Partner, City Winery and other-platform links go out exactly as stored. Our own Eventbrite shows carry one `aff=garamsite` label plus any UTMs the visitor arrived with.
- Philadelphia moved from Jan 31 to Sun, Jan 17 2027, 6:30 PM.

## fix(llms): both llms files list every city by live status, not by file (2026-12-25)

- `llms-full.txt` built its coming-soon section from `active.ts` only, so about 300 coming-soon cities (Canada, Europe, India, UK and others) were missing. Both llms files now call `partitionCitiesForLlms()` in `src/data/cities/index.ts`: a city is active when its stored status says so or `events.ts` holds an upcoming show, and every other city is coming soon. `llms-full.txt` now lists 307 city pages, none twice. `llms.txt` stays active-only.
- The `domutils` override in `package.json` (added to clear six high audit advisories) is why this show PR touches `package-lock.json`. svgo output over the repo SVGs and selector test SVGs is byte-identical with and without it, and `npm audit --audit-level=high --omit=dev` reports 0 vulnerabilities. See LESSONS.md for when to remove it.
- The PR screenshot tool now treats a removed inline space or a re-indented `<pre>` block as a change, and a duplicated or reordered line counts as an edit, so those pages are no longer sampled out.

## fix(events): take the Los Angeles Dec 27 show off the site (2026-12-25)

- The Dec 27 Lyric Hyperion Theater show is marked canceled, so it disappears from the tickets page, home cards, city page ticket box, event schema and `llms.txt`. The entry stays in `events.ts` and is logged in `EVENTS-HISTORY.md`. Its permanent `/events/los-angeles-2026-11-13` page now says it was canceled, carries `noindex`, and is left out of the sitemap, as is every other canceled or hidden show. The Los Angeles city page no longer says a show is below; it asks for waitlist signups instead. Los Angeles returns as a Notify Me card whenever its waitlist demand ranks it.

## fix(ci): PR screenshots no longer time out when one data change reaches hundreds of pages (2026-12-24)

- Adding a show adds a city link to about 600 pages, so the screenshot job tried to photograph all of them and hit its 30-minute limit. Template pages that received the identical markup edit are now sampled (3 per group), a page with its own distinct edit is still photographed, and whitespace-only reformatting no longer counts as a change.
- The PR description now has a size budget. Pages that stand alone (home, one city) are listed first, bulk template pages last, and anything that no longer fits is named by folder with a page count, so the publish step no longer fails on GitHub's 65536 character limit.

## feat(events): one edit in events.ts updates every show surface (2026-12-24)

- A city is now "live" only because `events.ts` holds an upcoming ticketed show for it. The city page meta description and FAQ, the cities hub badge and sort, `llms.txt`, `llms-full.txt` and the sitemap priority all read that one rule, so Toronto (and any city whose file says "coming soon") updates with no per-city edit. Stored waitlist-era FAQ answers about another date or venue are filtered out of the live page, never rewritten. Past shows revert on the next build.
- `llms.txt` and `llms-full.txt` list every city, not only the ones in `active.ts`, split upcoming and past at the same date (a show dated today is upcoming), and print the show's own time zone instead of "ET".
- On-sale times use the show's time zone, Eventbrite order sync records the order's own currency, and `eventZone.ts` holds the currency and zone defaults.
- New `eventConsistency.test.ts` fails the build when an announced show is missing its city file, venue, matching ticket source, currency, time zone, unique slug or history line. New `docs/ADDING-A-SHOW.md` documents the steps. Removed the unused `citiesIndex` export.

## feat(events): Toronto April 3 2027 at Comedy Bar (2026-12-24)

- Toronto now has a real show card and event page with a ticket link to the venue's own page. Event structured data now reads an optional `priceCurrency` per show (default USD) so Toronto lists as CAD instead of wrongly claiming US dollars.

## feat(tickets): coming-soon show cards stand out, and every UI PR gets screenshots (2026-12-14)

- Monitoring: the alert sender now logs why a channel failed (error name, code and command only, never an address). The monitor's notification drill returned 503 on 15 Dec with no recorded cause. The apply canary setup now documents an outside scheduler (cron-job.org) because GitHub's own cron started it only about twice a day.
- Dated shows without tickets yet (Manhattan Jan 29 and the pre-sale cards) no longer look like undated waitlist cities. They get a red date, a full-strength city name, a "Tickets soon" badge and a red-outlined Notify Me button on the tickets page, and a yellow-outlined Notify Me on the home page. Undated waitlist cards stay muted.
- Ticket card buttons now use 16px text and a 48px touch height.
- New "PR screenshots" workflow: on any PR that changes pages, components, styles, data or public files, it builds the site twice on the GitHub runner (the commit the PR branched from, and the PR), serves both on localhost, screenshots the home page, the tickets page and any changed page on phone and desktop, and writes a clickable Vercel preview link plus only the areas that differ (before on the left, after on the right) into the PR description. It never loads the live site or a preview, so it costs no Vercel requests (the first version opened about 640 pages on both per push and used 375,000 of the 1,000,000 monthly free requests in one day; a built-in check now refuses any address that is not localhost). Every changed area is shown and nothing is capped. The description lists only pages that changed, with one summary line for the rest. Pages are scrolled top to bottom before the screenshot so lazy images and reveal-on-scroll sections are loaded on both sides. Pages new or removed by the PR show the one image that exists. Before any browser opens, the two builds are compared as files: a page whose built HTML is identical on both sides is not photographed, a page whose HTML differs always is (including city, event and journal pages), and when only a shared stylesheet or script changed, static pages are photographed and big page types such as cities and events get 3 evenly spaced examples. A three-page change now takes about 15 seconds instead of 28 minutes and 1,280 photos. The page list comes from the two build folders themselves, not from a guess about which source files changed, so data, dependency and config changes are caught too, and a stylesheet or script that points at a replaced image or font (including relative paths and imports) counts as a change. The description names the commit the PR started from (not "live"), says the images come from local builds and that cities and events show up to 3 examples on style-only changes, and the preview link is optional. The workflow is two jobs: one builds and photographs with a read-only token, one with the write token never installs packages and checks the capture output before publishing. Third-party scripts are blocked during capture so results are repeatable. Images live on the `pr-screenshots` branch. The `VERCEL_AUTOMATION_BYPASS_SECRET` repo secret is no longer used.

## fix(admin): every applicant is visible, drafts stop burying them, and "New" means complete (2026-11-12)

- The admin loaded only the newest 50 records behind a small unstyled "Load more" button, so with unfinished drafts at the top most real applicants looked missing. It now loads the whole roster (a few hundred records) with no button. Nothing was deleted: a live count showed 147 active, 15 participated and 16 soft-deleted.
- Draft is now the last section and starts collapsed, so New applicants show first.
- The server finalize step now keeps a draft as Draft unless name, a valid email, phone, Instagram and the terms agreement are present. It still never rejects the applicant. Previously any finalize became New, so a card with no email or Instagram could look submitted.
- Phone is now required on the apply form (label, required attribute and field check), matching the server gate. The smoke and canary specs fill it in.
- Tests: incomplete finalizes for each missing field stay Draft, a complete one becomes New, and a draft completed later is promoted. Existing finalize tests now use complete applications.

## fix: security alerts, monitor import crash and PostHog noise (2026-12-14)

- Upgraded css-what to 8.1 (override, since svgo still asks for 7) and @lhci/cli to 0.17, which drops the old rimraf and glob 7 chain. npm audit now reports 0 vulnerabilities, closing the 4 open Dependabot alerts.
- The synthetic monitor's ticket checks imported the removed getTicketPageUpcoming and crashed on load, keeping the signup and redirect incidents open. They now import getPurchasableUpcoming.
- PostHog "Loading chunk failed" and ".findLast is not a function" errors now classify as third party noise like the other injected-browser signatures.
- A test now requires every Notify Me trigger to be a native button, so keyboard users can always open the signup.
- Issues 427, 430 and 431 were already fixed on main (trailing-slash sitemap match, aborted waitlist refresh keeping the cached ranking, runtime smoke fixture errors outside the retry loop).

## fix(monitor): the notification repair test sends once per incident, and failures name their channel (2026-12-14)

- The "Weekly monitoring notification test" email arrived on every push and every scheduled run, not weekly. A monitoring incident (issue 420, open since Nov 16) turned on a repair test for every run, and the test's own site heartbeat used a fixed message that the site deduplicates for an hour. The second test inside the hour counted as a failure, which kept the incident open, which triggered another test.
- The repair test now runs once per incident and is recorded in the incident marker only when every channel accepted it. A failed test retries on the next run. Two clean runs after a successful test close the incident, with the usual single recovery email.
- The heartbeat message now carries the run id so the hourly dedupe cannot suppress it.
- The Vercel cleanup workflow now runs hourly only. It used to wake on every Vercel preview build, which put a meaningless "skipped" check on every PR. Cleanup after a production deploy can now lag up to an hour.
- The alarm check now runs monthly (1st of the month) instead of weekly, and the email explains itself: subject "Monthly check: your website alarm email still works (no action needed)", with a body saying nothing is wrong and why it is sent. The optional Healthchecks secret is renamed `MONITOR_MONTHLY_WATCHDOG_URL` (it was never set).
- Channel failures in the report step used to be swallowed. They now log the channel name and error message (never credentials), so a stuck incident says what is failing.

## fix(tickets): shows with a ticket link always come before shows without one (2026-12-14)

- Manhattan Jan 29 (Notify Me, no link yet) appeared between Boston Jan 16 and Philadelphia Jan 31 (both Grab My Spot) because the home and tickets pages sorted every show by date alone. Both pages now use one shared rule, `getListedShows`: open checkouts first, then shows without a buyable link, each group in date order. Sold-out and not-yet-on-sale shows count as not buyable.
- When a presale opens in the browser, the card now moves up into the live group instead of staying in its old spot.
- The links page and city pages already list only shows with a link, so they were unaffected.

## fix(deps): CI security audit passes again by forcing patched tar 8.1.8 (2026-12-14)

- The "Security audit" CI step (`npm audit --audit-level=high --omit=dev`) had failed on every branch since Dec 3 because of new node-tar advisories, so no PR could be marked ready to merge. Only `tar` was high severity; its fixes exist only in 8.0.2 and later.
- The only production path to `tar` is `@vercel/nft` then `@mapbox/node-pre-gyp`, which still asks for `^7.4.0` at its latest release, so an `overrides` entry in `package.json` forces `^8.1.8`. Dev tools (`firebase-tools`, `node-gyp`) get it too.
- Also bumped `protobufjs` 7.6.5 to 7.6.6 (lockfile only) for 2 open Dependabot alerts. One dev-only `glob` alert stays open: its only patched release (14.0.6 and later) cannot be used by the old Lighthouse and Chrome launcher tooling; Dependabot closes it once that tooling updates.
- No site content or behavior changes. Added Boston Jan 16 ticket link and Philadelphia Jan 31 show in the same PR.

## fix(tickets): every dated show is listed on the home and tickets pages, with or without a ticket link (2026-12-01)

- Boston Jan 16 was missing from the live pages. A dated show with no ticket link was treated as a signup-ranked waitlist city, so it only appeared if it ranked in the top five by email demand and Boston had no signups yet. Now the page lists every upcoming dated show in date order (buy card when there is a link, Notify Me card when there is not) and the signup-ranked waitlist only fills cities with no scheduled show. This holds for any city, not just Boston.
- Removed the home page rule that hid Salt Lake City and Denver by name; it would have hidden a real show there. The waitlist no longer takes a clock prop because it no longer depends on ticket timing.
- Boston and Manhattan Jan descriptions no longer say tickets are not on sale (that text went stale the moment a link is added); venue, 7 to 9 PM time and address are confirmed, not placeholders. Boston venue now cites its source.

## fix(deploy): per-PR preview deployments are back on (2026-12-01)

- Pull requests get a Vercel preview URL again. Previews had been switched off after the 10 GB deployment storage warning (https://github.com/hellosurbhi/garam-website/pull/330), which left no way to look at a change before merging. Removed the `git.deploymentEnabled` block from `vercel.json` and turned off the project-level `previewDeploymentsDisabled` setting. Storage stays bounded by the existing hourly prune workflow.
- Previews use the same Firebase and other secrets as production (unchanged from before they were turned off); a staging Firebase project would be the way to isolate them.

## feat(events): Boston Jan 16 and New York Jan 29 shows, tickets coming soon (2026-12-01)

- Two new dated shows are on the site with no ticket link yet: Boston January 16 and New York January 29, both at City Winery. Each has its own event page with a Notify Me button. On the home and tickets pages they appear as dated "Tickets coming soon" waitlist cards through the existing ranked five-market list, so a city shows there only while it ranks in the top five by email demand.
- Setting the show's `url` in `src/data/events.ts` turns it into a normal buy card with no other edit. Event structured data for Google appears once the link exists.
- The CI security audit started failing on every PR because of new advisories in astro, cross-spawn, glob and minimatch. Updated them inside their allowed version ranges (astro, `@astrojs/vercel` and its `@vercel/nft` chain, plus lockfile-only patches). The production audit now reports zero vulnerabilities. Also cleared every open Dependabot alert and every finding in the full audit including developer tools: updated the speed-test tool (`@lhci/cli` 0.16.1) and the mutation-test tool (Stryker 10.1.1), and pinned the vulnerable glob, minimatch and OpenTelemetry versions inside the Firebase, link-checker and Stryker tool chains with scoped overrides in `package.json`. The full audit now reports zero vulnerabilities.

## feat(events): seed tool and a manual seed job, ahead of the Shows admin (2026-11-22)

- The Shows admin needs today's show list copied into the database once before it merges. This adds the copy tool (`scripts/seed-events-firestore.mjs`, `npm run events:seed`), plus `npm run events:pull` to refresh the saved list from the database (reads only), the saved show list it copies and a manual-only GitHub job (`Events Seed`) with a practice setting that writes nothing. The tool refuses to overwrite: if a show list document already exists, nothing is written.
- Nothing on the live site changes and the build is untouched. Tests cover the dry run, the one three-document write, the already-seeded refusal, the public read-back check and the bad project id and baseline refusals.

## fix(canary): a photo the bucket accepted no longer counts as a blocked upload on Android (2026-11-12)

- The apply canary failed Android Chrome and the Instagram browser on its first live run, saying the direct photo upload to the bucket was blocked. Every photo had in fact been filed. Chrome reports an upload as failed when the bucket answers "OK" with an empty reply the page never reads, and the canary counted that as a block. iPhone Safari does not do this, which is why only the two Android profiles failed.
- The canary now counts an upload as blocked only when the bucket never answered, or answered with an error. A real block (site security policy, bucket CORS rule, dropped connection) never gets an answer, so it is still caught. Reproduced locally in Chrome and Safari: an accepted upload whose reply goes unread shows as aborted after a 200 answer, and a CORS block shows as failed with no answer.
- Tests: an aborted upload after a 200 answer passes; an upload with no answer, or with an error answer, fails the canary.

## fix(monitor): the ticket redirect check no longer reports a healthy page as broken (2026-11-12)

- The live ticket check looked for a link with the exact path `/api/go/<show>`, but the site rewrites each checkout link to an absolute URL with an `?eid=` tag after the page loads. The check never found the link, failed on every run and paged the owner for a working page. It now matches the link path whether relative or absolute, with or without the tag, and still refuses a longer show name that only shares the same start. Verified against the live site and 95 fixture runs, including the new `?eid=` and prefix cases.

## fix(monitor): the external watchdog is optional, so a missing one no longer raises a permanent alarm (2026-11-12)

- The synthetic monitor treated a missing `MONITOR_WATCHDOG_URL` or `MONITOR_WEEKLY_WATCHDOG_URL` secret as a failure, so every run opened or kept a `[Monitor] notification` issue and failed the run, which buried real alerts.
- Real failures still email you and open their own `[Monitor]` issue. A watchdog that is configured and rejects a ping still fails the run.
- Known gap without a watchdog: if the monitor itself stops running (GitHub Actions disabled, cron paused), nothing tells you. Adding the two secrets later turns that detection back on with no code change.
- Tests: a missing watchdog raises no notification issue, a real failure still emails and opens an issue without one, and a rejecting configured watchdog still fails.

## fix(apply): outside review round (Codex, CodeRabbit, fresh Claude) and main merge (2026-11-12)

- Merged main (#331, #361) into the branch and settled every conflict, keeping the rules-free applicant path and main's synthetic monitor.
- Autosave: an acknowledgement for a draft that was replaced mid-request no longer undoes the replacement.
- Alerts: a duplicate failure alert that arrives while the first is still sending is no longer reported as delivered; the claim moves from "sending" to "sent" only after delivery.
- Firestore REST: the token exchange runs on the same deadline as the request it serves. An unreachable incident log can no longer delay or fail the page (2 second wait, then moves on).
- Draft writes: the predicted post-write document follows Firestore's field-mask rules exactly, so the photo caps are checked against what is really stored.
- Daily digest: with no cursor, a retry hours later covers the same window; the health line states when the lockdown rules ship.
- Photos: a path discarded by a refused confirm can never be attached later; a signing failure no longer burns one of the 40 reservation slots.
- Dashboard: draft-only applications are no longer counted as customer applications.
- Form: restored answers only fill fixed-choice fields with valid choices; validation messages moved into `src/data/copy.ts`.
- Canary workflow: the pager now runs in its own job that fires on failure, cancel and timeout, and each step has a timeout under the job's.
- Round 2: a refused confirm whose discard marker cannot be written keeps the stored photo; a duplicate alert counts as suppressed only when the claim says "sent"; a finalize ack for a replaced draft makes finalize re-settle instead of marking the replacement filed; a city in the link clears the saved country; the photo-removal message moved into `src/data/copy.ts`.

## fix(apply): close the review findings on the new apply form (2026-11-11)

- Revisions and drafts: the autosave revision is persisted before each request, the server's highest revision is adopted and stale fields are resent, so a reload mid-request can no longer lose a newer answer. A draft the server refuses over the text budget keeps that text queued and says so, and the server no longer marks dropped text as stored or finalizes over it.
- Expired tokens: a 401 now replaces the draft and re-files every answer and every photo under the new one. Finalize re-settles photos and loops until the draft it finalizes is the one the photos belong to.
- Photos: one reservation is reused across retries (retries used to exhaust the 40 reservation cap); a finalized draft refuses further photo and save calls (the canary is exempt); rate limits raised for show nights.
- Email: server-side failure alerts are deduplicated per flow, stage and error class for an hour (`src/lib/alertDedupe.ts`), releasing the claim when no channel delivered, so one database blip no longer floods the inbox.
- Firestore REST: a failed precondition reported as HTTP 400 is treated as a write conflict and retried; every call has a 10 second timeout.
- Photo quotas: the reservation cap, the 100MB byte cap and the 10 photo cap are all decided inside the conditional write, so requests racing on one draft can no longer slip past them; a file refused by the quota is deleted from the bucket (a relay whose write response was lost keeps its file); the size counted at confirm is the size given back on remove; the upload loop stops at once on a quota refusal instead of re-reserving and re-uploading.
- Submit and photos: a photo removed while uploading is detached before submit finalizes; no new draft is minted after the application is filed; an age too large to store is dropped instead of failing every save; the 10 photo cap is checked inside the confirm write and removed photos give their bytes back.
- Email: a welcome email whose first send never finished is resent on the retried finalize; the daily digest lists an application on the day it was finished, not the day it was started.
- Canary: requires direct bucket uploads (no relay), restamps `finalizedAt` each run and verifies `finalizedAt` and every photo were written after the run started, so a stale document can no longer read green.

## fix(apply): the form no longer depends on database rules, saves as people type and never rejects a photo (2026-11-10)

- Root cause of the recurring "Missing or insufficient permissions": the browser wrote straight to Firestore and Storage, so two rule books, hand deploys and anonymous phone login all sat between an applicant and a successful submit. All three are removed from the applicant path.
- New `/api/save-application` files every field as it is typed (debounced, retried, resumed after reload, flushed on page hide) under a signed draft token. The server never rejects on content: no age upper bound, long text is trimmed only at flood scale, under 18 is saved and flagged `ageUnder18`.
- Photos go straight to Storage over a signed URL (`/api/upload-application-photo`), any format and size. Compression is an optimization only; the original uploads if it fails, a 4MB server relay is the fallback, and a failed photo never blocks the application.
- `firestore.rules` and `storage.rules` are now the lockdown state (admin only, no client creates). They are deployed by Surbhi once the canary is green and the digest shows 0 old-client writes for 48 hours.
- Email: per-signup and per-application emails are gone. One daily digest (`/api/cron/daily-digest`, 12:00 UTC) lists signups, applications, unfinished drafts and problems, with tripwires for drops, missing photos and dirty env values. Failure alerts are the only instant email, with subject `APPLY FAILED: <stage>: <raw error>` and the real cause, field lengths, photo sizes and what was saved anyway. Alerts are also written to `incidents` for the digest. The alert endpoint now returns 502 when no channel delivered, and a webhook that answers 5xx no longer counts as delivered.
- Monitoring: the fake-application synthetic monitor and the mocked weekly Firebase apply smoke are replaced by a production canary (`apply-canary.yml`) that overwrites one fixed `_canary` document per browser profile, never creates or deletes, and pages through its own channel. The Notify Me and ticket redirect monitors, the rules-drift check and the cleanup ledger from the signup reliability work stay.
- Admin: partial drafts show as `Draft` and every field render is guarded for missing data.
- Tests rewritten from scratch: the save endpoint, draft merge fuzzing, the autosave queue, the photo pipeline, the upload endpoint, storage signing, the digest and its cron route, the form-to-server contract, the alert path, the rules tests and the apply smoke tests.

## Waitlist review corrections (2026-11-11)

- Remove the unused former schema filter and document the execution limits of deferred automation work.

- Initialize tracking for deferred checkout links, show accurate dated-waitlist copy and limit homepage event schemas to displayed ticket cards. Make the deferred follow-up plans discoverable by the overnight queue.

- Reveal ticket links when deferred presale markup arrives after sales open and correct the documented V3 cache fallback.

- Snapshot city and input evidence together before asynchronous attribution and centralize homepage card fallback copy.

- Bind entered-city evidence to the last input value so a delayed geo prefill after clearing the field cannot count as explicit demand.

- Exclude ambiguous historical popup and Spice List city prefills from demand ranking. New edited city inputs record explicit market interest through the existing source city field without changing Firestore rules.
- Refresh the corrected counts under the V3 cache. Retain identity-based synthetic exclusion and remove the unused synthetic flag projection.
- Load event inventory inside the waitlist island to preserve cacheable GET requests. Keep the ticket and waitlist selection timestamps aligned.
- Mark Notify Me bells decorative, extract homepage card styles into a CSS module and correct the roster maintenance instructions.

## Five market waitlists and ticket ordering (2026-11-11)

- Withdraw the Chicago December 4 and San Diego December 24 scheduled shows while keeping their history and eligibility for Notify Me.
- Rank five markets using unique emails across leads and applications, explicit location aliases and Edison grouped under New York. Exclude active ticket markets before selecting five.
- Show purchasable events first, then selected dated waitlists, then undated waitlists on the homepage and tickets page. Keep the existing homepage card design through a shared card component.
- Version the aggregate cache and fix the missing gap between ticket cards and waitlist cards. Stack purchase controls below titles on small screens to avoid cramped city names.

## Resolve monitoring and waitlist review findings (2026-11-11)

- Retain pending synthetic checks and incident reports with GitHub’s bounded maximum queue. Skip redirect checks for superseded revisions while retaining cleanup.
- Isolate offline smoke builds with an allowlisted child environment and empty environment-file directory.
- Keep qualified city requests intact instead of assigning unknown qualifiers to another city.
- Verify valid Notify Me-only pages when no tickets are available, while requiring visible checkout links and exact destinations for available shows.

## California December tickets (2026-11-11)

- Enable Los Angeles December 27 ticket purchases through the venue’s Eventbrite and publish its confirmed venue and Pacific show times. Remove contradictory venue-TBD and presale copy from the LA city page.
- Correct San Francisco December 26 to 6 PM to 8 PM Pacific while retaining its existing ticket link, attribution and permanent URLs.

## Monitor fixture URL checks (2026-11-11)

- Match mocked GitHub and Gmail requests by exact hostname so the test harness rejects lookalike hosts.

## Monitoring review corrections (2026-11-11)

- Preserve custom recovery subjects, serialize upload journal updates and isolate malformed cleanup evidence.
- Wait for deployments on each trigger, ignore superseded checks and distinguish canceled jobs from failures. Block first-party analytics in synthetic browsers and identify ticket checks with an explicit monitor user agent.

## Production monitoring and test isolation (2026-11-11)

- Add exact-attempt production signup checks with durable upload evidence, conditional cleanup, crash recovery and guarded retention. Exclude reserved test identities from customer views, marketing and counts.
- Gate writes on deployed code and rules, classify monitoring failures and verify independent notification channels and external watchdog configuration.
- Build isolated browser fixtures with nonfunctional Firebase identifiers and verify the real SDK upload metadata parser. Return an error when alert delivery fails.

## Stable ticket page city exclusions (2026-11-11)

- Keep the live waitlist section aligned with the dated city cards rendered at build time so a show date passing does not add a duplicate city card before the next build.

## Waitlist timeout recovery (2026-11-10)

- Release a canceled ranking refresh at its 15-second deadline so the next visitor can retry. Retain the last good ranking and prevent late work from clearing a newer refresh or starting cache writes.

## Review reliability fixes (2026-11-10)

- Exclude slash variants of show aliases from the sitemap, trigger cleanup on successful production deployment events and retain waitlist rankings across bounded refresh failures. Add explicit Redis fixture failures, a short retry delay, complete redirect failure reporting and keyboard regression coverage.

## Complete review guard edge cases (2026-11-06)

- Match JavaScript email trimming at the Firestore boundary, including Unicode whitespace, and verify each supported whitespace character in the emulator. Record the November 5 withdrawal directly on each canceled Texas placeholder.

## Approved Claude review follow-up (2026-11-05)

- Add a read-only deployed-redirect check for canonical destinations and tracking-query preservation. Run it after the matching build reaches production.
- Retry transient Redis health failures once, preserve one older successful production deployment for rollback and use the shared canceled status for the four withdrawn Texas placeholders. Reject the reserved smoke identity at the Firestore lead-create boundary while preserving mocked browser flows and emulator-only database tests.

## Live Redis health in packaged smoke tests (2026-11-05)

- Add one authenticated read-only Redis PING to the packaged smoke test, using the artifact’s actual connection. Require PONG within five seconds and fail production builds on missing configuration or failed health checks. Keep allow/deny fixtures for behavior tests without changing real counters.

## Integrate runtime smoke fixes from main (2026-11-05)

- Resolve the overlap with PR #332 by retaining local Redis allow/deny fixtures without thrown fetch errors or external requests. Preserve main’s lint configuration, automation changes and documentation alongside this branch’s fixes.

## PR review follow-up (2026-11-05)

- Name the waitlist region for assistive technology, centralize its fallback copy and clarify that the highest-demand cities appear below dated shows. Strengthen failed-cache and deployment-safety regression tests and document the affected functions.

## Automatic rescheduled-show redirects (2026-11-05)

- Generate permanent event-page and ticket-route redirects from each show’s current and historical dates. Preserve canonical URLs, support repeated reschedules and reject ambiguous aliases. Restore old Philadelphia links and add current-date aliases for NYC, SF, LA and San Diego without duplicate sitemap entries.

## Correct deployment-storage accounting (2026-11-05)

- Corrected cleanup output and documentation: deleted deployments stop counting toward storage immediately, while daily usage peaks can remain visible. Recovery retention does not continue charging storage. Verified the account is Hobby and its Deployment Storage allowance is 10 GB.

## Ranked city waitlists and isolated smoke tests (2026-11-05)

- Removed 599 verified historical smoke-test lead records after owner approval. Exact identity, fixture contact values, source pages and unchanged document versions were checked before deletion. Post-cleanup verification found zero fixture records and all 650 non-test records unchanged.

- Add Chicago December 4 as Notify Me. Below dated shows, display the ten highest waitlist cities without an upcoming tickets-page show, sorted by unique email count with alphabetical ties. Refresh counts daily on demand using a server-only aggregate cache; repeated submissions and the known smoke fixture do not inflate rankings.
- Keep purchase links static and available independently of the waitlist lookup. Reuse the Notify Me dialog for asynchronously loaded cards.
- Intercept lead capture and phone updates in browser smoke tests, block unmocked mutations and reject the reserved smoke email at the lead API before persistence or notifications.

## Houston and Dallas waitlists (2026-11-05)

- Keep Houston and Dallas as the last two tickets-page listings with Notify Me and no dates. Austin and San Antonio remain excluded.

## Automatic deployment cleanup (2026-11-05)

- Enabled project-level preview blocking so branches with older configuration cannot create preview deployments. Production auto-assignment remains enabled on `main`.

- Added a project-scoped cleanup workflow after successful Vercel statuses and hourly. It protects the live production target, custom domains and in-flight releases. Requires the one-time `VERCEL_TOKEN` Actions secret; deleted deployments immediately stop contributing to storage usage.

## Clear packaged rate-limit checks (2026-11-05)

- Replaced intentionally rejected Redis calls in packaged smoke checks with local allow and deny fixtures. Configured builds must enforce a simulated denial with HTTP 429. Output explicitly distinguishes these checks from live Redis connectivity.

## Tickets page Texas listings (2026-11-05)

- Removed Texas show listings and their event structured data from the tickets page. Hide the sticky ticket CTA when no listed shows remain.

## Preserve cached signup locations (2026-11-05)

- Decode completed legacy city caches in place so offline visitors retain their location. Read city, region, country and timezone from the same completed cache. Discard incomplete records before a fresh lookup and keep failures distinct from success.

## fix(sync): bounded order sync, stuck-order cap, safe cursor, completed-show window (2026-10-21)

Recovered from the old sessions 65918 and 8546 after confirming main lacked each piece.

- **Completed shows drop out of sync.** `orderSyncableEvents` skips shows more than 3 days past their date (in the show's own timezone), so one stale show can no longer hold the shared `changed_since` cursor back and stall Purchase tracking for every current show.
- **Bounded runtime.** Purchase CAPI sends run through `mapWithConcurrency` (10 at a time) and use `AbortSignal.timeout`, so a hung Meta endpoint cancels instead of piling up. Previously up to 100 retries ran one by one at 3 seconds each.
- **Stuck orders give up.** `purchaseCapiAttempts` counts failed deliveries, at most one per order per run; after 5 (or at once when Meta rejects the payload with Graph API code 100, which a retry cannot fix) the order is marked unrecoverable so it stops crowding out new orders in the 100-row retry query. The count and the give-up flag are carried forward when Eventbrite re-reports an order, so the budget never restarts. Timeouts, 5xx and 429 keep the full budget.
- **Credential and transient faults never spend the budget.** An expired Meta token (HTTP 400 code 190, 401, 403), a code 100 subcode 33 (pixel not accessible to the token) and any `is_transient` fault leave an order's attempt count alone and stay retryable, so replacing the token or waiting out an outage recovers every pending purchase. Every CAPI failure, including a first-pass rejection, appears in the returned errors. A failed sent-flag write after a successful Meta delivery is reported as `sent-flag:` and no longer counts as a failed delivery.
- **Stored CAPI state survives a missing token or failed read.** The state is read for every order; a failed read skips that order's upsert (and holds the cursor) instead of resetting a delivered or exhausted order to zero.
- **Cursor safety.** The next `changed_since` is the time the run started, not the time it ended, so an order changed mid-run is not skipped.

Closes the BUGS.md entries UNBOUNDED-SYNC-RUNTIME (both) and PERMANENT-RETRY-STARVATION (both).

**Files:** `src/pages/api/sync-orders.ts`, `src/utils/concurrency.ts`, `src/lib/capi.ts`, `src/lib/capiRetryState.ts`, `src/lib/eventbrite.ts`, `src/types/analytics.ts`, plus tests

## chore(ci): remove the weekly mutation audit workflow (2026-11-05)

- Deleted `.github/workflows/mutation-audit.yml`, `scripts/mutation-audit-summary.mjs` and `MUTATION-AUDIT.md`. The workflow opened a draft PR (#326) every Monday to carry a report that could never be merged and was never read. The owner closed #326 and disabled the workflow; this removes the files so it cannot return.
- `stryker.config.mjs` drops the `json` reporter (only the deleted script read it) and its stale comments. `npm run mutation:ratchet` is unchanged.
- Removed the two queued ENHANCEMENTS.md findings about the deleted workflow. The Mac-side `weekly-quality-audit.sh` launchd job still runs Stryker; that is global config and was left alone.

## fix(test): runtime smoke check fails open instantly, and lint stops scanning session worktrees (2026-11-05)

- `scripts/check-server-runtime.mjs` faked Upstash being offline by throwing a network error. `@upstash/redis` retries thrown fetch errors 5 times with exponential backoff, which outlasted the 1500ms ceiling in `src/lib/rateLimit.ts`, so every `postbuild` run logged "Timeout: Upstash rate limit check" instead of failing open at once. The stub now returns a 503 response, which is not retried and matches how a real outage looks. The log lines came from the isolated build copy (`gmd-server-runtime-*` temp directory) that `postbuild` loads, not from live requests.
- `eslint.config.js` now ignores `.claude/worktrees`. Nested session checkouts each carry a tsconfig and made `npm run lint` fail with "multiple candidate TSConfigRootDirs", which blocked pre-push.
- Verified: `npm run test:runtime` exits 0 with no timeout lines, `npm run lint` exits 0, Codex tier E review APPROVED.

## Geo route coverage and deployment guidance (2026-11-04)

- Added direct geo endpoint tests so the decoding regression cases count toward CI patch coverage. Corrected the older deployment lesson to match the Git branch configuration.

## Decode signup city names (2026-11-04)

- Decode the Vercel city header before returning geo data. Invalid city encoding leaves the optional city blank. Refresh older session caches without reusing the encoded HTTP response, so existing visitors also get readable city names.
- Added packaged API regression checks for encoded spaces, accented names and malformed headers, plus session-cache migration tests.

## Restore production deployments (2026-11-03)

- Replaced the environment-dependent ignored build command with Vercel Git branch rules that enable `main` and disable feature-branch previews. The previous command canceled production deployment of the merged New York ticket update, leaving the old Notify Me button live.

## New York ticket metadata (2026-11-03)

- Removed stale ticket placeholder metadata and recorded the live ticket link in the show history.

## New York event copy (2026-11-02)

- Replaced the November 13 show description with the requested first Friday date copy.

## New York ticket link (2026-11-02)

- Added the City Winery ticket link for the November 13 Manhattan show using the existing ticket button flow. Added the required start time, end time and price from the City Winery listing.

## fix(vercel): skip Preview builds so deployment storage stays under the free tier (2026-10-26)

- Vercel warned the team had used 100% of the 10 GB Deployment Storage. Cause: every branch push stored a ~200 MB Preview build (60 deployments existed, 46 of them Previews). Added `ignoreCommand` to `vercel.json` so only production builds run (`VERCEL_ENV`; exit 0 means skip). No CI workflow uses Previews (Playwright serves `dist/client` locally). Trade-off: the manual `npm run test:smoke:preview` script (`package.json`) needs a Preview URL, so it has nothing to test until Previews are turned back on. Skipped builds still appear as Canceled deployment records.
- Deleted 57 old deployments (kept the 3 newest production; the production alias was confirmed to point at a kept one afterwards). Project retention was already 7 days.

## test(notifications): cover producer-notification branches to satisfy patch-coverage gate (2026-08-27)

- PR #230's patch-coverage gate failed at 75.6% (168-line threshold requires 80%) on the producer-notification commit below. Extracted `reportClaimFailure()` (and its `PortalSignupData` type) out of `ContestantPortal.tsx` into `src/components/reportClaimFailure.ts` so it can be unit-tested directly, without a full jsdom render of `WaiverPanel` (its `ResizeObserver`-based unlock never fires in jsdom, since `clientHeight`/`scrollHeight` are always 0 there) — this also fixed a `react-refresh/only-export-components` lint error the export had introduced.
- Added `test/stage-waiver.test.ts` (previously zero coverage), covering the signer/producer dual-send success and rejection paths.
- Split the 3-line `import { waiverReceiptWithText, producerWaiverNotification }` in `contestant-claim.ts`, `contestant-open-claim.ts`, and `contestant-show-claim.ts` into two single-line imports — the coverage tool's exclusion regex only recognizes single-line imports as unexecutable (see the new ENHANCEMENTS.md entry), so Prettier's line-wrapped form was flagged "uncovered" even though the underlying logic was already exercised by each file's existing tests.
- Verified: `npm run check` -> 0 errors, `npm test` -> 1243/1243 pass, `DIFF_BASE_SHA=origin/main DIFF_HEAD_SHA=HEAD node scripts/diff-coverage.mjs` -> 168/178 changed lines covered (94.4%), passing the 80% gate.

## feat(notifications): producer notification emails and PostHog failure parity for lead/waiver flows (2026-08-27)

- **Lead capture** (`src/pages/api/capture-lead.ts`): a successful Spice List/waitlist signup only synced to Kit and never emailed the producer. Added `producerLeadNotification()` (`src/data/emails.ts`) and an awaited, try/caught `sendMail()` call gated on `NOTIFICATION_EMAIL` being set; failures route through the existing `alertOps({flow:"lead", stage:"success_email"})` path instead of throwing.
- **Waiver/claim flows** (`contestant-claim.ts`, `contestant-open-claim.ts`, `contestant-show-claim.ts`, `stage-waiver.ts`): none of the four ever notified the producer, only the signer. Added a shared `producerWaiverNotification()` template and changed each route's single signer-receipt send into a `Promise.allSettled` dual send (signer receipt + producer copy), so a producer-email failure can never block or delay the signer's own receipt; each leg alerts independently via `alertOps` with its own `stage` (`receipt_email` / `producer_notify_email`).
- **PostHog failure parity**: `LeadCaptureModal.astro`, `HomeSignup.astro`, `NotifyModal.astro`, `StandaloneWaiverForm.tsx`, and `ContestantPortal.tsx` caught failures via `reportFailure()` only, with no PostHog signal — a failed lead signup never even ran `identifyLead()`, so nothing in PostHog was tagged with the person's email. Added `trackError()` calls (matching `useApplyForm.ts`'s existing pattern) to all 8 catch sites across these 5 files, each carrying the typed email so failed attempts are now queryable in PostHog by email, not just recoverable from session replay.
- Does not include a fix for the underlying dead Zoho mailer itself (missing `ZOHO_SMTP_USER`/`ZOHO_SMTP_PASS`/`NOTIFICATION_EMAIL`/`ALERT_WEBHOOK_URL` in Vercel production) — that's a credential gap, not a code change, reported separately.
- Found and logged, not fixed here (pre-existing, out of scope): `zohoMailer.ts`'s `sendMail` has no bounded SMTP timeout, sitewide — see BUGS.md.
- Verified with `npm run check` (0 errors, 308 files).

## fix(ops): the security-rules gate stops drifting silently, and applicant emails stop reaching the public alert topic (2026-09-02)

Two HIGH findings from the Codex 2026-08-12 review rounds, both open since the emulator suite and the push alert channel shipped.

- **The Firestore/Storage rules job was advisory, not a gate.** `.github/workflows/ci.yml` has run `npm run test:rules` as its own job since PR #135, but the required-check list documented in `scripts/setup-branch-protection.sh` (and in `docs/security/REMEDIATION.md`, mirroring the "Protect Main" ruleset) still named only `Lint, Types, Test, Build`. Adding a CI job does not add a gate: an unlisted job is advisory, so a red rules job could merge green, and that job is the only thing standing between a `firestore.rules`/`storage.rules` regression and production (a rules/client mismatch took the apply form down for a week in July 2026). Both files now name `Firestore/Storage rules (emulator)` too. Being honest about how far that goes: the enforcement is a GitHub ruleset that no file here can read or write, and `setup-branch-protection.sh` is commented out in full (protection on a private repo needs GitHub Pro), so this closes the drift, not the gate. The gate closes when an operator adds the string in Settings (see the operator step below), and the finding stays open in `BUGS.md` until someone confirms it. What did change: all three files now say in writing that the second check is not live yet, and new `test/required-checks.test.ts` is the tie that was missing between them. It parses the job names out of `ci.yml` and the `contexts` array out of `setup-branch-protection.sh` and fails on any drift in either direction, plus it pins the two properties that make requiring every job safe (no path filter on the trigger, no job-level `if:`), because a required check that can decline to report blocks the PR forever, which is the PR #139 deadlock.
- **The push webhook no longer leaks applicant addresses.** `alertOps` already withheld the `context` map from the ntfy body on the grounds that a topic URL is effectively public, but it sent `errorMessage` verbatim, and the cron summaries interpolate the recipient: `src/pages/api/cron/post-show.ts` and `followups.ts` build strings like "post-show email to priya@example.com: SMTP 535". Addresses are now redacted at the sink (`redactEmails`, applied by the new `buildWebhookBody`) rather than at each caller, so no future caller can reintroduce the leak, and the unredacted message still reaches the producer over the email channel. Redaction runs BEFORE the 2000-char bound, not after: a cut landing inside an address, which the multi-failure cron summaries make a real case, would otherwise leave a fragment with no `@` left in it, which no address pattern can find and which still names the applicant. The diagnosis survives redaction; only the identity is removed. The pattern is deliberately broader than a conventional address shape, because the redactor has to cover every address the app lets in: `src/utils/validateEmail.ts` accepts any non-space, non-`@` character in the local part, so a first pass restricted to `[\w.+-]` matched none of `priya!@example.com` and sent the whole address through. Over-redacting text merely shaped like an address (a versioned package spec) is the safe direction, since the full text is on the alert email. `test/ops-alert.test.ts` pins all of it, including the truncation ordering, the punctuation local parts and the context-never-sent rule. Two later review rounds moved the pattern again; where it landed is the last bullet below.
- Also folded the unattended pass's scratch item lists into the docs they belong in and gitignored the pattern (`.claude-*`), and left `[PUSH-GUARD-BYPASS]` open in `BUGS.md` with the fix written out: `.husky/pre-push` guards the checked-out branch instead of the refs it receives on stdin, so `git push origin HEAD:main` from a feature branch still slips past it. Every write to a git hook is refused in an unattended pass, so it needs an authorized session.
- The first Codex round on this same work filed three HIGH findings. Two are folded in above (the local-part gap in the redaction pattern, and the overclaiming that treated a documented required check as a live one). The third, that requiring every `ci.yml` job and banning job-level `if:` is a repo-wide policy beyond the finding's scope, is recorded as a won't-fix decision in `BUGS.md`: that policy is the owner's, is written in the `ci.yml` header since 2026-07-14, and the test asserts it in the two files that can drift from it rather than inventing it.
- **A second Codex round found the redaction pattern was still narrower than the validator, on the other half.** The first fix widened the local part to match everything `validateEmail` accepts and said so in a comment, but the domain half was rewritten at the same time into `[^\s@.]+(?:\.[^\s@.]+)+`, which requires exactly one dot between labels. The validator's `[^\s@]+\.[^\s@]+` asks only for one dot with at least one character on either side of it somewhere in the domain, and its `[^\s@]` classes treat a dot as an ordinary character, so `priya@exa..mple.com`, `priya@.example.com` and `priya@example.com.` are all accepted at the apply form and matched by NEITHER pattern, which is not a partial redaction but the whole address published to the public topic. That round widened the domain half again and asserted the coverage relation in `test/ops-alert.test.ts` for the first time, running every candidate through the real `validateEmail` before requiring it to disappear from the webhook body. A bare `@garammasaladating` handle is still left alone, since an address needs a local part.
- **The drift test now reads the third file it was documented as guarding, and the advisory allowlist exists.** `docs/security/REMEDIATION.md` and `BUGS.md` both said `test/required-checks.test.ts` failed when three files drifted apart, and it read two: the human-facing `- Require status checks:` line in the doc was unchecked, which matters because that line is the click path an operator types into the ruleset by hand, so a stale name there hands out a check name no job reports. The test parses that line (semicolon-separated, since a check name has commas of its own) and asserts it equals the `contexts` array, and the doc now states the format so an editor knows the line is parsed. Separately, the test's header offered a named exception list for jobs that deliberately do not gate, and no such list existed. It does now: `ADVISORY_JOBS`, empty, one entry per job with the reason it does not gate, exempting only those jobs from the set-equality and no-`if:` assertions, plus a test that every entry names a real ci.yml job and carries a reason. A promised escape hatch that does not exist is the same failure as an undocumented one: the next person adding an advisory job finds no list and edits the assertion instead.
- The second round also reported an extra blank line at the end of `BUGS.md` (`git diff --check`), fixed here, and its three fixed findings are out of `BUGS.md` and `ENHANCEMENTS.md` per the doc routing: what stays open there is the operator's ruleset click path and the won't-fix decision.
- **A third Codex round: the coverage claim was asserted against a table, not against the grammar, so it could still go stale.** The second round's test ran each address through `validateEmail` and then through the redactor, which proves the ten addresses in the table are covered and nothing else. The claim written above them, and in the code comment, was that the redactor covers everything the validator accepts. A future loosening of `validateEmail` accepts a new shape, the table does not know about it, the suite stays green and the address ships. Both halves are fixed rather than the wording. The redactor no longer describes an address at all: it is `[^\s@]+@[^\s@]+`, a run, an `@`, a run, with the validator's one extra requirement (the dot) dropped instead of restated, so it is a superset of the front door by construction and there is no rule left in it to fall behind a widened validator. Restating someone else's grammar in a second place is what failed in both earlier rounds, so this round removed the restatement instead of correcting it a third time. And the test now sweeps the input space instead of remembering examples: every string up to eight characters over `a @ .`, every string up to seven over `a @ . space` (31,684 candidates, covering how many `@`s, where the dots fall, and how `trim()` and `\s` treat the edges), plus every printable ASCII character, tab, newline, non-breaking space, `é`, an emoji and a fullwidth full stop dropped into each of seven structural positions of an address. Every candidate `validateEmail` accepts must leave no `@` behind. Loosen the front door in any way those sweeps can express and this fails, with no row for anyone to remember to add.
- **The advisory-job escape hatch did not actually work.** `test/required-checks.test.ts` told the next person adding a non-gating CI job that it costs one line in `ADVISORY_JOBS`, while its own parser-sanity check asserted the job list equalled exactly `["check", "rules"]`. Adding any third job failed that assertion, with a message about the parser rather than about the job, in a file the person adding the job had no reason to open. The guard now asserts the known jobs are present rather than that they are all there is (the required-context lists likewise have a floor rather than an exact count), which is all a non-vacuity guard needs: the tests that decide whether a job gates are the set-equality ones below it, and they already exempt declared advisory jobs. Adding an advisory job is now the documented one-line edit.
- Also corrected a comment that had been wrong since the second round and was repeated into `CHANGELOG.md` and `LESSONS.md`: it said the validator allows dots anywhere but the first and last position of the domain, while its own examples (`priya@.example.com`) showed a leading dot being accepted. `[^\s@]` includes dots, so the only real requirement is one dot with a character on either side of it somewhere in the domain, which also makes `priya@example.com.` and `priya@..a` valid front-door addresses. A wrong sentence about a security boundary is how the next person decides a pattern is fine without checking it.
- **A fourth Codex round: the redactor stopped at the first address in a run, and beheaded the second instead of removing it.** `[^\s@]+@[^\s@]+` is greedy and its runs cannot cross an `@`, so on `priya@example.com,raj@other.example` the domain run swallowed the comma and `raj` with it, then stopped: the match was `priya@example.com,raj`, and `@other.example` stayed in the public body. Both local parts were gone and the second domain was published, which on a personal address still names the person. That is not a hypothetical separator: the cron summaries join their own failure lines with newlines, but each line embeds a caught exception's message, and SMTP and transport errors list rejected recipients comma-separated with no space. The `@`-joined run now repeats (`[^\s@]+(?:@[^\s@]+)+`), so a whole `@`-joined chain redacts as one unit, which is the same over-redaction direction the rest of the pattern already takes. The repetition adds no backtracking ambiguity, since no run can match the `@` that separates it from the next. The sweep had the matching blind spot, and it was structural rather than a missing row: it fed one address at a time into a whitespace-delimited wrapper, so nothing it could generate expressed adjacency. There is now a composition sweep of the same kind as the grammar one, pairing addresses the real `validateEmail` accepted (sampled evenly across both structural sweeps, not hand-picked) and joining them with every character in the character sweep plus the empty string. What it asserts is that no `@` survives still attached to text, since a lone `@` between two redactions is the same thing the `@garammasaladating` case deliberately leaves alone.
- **The advisory allowlist exempted four job names it never listed.** `ADVISORY_JOBS` was a plain object and membership was tested with `job.id in ADVISORY_JOBS`, which walks the prototype chain, so a `ci.yml` job named `constructor`, `toString`, `valueOf` or `hasOwnProperty` answered true and was dropped from the gating set with no entry in the list at all: an undeclared advisory job, the precise failure the list exists to make impossible, and one the parser's job-id pattern accepts. It was latent while the parser guard pinned the job list to exactly `["check", "rules"]` and became reachable when the round before this one relaxed that guard to a membership check, which was the right relaxation for the reason recorded above. `ADVISORY_JOBS` is now a `Map`, which also avoids the mirror problem on the writing side (a `__proto__:` key in an object literal sets the prototype instead of adding an entry), membership goes through one `isAdvisory()` helper so no later caller can reintroduce `in`, and a test runs those four names through the real parser and the real predicate to pin that they gate.
- **A fifth Codex round: the pin for that fix denied the escape hatch to the four names it pinned.** The regression test added above asserts that `constructor`, `toString`, `valueOf` and `hasOwnProperty` come back non-advisory from the real parser and the real predicate, and it asserted that as a hard-coded `[]`. Correct while `ADVISORY_JOBS` is empty, wrong the moment someone declares one of those ids advisory the way the file tells every other job id it can be declared: the entry would have a reason and a matching `ci.yml` job, would satisfy the "declares every advisory job against a real ci.yml job" test beside it, and would still fail this one with a message about `Object.prototype` keys. That is the same failure the round before last fixed in the parser guard, which pinned the job list to exactly `["check", "rules"]` and greeted anyone adding a third job with a complaint about the parser. The expectation is now derived from the allowlist itself (`inherited.filter((id) => ADVISORY_JOBS.has(id))`), which evaluates to `[]` today, so the prototype-chain regression stays pinned bit for bit while a declared exemption is allowed to be one. Reintroducing `in` on a plain object still fails it, since the four ids would then answer advisory while the map lists none. `LESSONS.md` carries the general form: a regression test asserts the invariant against the source of truth, not a snapshot of what the source of truth says today, because "no prototype name is exempt" and "nothing is exempt unless listed" agree only while the list is empty.

**Operator step:** the ruleset is the real enforcement and lives in GitHub, not in this repo. Open the repo on GitHub, then Settings, then Rules, then the "Protect Main" ruleset, and under "Require status checks to pass" add a second check named exactly `Firestore/Storage rules (emulator)` (copy the string, the parentheses and spacing must match `ci.yml`'s job name character for character). Until that is added, this change only fixes the documentation of the gate, not the gate. To confirm it took: open any PR, and the merge box should list two required checks instead of one.

**Files:** `.github/workflows/ci.yml`, `scripts/setup-branch-protection.sh`, `docs/security/REMEDIATION.md`, `src/lib/opsAlert.ts`, `test/required-checks.test.ts`, `test/ops-alert.test.ts`, `BUGS.md`, `LESSONS.md`, `.gitignore`

## fix(tests): repair the 75 failing smoke tests (2026-10-21)

The weekly smoke suite had failed every run since August, and the same 75 cases failed on Node 22 and Node 24. The site was fine and the tests had gone stale: the HomeSignup, LeadCaptureModal and NotifyModal tests now complete the optional phone step before expecting success, the footer test checks the data driven city list by shape instead of five fixed cities, the city page test checks the heading is in the page (it is hidden at 1024px and below by design), the waiver test uses the waiver checkbox, and the Firebase mock answers `accounts:lookup`. The Apply happy path now proves auth, photo upload and the Firestore write are reached in order; the real success path stays with the daily synthetic monitor because the Firestore write channel cannot be faked with a canned reply. The full suite passes 319 of 320 on Node 24 (one third party accessibility flake retried green, queued in BUGS.md).

**Files:** `tests/smoke/critical-flows.spec.ts`, `tests/smoke/site.spec.ts`, `LESSONS.md`

## chore(runtime): move the project to Node 24 (2026-10-19)

Node 22 moves to maintenance, so `.nvmrc`, `engines.node` (now `>=24.15.0 <25.0.0`, the floor set by jsdom's dependencies), all seven CI `setup-node` steps, README and CONTRIBUTING now name Node 24. Vercel reads `engines.node`, so production follows. `@types/node` moved from 26 to 24 so the types match the runtime major. Node 24 bundles npm 11, which matches the lockfile writer. Verified on Node 24.22.0: `npm ci`, lint, `astro check`, 1,304 unit tests and `astro build` all pass.

## fix(deps): remove sprintf-js from the dev tree to close Dependabot alert #111 (2026-10-19)

`sprintf-js` (denial of service through unbounded precision specifiers) has no patched release: 1.1.3 is the latest and is also affected. It only reached the project through Lighthouse CI: `@lhci/cli` to `@lhci/utils` to `js-yaml@3` to `argparse@1`. Bumping the parent was not an option because `@lhci/cli` 0.15.1 is already the latest, and forcing `js-yaml@4` would break `@lhci/utils`, which still calls the removed `yaml.safeLoad`.

`js-yaml@3` only imports `argparse` in its own command line tool, never in the library code Lighthouse uses, so an `overrides` entry now points that one edge at `argparse@2.0.1`. That version has no dependencies and was already in the lockfile, so no new package is added. `sprintf-js` and the nested `argparse@1.0.10` are gone from `package-lock.json`. Dev tooling only, nothing ships to the live site.

**Files:** `package.json`, `package-lock.json`

## fix(deploy): stop installing dev-only tools on Vercel (2026-10-19)

Every Vercel build installed `firebase-tools` and `@lhci/cli`, two dev-only tools the site never uses at build or run time. They were the source of all the deprecated package warnings in the build log (rimraf, inflight, glob, node-domexception, json-ptr) and of the `re2` install script note. Those old versions are pinned inside the two tools, so they cannot be upgraded away.

The Vercel install command is now `npm ci --omit=dev`. Everything the build needs (`astro`, the Vercel adapter, `firebase`, React) already lives in `dependencies`. A production-only install followed by the full `npm run build`, including the after-build runtime check, passes locally with neither tool present.

Left alone on purpose: the chunk size note comes from the server bundle, so it does not affect what visitors download, and `cache-dir` is a Vercel side setting. The Vercel project Node setting still says 24.x while `package.json` pins 22; that is a dashboard change, not a repo change.

**Files:** `vercel.json`

## fix(runtime): restore ticket redirects and API startup (2026-10-19)

Ticket clicks returned Vercel's `FUNCTION_INVOCATION_FAILED` because `@astrojs/vercel` 11.0.13 (arrived via the October Dependabot bumps) made the server entrypoint import the adapter's build-time code, including Rolldown. Rolldown's native binary is not shipped to the deployed function, so the shared server crashed on startup before handling ticket, form or lead requests. Astro fixed this upstream in 11.0.14 (withastro/astro#18328) by moving the shared constants into an import-free module. The adapter is now on 11.0.16; no bundler override is needed. The lockfile picked up in-range patch and minor updates to shiki, side-channel and a few other transitive packages.

The build also starts a copy of the packaged server outside the checkout, with credentials removed and external fetches blocked. It checks API module loading, the ticket links rendered on the tickets page, attribution forwarding, location lookup and form validation guards. This gate runs before a Vercel build can complete. Rebuilding with adapter 11.0.13 fails the check with the exact production native binding error; 11.0.16 passes with 29 API modules and two ticket redirects.

Verification: 1,304 unit tests passed, lint passed and Astro reported zero errors or warnings. The production build and isolated runtime check passed. Live release verification remains an owner action after merging.

Both actual ticket anchors opened the expected tabs at desktop and mobile sizes with no page errors. The broader critical-flow browser suite passed 12 of 24 cases; form fixture and selector failures are recorded in `BUGS.md` for the overnight lane. Successful live form delivery is not claimed by the runtime guard checks.

## feat(events): new Philadelphia show Dec 6 at Next In Line Comedy (2026-10-11)

Sunday December 6 2026, 6:30 to 8 PM, BYOB, tickets on the venue's Eventbrite (ID 2002925676616). Appears on the tickets page, home shows section and gets the `/events/philadelphia-2026-12-06` landing page with Event JSON-LD. Date, time and venue verified against the live Eventbrite listing; the venue matches the existing `VENUE_NEXT_IN_LINE` constant exactly, so no new venue was added. A pin test in `test/events.test.ts` protects the date, times and venue from accidental edits.

**Files:** `src/data/events.ts`, `test/events.test.ts`, `EVENTS-HISTORY.md`

## fix(deps): clear the 11 production advisories blocking every Dependabot PR (2026-10-11)

Eight Dependabot security PRs were all failing CI and none of them could ever pass. The audit gate checks the whole production dependency tree, so each PR fixed one advisory while its own CI still saw the other seven. Four of the advisories had no Dependabot fix at all: `@firebase/firestore` pins `@grpc/grpc-js: ~1.9.0` and the patch is 1.13.6 or newer, so the fix sits outside the range firebase allows and no firebase release changes that.

Resolved in one lockfile pass plus one override, taking the gate from 11 production advisories (10 high, 1 moderate) to zero. The repeat cause is fixed too: Dependabot `groups:` default to version updates only, which is why security advisories arrived one PR each, so a `security` group with `applies-to: security-updates` now batches them.

`src/utils/locationDisplay.test.ts` was the other half of the deadlock. It hand rolled a Firestore `Timestamp` and asserted it with a single cast, which breaks whenever the vendor type changes shape, and that is the type error that killed the 32 package group PR #288. The four other test files that fake a `Timestamp` all use `as unknown as`, so this one now matches them. Its `income` fixture also held a stale bracket written with an en dash that `INCOME_OPTIONS` no longer contains.

**Verification:** lint passed, `astro check` 0 errors across 317 files, 1303 tests passed across 99 files, build completed, and `npm audit --audit-level=high --omit=dev` reports 0 vulnerabilities.

**Files:** `package.json`, `package-lock.json`, `.github/dependabot.yml`, `src/utils/locationDisplay.test.ts`, `docs/security/REMEDIATION.md`

## feat(events): reschedule Philadelphia and add Chicago (2026-09-28)

Philadelphia is now Sunday October 4 2026 from 7:30 to 9 PM at Next In Line Comedy. Chicago is now Saturday October 24 2026 from 6 to 7:30 PM at The Lincoln Lodge. Both shows use their live Eventbrite listings and receive updated event landing pages with Event JSON-LD. Event schema generation now respects each show's IANA timezone, so Chicago publishes its correct Central Time UTC offset.

**Files:** `src/data/events.ts`, `src/utils/eventSchema.ts`, `src/utils/timezone.ts`, `test/events.test.ts`, `src/utils/eventSchema.test.ts`, `src/utils/timezone.test.ts`, `EVENTS-HISTORY.md`

## feat(mixers): guest confirmation emails + auto waitlist state once a mixer ends (2026-09-15)

PR #272. Two related gaps in the mixer RSVP flow, both surfaced by tonight's Romae mixer.

- **RSVPs now get an email.** `/singles-mixers`' FAQ already promised "we will email you the details too", but `notify-mixer-rsvp.ts` only ever emailed the owner. It now sends a best effort guest email too, mirroring the applicant welcome pattern in `notify-application.ts`: `mixerRsvpDetails` while the mixer is still upcoming, `mixerRsvpMissed` once it has ended. `isMixerUpcoming()` is the single shared source of truth for "has this mixer ended" that the API route, `singles-mixers.astro` and `cuffing-season.astro` all read, instead of each computing it separately.
- **cuffing-season.astro now handles a mixer that already happened.** This page (the share link for one specific event) had no such handling at all: it would keep showing the RSVP form and sending every submitter, and every returning device, to a Partiful invite for an event that was long over. It now checks `isMixerUpcoming()` the same way `singles-mixers.astro` already did: once the mixer's end time passes, the page swaps to "This Event Has Already Happened" plus a waitlist signup, the head script stops auto redirecting returning devices to a dead invite, and a failed submit shows an inline error instead of sending the person to Partiful. Pointing `NEXT_MIXER` at a real future date brings the live event copy back automatically, on both pages.
- **singles-mixers.astro's past state copy reworded to match:** "This Event Has Already Happened. Add your name to the list below and we will email you the moment the next mixer is on the calendar."

**Files:** `src/data/emails.ts`, `src/pages/api/notify-mixer-rsvp.ts`, `src/data/mixers.ts`, `src/pages/cuffing-season.astro`, `src/data/cuffing-season.ts`, `src/pages/singles-mixers.astro`, `test/notify-mixer-rsvp.test.ts`

## fix(mixers): RSVP failures still reach Partiful, form errors say what is wrong (2026-09-12)

PR #265 follow-up covering the two functional gaps and the open CodeRabbit threads.

- **Nobody misses the party on our error.** When saving the RSVP fails on valid input, the person is sent to Partiful anyway instead of being stranded on "Something went wrong": cuffing-season always redirects, singles-mixers redirects while the mixer is upcoming and falls back to an honest inline error once it has passed (no live invite to send anyone to). The owner is still paged with the person's name and email via the keepalive failure alert, so the lead is recoverable either way. The returning-visitor storage key is not set on failure.
- **Specific errors before the server is ever involved.** Both forms now validate client-side with the same `validateEmail` the apply form and `/api/capture-lead` use: a bad email says "Please enter a valid email address", a missing name says "Please enter your name.", errors appear inline after leaving the field (with `aria-invalid` and `aria-describedby` wiring) and the submit button stays disabled until both fields are valid. The generic failure copy is now reserved for genuine server failures.
- **One shared module instead of two near-duplicate scripts.** The whole flow lives in `src/lib/mixerRsvpForm.ts` with 9 DOM tests; each page's `<script>` is a TS-free init call, which also clears the known dev-server 500 on TypeScript inside `.astro` scripts for these two pages.
- **BUGS.md scope correction per CodeRabbit.** `verify-turnstile.ts` was removed from the mail-spam Origin-auth entry (it sends no mail and reads no name or email) and got its own entry for the config-dependent fail-open when `TURNSTILE_SECRET_KEY` is unset.

**Files:** `src/lib/mixerRsvpForm.ts`, `src/lib/mixerRsvpForm.test.ts`, `src/pages/cuffing-season.astro`, `src/pages/singles-mixers.astro`, `src/data/cuffing-season.ts`, `src/data/mixers.ts`, `BUGS.md`

## feat(events): new Philadelphia show Sep 27 at Next In Line Comedy (2026-09-02)

Sunday September 27 2026, 7:30 to 9 PM, tickets on the venue's Eventbrite (ID 1999515971095). Appears on the tickets page, home shows section and gets the `/events/philadelphia-2026-09-27` landing page with Event JSON-LD. Details verified against the live Eventbrite listing.

**Files:** `src/data/events.ts`

## refactor(events): plain language ticket source labels + Aug 28 Philly correction (2026-09-02)

The `TicketSource` values `eventbrite-owned` and `external` said nothing about who actually sells the tickets, and `external` lumped two different situations together. New values: `our-eventbrite` (our account, order data and purchase tracking available), `their-eventbrite` (a venue or promoter's Eventbrite account, clicks only), `other-platform` (non-Eventbrite ticketing like City Winery and DC Comedy Loft) and `none` (TBA notify-me cards with nothing on sale yet). Every entry remapped mechanically by URL; zero behavior change, code still only branches on "is this our account".

Data correction in the same pass: the Aug 28 Philadelphia show was ticketed on Next In Line Comedy's own Eventbrite (owner confirmed), so its entry moves from our-account to their-account.

The order-sync filter was extracted into an exported `orderSyncableEvents()` helper with its own test (`test/sync-orders.test.ts`) pinning the semantics: only our-account shows with a listing ID sync, and a their-eventbrite listing with a real public ID (the Los Angeles case) stays excluded. This satisfies the CI patch coverage gate on the changed line.

**Files:** `src/data/events.ts`, `src/pages/api/sync-orders.ts`, `src/pages/events/[slug].astro`, `src/lib/eventbriteContent.ts`, `src/utils/eventSchema.test.ts`, `test/go-redirect.test.ts`, `test/sync-orders.test.ts`

## fix(apply): CodeRabbit review round on PR #244 (2026-08-31)

Seven review findings addressed on the apply overhaul before merge (one refuted as a false positive):

- `firestore.rules`: an empty `photoPaths` list is now only accepted together with `photoUploadFailed: true`, so no application can exist with zero photos and no follow-up indicator (two new emulator tests pin it; still safe to deploy before or after Vercel).
- `/api/alert-failure`: the Redis dedupe key now carries a SHA-256 digest of the identity instead of the raw email or URL (no PII in key metadata), and when delivery fails on EVERY channel the dedupe claim is released so the next report of the incident pages instead of being suppressed for an hour. `alertOps` now reports whether any configured channel actually delivered.
- `useApplyForm`: the completed-application lead flip is guarded on the captured email, so correcting your email mid-form can never mark the old email's lead as completed.
- `ApplicantModal`: the photos-failed notice carries `role="alert"`.
- The synthetic monitor's values now each CROSS the former caps that rejected real applicants (height 23 chars vs old 20, phone 38 vs old 20, pitch ~2,400 vs old 2000), so a regression to any old limit fails the monitor.
- Test fixture fixes: `submittedAt` added to the ApplicantCard fixture (required by the `Application` type).

## fix(apply): no human ever hits a length limit again, photo failures stop losing applicants, abandoned forms still leave a lead (2026-08-30)

The apply form worked for short answers (the synthetic monitor stayed green) but rejected real people: Firestore rules capped every text field (pitch 2000, phone 20, height 20, type 50 vs a form maxLength of 200) and the form never validated lengths, so a long pitch or "5 feet 8 inches (172cm)" died at submit with "Missing or insufficient permissions" and the whole application was thrown away. Confirmed victims since alert emails started working Aug 27: Akshay (Aug 30, Edmonton) and Dua (Aug 27, retried 4 times producing 4 duplicate alert emails).

- **Invisible anti-bot ceilings replace human-facing limits.** New `src/lib/applicationFieldLimits.ts` is the single source of truth: free text 1,000 chars, pitch 50,000 (a 20-page essay), email 320 (RFC max), phone 50, instagram 100. `firestore.rules` caps are 4x the client caps because rules `size()` counts bytes while JS `.length` counts UTF-16 units, so anything the client accepts provably passes the rules. Removed the `maxLength={200}` on the type field (the deployed rules capped it at 50, a live rejection trap). `getFieldErrors()` now validates every ceiling with a plain-words inline error on the field itself, so on the rare crossing the applicant is told exactly what to trim instead of losing everything.
- **Photo upload failure no longer costs the application.** The document is written with whatever photos succeeded plus `photoUploadFailed: true`, the success panel tells the applicant to DM photos to @garammasaladating, a `photo_upload` failure alert still pages, and the admin dashboard shows a "Photos failed" pill (`ApplicantCard`, `ApplicantModal`). Storage path extensions are sanitized to `/^[A-Za-z0-9]{1,10}$/` with a `jpg` fallback so a filename like "holiday photo.HEIC" can never produce a rules-rejected path (closes the PHOTO-PATH-MISMATCH review finding).
- **Progressive contact capture.** On blur of a valid email the form silently creates a lead (`source: apply_form_partial`) via the existing capture-lead path, then updates it as phone, instagram and name get filled; a completed application flips the lead to `apply_form_completed`. An abandoned form now still leaves reachable contact info. `capture-lead`/`update-lead` APIs, `validLead()`/`validLeadContactUpdate()` rules, the admin Waitlist tab and CSV export all carry the new name and instagram fields.
- **One failure incident = one email.** `/api/alert-failure` dedupes on `alert:{flow}:{stage}:{identity}` via atomic Upstash `SET NX EX 3600`, failing open when Redis is down (an alert channel never fails closed). Dua-style retry storms now page once per hour per incident.
- **Alert emails no longer corrupt URLs.** `zohoMailer` sends body text as base64 instead of quoted-printable, fixing `?city=Edmonton` rendering as `city�monton`.
- **The monitor now submits like a real person.** `apply-monitor.spec.ts` fills a multi-paragraph pitch, `5'8" (172 cm)` height and a formatted phone, so a future length-contract break pages within 6 hours instead of surfacing as angry applicants. Emulator rules tests pin the contract: a 40,000-char pitch, emoji-heavy text, spelled-out height and formatted phone are ACCEPTED; `photoPaths: []` + `photoUploadFailed` accepted; non-bool `photoUploadFailed` rejected.
- Also closes the long-open CRITICAL apply-outage entry in BUGS.md: its blocking operator step (the #135/#208 rules deploy) verifiably landed (drift check green, monitor green 10 straight runs), and this change fixes the remaining mechanism that rejected real applicants.
- Verified with scoped vitest (capture-lead, update-lead, alert-failure, admin-leads, waitlist-tab, application types: all passing) and `npm run test:rules` (45/45 passing including the new contract pins).

**Operator step:** `firebase deploy --only firestore:rules` (pure loosening, safe to run before or after the Vercel deploy; it is what un-breaks Akshay/Dua-style submissions).

**Files:** `src/lib/applicationFieldLimits.ts`, `firestore.rules`, `src/components/apply/useApplyForm.ts`, `src/components/ApplyPage.tsx`, `src/components/apply/ApplySuccessPanel.tsx`, `src/data/copy.ts`, `src/types/application.ts`, `src/components/admin/ApplicantCard.tsx`, `src/components/admin/ApplicantModal.tsx`, `src/components/admin/WaitlistTab.tsx`, `src/pages/api/capture-lead.ts`, `src/pages/api/update-lead.ts`, `src/pages/api/admin/leads.ts`, `src/pages/api/alert-failure.ts`, `src/lib/leadSubmission.ts`, `src/lib/failureAlert.ts`, `src/lib/zohoMailer.ts`, `test/rules/*.rules-test.ts`, `test/capture-lead.test.ts`, `test/update-lead.test.ts`, `test/alert-failure.test.ts`, `tests/synthetic/apply-monitor.spec.ts`

## fix(tickets): stop blocking the redirect on tracking calls, add loading state to same-tab CTA (2026-08-27)

- `/api/go/[slug].ts` was awaiting an unbounded Redis rate-limit check and a Meta CAPI call before sending the 302, so a slow Redis/Meta response stalled the entire ticket flow for up to ~10s. Both now run after the redirect via Vercel's `waitUntil()`, with a new 1.5s timeout ceiling on the Redis call (`src/lib/rateLimit.ts`) so it can never hang unbounded again.
- The same-tab "Get Tickets" CTA (`EventTicketCta.astro`, the page paid Instagram ads land visitors on, deliberately same-tab rather than `target="_blank"` because in-app browsers handle popups unreliably) gave no feedback while waiting. Added an instant loading state: label swap, spinner, `aria-busy`, click-guard, and bfcache restore (`src/lib/ticketCtaTracking.ts`).
- Post-review fixes (Codex, tier E): moved `getLimiter()` inside `enforceRateLimit()`'s try block so a malformed Upstash env value fails open instead of rejecting every one of the 11 routes that call it; the click-guard now calls `preventDefault()` so a second Enter/click during the loading window can't outrun the beacon-flush delay; added a regression test proving the redirect resolves before the backgrounded rate-limit/CAPI work settles.
- `LESSONS.md`: this exact symptom ("nothing happens for 5 to 10s after tapping Get Tickets") has now recurred twice for two different root causes. Recorded the rule that any checkout hop with a network dependency needs both a non-blocking backend and instant click feedback, not just one.
- Verified with `npm run check` (0 errors), `npm run build`, `npm run lint`, and `npm test`.

**Files:** `src/pages/api/go/[slug].ts`, `src/lib/rateLimit.ts`, `src/lib/rateLimit.test.ts`, `src/lib/ticketCtaTracking.ts`, `src/components/events/EventTicketCta.astro`, `test/go-redirect.test.ts`, `LESSONS.md`

## fix(deps): resolve npm audit high-severity findings via lockfile resync (2026-08-02)

The required Lint/Types/Test/Build CI check (`npm audit --audit-level=high --omit=dev`) started failing on every PR because 5 transitive packages (`astro`, `svgo`, `postcss`, `brace-expansion`, `tar`) were pinned in `package-lock.json` at versions inside their existing `package.json` semver ranges that carried known high-severity advisories; the ranges themselves were never violated, so this was not a lockfile drift or an invalid-version problem. A plain `npm audit fix` (no `--force`) moved each package forward to a newer version still inside its existing range: `astro` 7.0.7 to 7.1.6, `svgo` 4.0.1 to 4.0.2, `postcss` 8.5.16 to 8.5.25, `brace-expansion` 5.0.7 to 5.0.9, `tar` 7.5.19 to 7.5.22 (all patch or minor). Zero breaking changes, `package.json` untouched. 3 remaining moderate `@opentelemetry/core` findings (via `firebase-tools`) are devDependency-only and already excluded by the CI gate; logged as an open item in `BUGS.md` rather than forcing a breaking `firebase-tools` downgrade for a non-gating finding.

## fix(ci): stop the patch-coverage gate from failing already-tested code (2026-08-26)

- `scripts/diff-coverage.mjs` only checked Istanbul `statementMap` hits, so it never credited function-signature lines (which `@vitest/coverage-v8` proves covered only via `fnMap`/`f`, not `statementMap`) and it counted blank lines, comments, import statements and type declarations as "uncovered" even though no coverage tool can ever instrument them. This false-flagged well-tested PR #223 at 76.3% patch coverage against the 80% threshold. Now credits `fnMap`/`f` hits, excludes structurally uninstrumentable lines from the denominator, and rescues a Prettier-wrapped declaration's opener line when the next line's hit count proves the statement ran. Re-run against the same diff: 53/53 real lines covered (100%), 27 correctly excluded. See LESSONS.md.
- Verified with `npm run lint`, `npm run check` (0 errors), full `npx vitest run` (1228/1228 passing), and `npm run test:rules` (36/36 passing).

## fix(test): stop the Firestore rules-test suite from wiping its own fixtures (2026-08-26)

- `test/rules/public-write.rules-test.ts` and `test/rules/apply-flow.rules-test.ts` shared one hardcoded emulator project ID (`demo-garam-masala`), so Vitest's default parallel file execution let one file's `beforeEach(clearFirestore)` wipe a document the other file had just seeded mid-test, intermittently failing with a null `resource.data` evaluation error. Gave each file its own unique project ID so the emulator's built-in per-project isolation does the job instead of serializing the suite. See LESSONS.md.
- Verified with 4 consecutive full runs of `npm run test:rules` (36/36 passing each time), where before the fix this failed roughly 1 in 3 to 4 runs.

## fix(monitoring): close out 14 open GitHub issues from PostHog error tracking (2026-08-26)

- `elementFromPoint` crash on non-finite mouse coordinates in the custom cursor script (`BaseLayout.astro`), guarded with `Number.isFinite` (#186).
- Added `src/lib/safeStorage.ts`, a try/catch wrapper around `localStorage`/`sessionStorage`, and routed every production call site through it. WebKit throws `SecurityError` on storage access itself (not just quota) in Safari private browsing and partitioned in-app-browser storage (#197).
- Null-guarded `gl.createShader()`'s return value in `public/js/shader-app.js` before it reaches `gl.shaderSource()`, matching the null-check the surrounding code already expected two lines later (#209).
- Sanitized `FIREBASE_PROJECT_ID`/`FIREBASE_STORAGE_BUCKET`/`FIREBASE_ADMIN_CLIENT_EMAIL` in `scripts/check-rules-drift.mjs` and `scripts/synthetic-apply-verify.mjs` against a literal trailing `\n` in a GitHub Actions secret corrupting a constructed URL (#215, see LESSONS.md).
- Extended `classifyErrorEvent()` in `public/js/posthog.js` with four more third-party/browser-injection signatures (Firefox's `__firefox__`, Android WebView's "Java exception was raised", LastPass's `standardSelectors`, WebGL context-loss's "must be an instance of WebGLShader") so PostHog's Error Tracking stops filing GitHub issues for noise it already knows how to classify (#191, #190, #176, #169).
- Closed #187, #171, #167, #166 as already fixed by the `classifyErrorEvent` filter merged in PR #135 (2026-08-12): all four predate that filter and never recurred after it shipped.
- #210 and #161 have no stack trace reachable (no PostHog API credential in the repo) and stay open, logged in BUGS.md, rather than closed on an inference.

## chore(ops): apply outage blast radius counted from production data (2026-08-26)

- Closes the OUTAGE-BLAST-RADIUS backlog item. Read-only queries against
  production Firestore, Storage and the Firebase Rules release history
  (scratchpad one-off script, admin credentials in a subshell) sized the
  window: zero real applications landed between 2026-07-13T12:57Z and
  2026-08-21T13:56Z, against a monthly baseline of 21 to 42, so roughly
  35 to 45 applicants were lost. The bucket holds 421 real-sized orphaned
  photos from failed submissions (338 of them inside the outage window in
  22 retry clusters), left behind because the stale storage.rules also
  blocked the client's rollback delete. An earlier count said 572: it
  subtracted only the current photoPaths field, missing the two legacy
  schemas (photoUrl single string Mar to Jun, photoUrls array in Jul), so
  151 photos belonging to successful applications were miscounted as
  orphans. Of 579 real-sized photos, 158 are referenced by the 117 saved
  applications and 421 are true orphans. Rules release history shows the
  true timeline: a 2026-07-14T02:23Z publish opened the outage, a
  2026-08-19T19:15Z publish partially closed it (fully-filled forms only,
  which is how two applications landed on Aug 21 and 23) and the
  2026-08-26T04:11Z wrapper deploy closed it completely. No FAILURE alert
  email ever reached the owner's Gmail (searched including spam and
  trash); the alert path only existed after Aug 12 and its sends were
  swallowed server-side.

## feat(monitor): outage pages arrive from the show's own Gmail (2026-08-26)

- The synthetic monitor's failure pages reached the producer only as GitHub
  notification emails (deleted unread with the rest of GitHub's noise) or
  through the site's own alert path (dead exactly when the site's email is the
  broken thing, the July failure mode). New third channel: the workflow itself
  emails from garammasaladating@gmail.com through the Gmail REST API
  (scripts/send-pager-email.mjs, plain fetch, no new dependencies), placed
  last so a failing drill can never trigger the other pagers, with 10s
  request timeouts, a test_pager workflow_dispatch input for on-demand drills
  and a weekly Monday heartbeat that proves the Gmail credential is still
  alive. Reuses the garam-email-outreach OAuth client (gmail.send scope only,
  a smaller blast radius than an app password); its four values were added as
  repo secrets (GMAIL_USER, GMAIL_CLIENT_ID, GMAIL_CLIENT_SECRET,
  GMAIL_REFRESH_TOKEN) so the channel shipped live with zero operator steps.
  Rotating that credential means updating both repos.

## fix(monitor): synthetic cleanup deletes photos through the GCS API (2026-08-26)

- The verify step's photo cleanup called Firebase's storage v0 endpoint,
  which returns 403 for service account tokens no matter the scope, so the
  first run that ever reached cleanup crashed after a successful submit and
  stranded its synthetic document. The delete now uses the GCS JSON API,
  the surface service accounts are meant to use. Proven against the live
  bucket with the same token and object: v0 delete 403, GCS delete 204.
  This was the last broken step in the monitor; submit, rules drift check
  and Firestore verification all passed on run 32929338920 after the rules
  redeploy ended the August apply outage.

## fix(monitor): rules drift check reads the storage release correctly (2026-08-26)

- The drift check crashed on its storage target: it URL-encoded the release
  name "firebase.storage/bucket", and the Firebase Rules API rejects the
  encoded slash with 400 INVALID_ARGUMENT. The release name now goes into the
  URL verbatim. First surfaced on 2026-08-26, the first run in which the
  monitor had working credentials; the crash also masked the drift verdict on
  the firestore target it had already computed. Verified against the live
  API: the fixed script reports each target separately and exits nonzero on
  real drift.

## [Unreleased]: fix/monitor-pager-and-evidence (2026-08-19)

- **Synthetic apply monitor can no longer fail silently**: on failure it
  now opens or updates a GitHub issue assigned to the owner via the
  workflow token (GitHub emails natively, independent of the site's own
  alert path, which returned 200 while dropping every email for a
  week); the weekly pager heartbeat runs on always() instead of
  success(), because a permanently failing monitor also silenced the
  proof that the alert channel worked; and the Firestore verify and
  rules-drift steps run on always() so the diagnosis and the
  real-applicant impact can never again hide behind the failing submit
  step. Root cause of the outage itself (undeployed #135 rules
  rejecting every application since Aug 12) is diagnosed in BUGS.md
  with the one-command owner fix.

## fix(test-gate): CI patch-coverage gate + weekly scheduled mutation audit, replacing the toothless push-time Stryker check (2026-07-16)

Rearchitects the test and mutation gate into layers, the standard split between a fast blocking check and a slow periodic audit (see LESSONS.md).

- `scripts/diff-coverage.mjs`, wired into `.github/workflows/ci.yml`'s required "Lint, Types, Test, Build" job, fails a PR when the lines it actually changed in `src/**/*.{ts,tsx}` or `api/**/*.ts` are under 80% covered, using the vitest v8 coverage provider (`@vitest/coverage-v8`, new `coverage` block in `vitest.config.ts`). This is the real enforcement of "new code needs a test." A global coverage threshold would block unrelated PRs on the admin dashboard's pre-existing near-zero coverage, pending its rewrite (see ENHANCEMENTS.md), but patch coverage only judges the lines a PR touches.
- `.github/workflows/mutation-audit.yml` (new) runs Stryker on a Monday-morning schedule, or on demand via `workflow_dispatch`, decoupled entirely from the push and PR path, and opens a draft PR updating `MUTATION-AUDIT.md` (built by `scripts/mutation-audit-summary.mjs`) with the score and any surviving or uncovered mutants. This is informational only and never auto-merges: some surviving mutants are equivalent mutants with no real behavior difference, not real gaps, and only a human can tell the difference.
- Corrected a stale comment in `stryker.config.mjs` claiming `.husky/pre-push` falls through to `scripts/mutation-ratchet.sh` when the global hook is absent. It never did. `mutation:ratchet` remains available as an optional manual command, not an enforced gate.

The global hook (`~/.claude/config/git-hooks/pre-push`) itself was rewritten separately, same day: `run_stryker()` is gone from the push path entirely (replaced by a single Codex review gate, `run_codex_review`), so the "STRYKER FAILED... All pre-push checks passed" contradiction this PR's LESSONS.md entry describes no longer reproduces. That edit lives in the cross-repo hook, outside this PR's diff. It leaves one overlap, not a clean retirement: `~/.claude/config/scripts/weekly-quality-audit.sh`, driven by the pre-existing `com.claude.weekly-quality-audit` launchd job, already runs `npx stryker run` weekly for this repo. `audit_repo()` in that script (line 33) skips any repo whose directory has no `package.json` before it even checks for Stryker or Playwright, then its Stryker check (lines 60 to 62) additionally requires a `"stryker"` key in that `package.json` or a `stryker.config.mjs`/`stryker.config.json` file. The repo list it walks comes from `list_repos()` in `scripts/lib/repos.sh`: every non-hidden directory directly under `WORKSPACE_ROOT` (line 39; the glob `"$root"/*/` does not match dotfile-prefixed directories) that has a `.git` entry (line 41, accepting either a directory or, for worktrees, a file), is not literally named `.worktrees` or `worktrees` (lines 42 to 44) and has an `origin` remote on `github.com` (lines 45 to 51); that function further filters to repos owned by the authenticated `gh` user only when the login lookup succeeds (line 58), otherwise it falls open and includes everything it finds regardless of owner. The same job also audits Playwright, keyed on `weekly-quality-audit.sh:49`'s `grep -q '"playwright"' package.json` (the comment describing it is on line 48; the command itself is line 49), an exact-substring match on that quoted key. This repo's `package.json` has no such key (verified: `grep -q '"playwright"' package.json` returns no match, even though `@playwright/test` and `@axe-core/playwright` both appear elsewhere in the file as different, non-matching substrings), so this repo's Playwright suite is not actually part of that weekly run today, only its Stryker run is. Unloading the job outright would still be the wrong move, since it audits Playwright for whatever other repos under `WORKSPACE_ROOT` do match that key. For now this repo's Stryker mutation test simply runs twice a week (once via that launchd job, once via `mutation-audit.yml`) until that shared script gets its own, separately authorized edit to skip Stryker for this one repo specifically. A second planned item, adding an affected-tests-only step to local pre-push, was dropped as redundant: `.husky/pre-commit` already runs the full 1157-test vitest suite (18 to 46 seconds) on every commit, which is strictly stronger than an affected-only check would be at push time on the same already-tested commits.

## chore(reviews): mark unretryable skipped-review entries resolved (2026-08-19)

Overnight retry-skipped-reviews.sh automation added resolved=unretryable-no-diff markers to old skipped-review ledger entries (2026-07-13 to 07-15) it found already uncommitted in this dormant worktree.

## chore(pr160): merged main after a month stale, revived the test-gate rearchitecture (2026-08-19)

PR #160 sat as a draft since 2026-07-16 while main picked up 18 commits (apply outage fix #135, never-delete events #194, embed removal #196, five Dependabot batches, doc bookkeeping merges). Confirmed still relevant before reviving: none of its five new files exist on main, the global pre-push hook's `run_stryker()` removal and `scripts/mutation-ratchet.sh`'s retirement from `.husky/pre-push` are both independently confirmed true today, and `@vitest/coverage-v8` already matches main's `vitest` version. Merged `origin/main`, keeping both sides' CHANGELOG/BUGS/ENHANCEMENTS/LESSONS entries with nothing dropped; `ci.yml`'s checkout step now carries both main's `persist-credentials: false` and this branch's `fetch-depth: 0` + explicit PR-head `ref:`, on main's current `setup-node@v7`. Bumped `mutation-audit.yml`'s own `setup-node@v6` to `@v7` to match the rest of the workflow file.

## fix(apply): form payload and Firestore rules now agree, monitor diagnoses rules drift first (2026-08-19)

The synthetic apply monitor was red on all 28 runs since Aug 12 because production apply submissions themselves fail with "Missing or insufficient permissions". Two causes: the PR #135 security rules were never deployed (production still rejects the photoPaths field every submission now carries), and independently the client sent empty strings for blank optional fields (plus referrerName on every Self application) where the rules demand non-empty text, so even a fresh rules deploy would have kept failing. The payload builder is now extracted as buildApplicationData/buildApplicationDocument in useApplyForm.ts and omits blank optional keys entirely; firestore.rules stops requiring height, community and income (UI-optional fields) while keeping their validation when present; the rules emulator tests now build their fixtures from the real client builder, so the "exact document the apply flow writes" claim is literally true and cannot drift again (verified: the new minimal-payload test fails against the old rules, passes against the new). The monitor workflow runs the rules-drift check before the Playwright submission so a stale-rules outage reports its actual cause instead of a locator timeout. The pre-push review round (CodeRabbit tier E fallback, Codex quota exhausted until Aug 20) then tightened the contract further: hasAll now requires every key buildApplicationDocument always writes (email, emailNormalized, pitch, notes, marketingConsent, termsAgreedAt, photoPaths added), city (the one free-text field sent untrimmed) is trimmed and a new rules test locks the hasAll contract by asserting docs missing email or photoPaths are rejected; the reviewer's trim-before-include finding was otherwise a false positive (the untrimmed inclusion checks are all select or geo-dataset values) and is recorded as a WONTFIX. The form stays broken in production until the one remaining operator step, deploying both rules files, happens; that step plus alert-email verification live in the PR body.

## chore(pr193): merged main a third time, one more bookkeeping commit landed mid-push (2026-08-19)

The first push of this catch-up merge still reported PR #193 as conflicting: `main` picked up one more commit (#206, preserving overnight review-retry and skipped-review ledger lines that two automated lanes had written directly to the main checkout) after this branch's prior merge but before this branch's push registered. Merged `origin/main` again. Both conflicts were pure additions with nothing on this branch's side to reconcile: a new "Skipped reviews (pending retry)" ledger section in ENHANCEMENTS.md and three more skipped-review lines appended after the existing 2026-07-16 Codex LOW findings section, plus a new "Review lane finding filed on the primary checkout" WONTFIX and a new "Session finding 2026-08-19 (worktree close-out sweep)" HIGH in BUGS.md. No entries dropped, no conflicts required judgment calls this time.

## chore(pr193): merged main again, fixed this branch's own doc-formatting bugs (2026-08-19)

PR #193 fell behind three more main commits (press mention #203, the five-Dependabot batch #204 and the engines.node range fix #205) since the prior merge. Merged `origin/main`, keeping every CHANGELOG/BUGS/ENHANCEMENTS entry from both sides in reverse-chronological order, with one exception: the branch's own `[UNSUPPORTED-NODE-RANGE]` HIGH in BUGS.md was already fixed and its line already deleted by main's engines.node commit, so re-adding it would have resurrected a closed item. Also fixed two structural bugs the 2026-08-19 Fable review flagged in this branch's own prior commit: BUGS.md carried two consecutive, identically timestamped `### Codex (2026-08-18T16:11Z)` section headers, and each of those sections packed several distinct findings under one shared checkbox. Both are now split so the overnight fixer's one-checkbox-per-finding parsing sees every item instead of silently dropping the co-listed ones. Reformatted the ENHANCEMENTS.md `[NO-GLOBAL-HOOK-FALLBACK]` entry (also written by this branch) into the standard pipe-delimited shape: as written it carried no `Files:` field, so the overnight fixer's file-allowlist parser would have skipped it forever.

## fix(tooling): engines.node raised to match what the dependency tree actually installs on (2026-08-19)

Follow-up to the 2026-08-18 dependency PR, closing its post-push Codex HIGH findings in-session. jsdom 30 only installs on node 22.22.2 or newer 22.x (plus specific 24/26 lines) and production undici needs 22.19.0, but package.json still advertised node >=22.0.0. With engine-strict on, a contributor on early node 22 or on node 23 would fail deep in dependency resolution instead of at the clear project-level gate. engines.node is now >=22.22.2 <23.0.0 (bounded to the node 22 line CI, Vercel and local dev all standardize on), the lockfile mirrors it and README's Quick Start states the node requirement. Also corrected this branch's DATA-MIGRATION-MISSING backlog plan: a Firestore not-equal-true query cannot reach documents missing the field, so the plan now requires the explicit backfill. Both BUGS.md finding lines deleted per the same-session close-out rule.

## chore(deps): all five open Dependabot PRs folded into one update (2026-08-18)

Combined follow-up to the 2026-08-14 dependency PR, same one-merge shape. Applies Dependabot PR #202's grouped minor and patch bumps (astro 7.2.2, jose 6.2.9, resend 6.20.0, @axe-core/playwright 4.13.0, eslint-plugin-react-refresh 0.5.4, firebase-tools 15.27.0, globals 17.11.0, typescript-eslint 8.67.0) plus three dev-only majors: linkinator 7 to 8 (#201), jsdom 29 to 30 (#200) and @testing-library/jest-dom 6 to 7 (#199). Majors verified against their actual usage: linkinator 8 keeps every CLI flag test:links and link-check.yml pass (recurse, timeout, retry, skip, format) and its JSON output keeps the links/state/url/status shape the workflow parses; jsdom 30 runs as the vitest environment with the full suite green; jest-dom 7 keeps the /vitest setup entry point. PR #134 (TypeScript) needed no action: main already carries 6.0.3 from the previous dependency PR, so Dependabot closes it as stale. Pre-existing npm audit chain (firebase-tools to @google-cloud/pubsub to @opentelemetry/core, 3 moderates, dev-only, no upstream fix) queued in ENHANCEMENTS.md rather than force-overridden across a major.

## chore(pr193): merged main, resolved conflicts and outstanding review comments (2026-08-18)

PR #193 fell behind three merged PRs (#194 events, #195 deps, #196 tickets) and picked up new CodeRabbit and Fable review comments while waiting. Merged `origin/main`, taking both sides' new CHANGELOG/BUGS/ENHANCEMENTS entries in reverse-chronological order with no content dropped. Fixed the duplicate `## Low priority enhancements` heading in `ENHANCEMENTS.md` that the earlier retry-queue migration commit left behind (Fable `[DUP-HEADING]`, Codex `[MERGE-CONFLICT-ARTIFACTS]`). Reworded the `.husky/pre-push` WHY comment and its paired CHANGELOG entry to drop the overstated "every pushed commit" / staged-files-only claims a 2026-08-12 backfill review flagged (rebased or externally created commits can still reach the pushed range without running this repo's pre-commit hook); the ENHANCEMENTS.md finding describing that wording gap is now resolved and removed. Added a one-sentence dependency note to the retry-queue migration entry: its correctness relies on `claude-global-config` PR #18 (the tooling that reads `reviews/retry-queue.md`) merging first, the cross-repo sequencing risk both CodeRabbit and Fable flagged independently.

## fix(tooling): npm 11 enforced repo-wide, not just in CI (2026-08-14)

Closes the two Codex HIGH findings from this branch's later review rounds: npm 11 was pinned in CI only, so a fresh local clone (or Vercel) on node 22's bundled npm 10 could still rewrite the lockfile into the shape npm 11 rejects. Now package.json declares engines.npm >=11.0.0 <12.0.0 (bounded above so a future npm 12 cannot slip through and rewrite the lockfile either) and a checked-in .npmrc sets engine-strict=true, turning that constraint into a hard install-time error (verified: npm 10 install fails with EBADENGINE, npm 11 passes and the npm-10-driven `npm install -g npm@11` bootstrap in CI is unaffected). Vercel's install is pinned via installCommand in vercel.json since its build image also bundles npm 10, and README's Quick Start now tells contributors to install npm 11 first. Both BUGS.md lines deleted per the same-session close-out rule.

## fix(ci): one npm major everywhere, npm 11 pinned at every CI npm ci site (2026-08-14)

Closes the Codex HIGH recurrence finding on the lockfile incident below: ci.yml's main job upgraded to npm 11 while the rules job and three other workflows ran node 22's bundled npm 10, so any npm 11 lockfile rewrite would fail half of CI again. All five npm ci sites (ci.yml both jobs, smoke-tests, synthetic-apply, link-check) now run npm install -g npm@11 first, and package-lock.json is regenerated with npm 11 to match the enforced toolchain. Both Codex findings from this branch's pushes are fixed in-session and their BUGS.md lines deleted.

## fix(deps): lockfile regenerated with npm 10 so CI's npm ci accepts it (2026-08-14)

The combined dependency PR's first CI run failed npm ci on a missing proxy-agent subtree. @puppeteer/browsers 3.2.0 declares proxy-agent as an optional peer dependency; npm 10 (CI) resolves optional peers into the lockfile and requires their entries, npm 11 (local) omits them. Regenerated package-lock.json with npx npm@10 install; the result validates under both npm majors. Rule recorded in LESSONS.md: validate lockfile changes with npx npm@10 ci --dry-run before pushing.

## chore(ci): actions/setup-node v6 to v7 in all workflows (2026-08-14)

Applies Dependabot PR #174 as part of the combined dependency PR. Six occurrences across ci.yml, smoke-tests.yml, synthetic-apply.yml, link-check.yml and article-refresh.yml. All workflows keep node-version 22; the PR's own CI run validates the new action version.

## chore(deps): TypeScript 5.9.3 to 6.0.3 (2026-08-14)

Applies Dependabot PR #134 as part of the combined dependency PR. Major version bump, verified compatible before landing: typescript-eslint 8.66 supports TypeScript up to 6.1 and @astrojs/check 0.9.10 supports ^6.0.0. Full verification on 6.0.3: eslint clean, astro check 0 errors across 301 files, vitest 1214/1214, production build succeeds.

## fix(deps): Dependabot alert 49 resolved, extract-zip removed from the tree (2026-08-14)

Alert 49 (high, GHSA-jmr9-qjv8-65gv) flagged extract-zip <= 2.0.1 for unvalidated symlink path traversal. No patched release exists (2.0.1 is the latest ever published), so Dependabot could not open a PR. The package reached us through @lhci/cli, lighthouse 12.6.1, puppeteer-core 24.x and @puppeteer/browsers 2.13.2, all dev-only tooling for the perf:lighthouse scripts. Fix: npm override pinning @puppeteer/browsers to ^3.2.0, which dropped extract-zip entirely in favor of modern-tar. Verified extract-zip is gone from package-lock.json and puppeteer-core still resolves and loads the overridden 3.2.0. The override can be removed once lighthouse ships a puppeteer-core 25+ requirement (lighthouse 13.4+ already does; @lhci/cli still pins lighthouse 12.6.1).

## feat(events): tracked per-event landing pages + CAPI conversion tracking (built 2026-07-16, shipped 2026-08-14)

Shows expanding onto venues and third-party organizers' own Eventbrite accounts produced zero conversion signal, since the only tracked checkout path was the inline Eventbrite embed/modal, which never loads for a listing we don't own. Resolves the `checkout_started` / `ticket_purchased` Eventbrite tracking item from ENHANCEMENTS.md (entry removed, "Option A" webhook approach implemented as a cron-based sync instead, see the new Eventbrite order webhook enhancement entry for the latency tradeoff):

- New `/events/[slug]` landing page per show, built from `src/data/events.ts` + new `src/data/lineup.ts`. `getStaticPaths` calls `src/lib/eventbriteContent.ts` at build time for `ticketSource: "eventbrite-owned"` events to resolve the page description from real Eventbrite listing content (falls back to the manual `events.ts` description on a missing token or API error); third-party shows (e.g. the external Los Angeles listing) keep manual content only, since we have no API access to their listing.
- "Get Tickets" now routes through `/api/go/[slug]`, firing server-side Meta CAPI `InitiateCheckout` (`src/lib/capi.ts`) before a 302 to the real checkout, deduped against the browser pixel via a shared `event_id`. Works even when the browser pixel is blocked, and works for shows we don't own.
- Removed the Eventbrite inline iframe embed and checkout-modal widget everywhere (city pages, `/tickets`, home, apply-success) in favor of one consistent ticket card + tracked redirect.
- Removed every visible ticket price from the UI, including six hardcoded "$15" mentions in city-page FAQ/hero copy (Edison NJ, Dallas, Toronto) that didn't match real per-show Eventbrite pricing. The static early-bird floor price still lives in Event JSON-LD (`offers.price`, sourced from `events.ts`, unchanged); it is the CAPI Purchase event's value, not the schema price, that is sourced from real Eventbrite order data via `sync-orders.ts`.
- `target="_blank"` ticket CTAs (home, tickets, city, apply) no longer call `window.open()` inside a `setTimeout`: that broke the user-gesture chain and got silently popup-blocked. The click now fires the tracking beacon synchronously and lets the native `_blank` navigation proceed in-gesture; the same-tab event-page CTA keeps the `preventDefault` + `location.href` handoff.
- `sync-orders.ts` now tracks Purchase-CAPI delivery per order (`Order.purchaseCapiSent`) instead of gating on "does the order document exist." A transient CAPI/Firestore failure on first sight of an order used to mean that Purchase was lost forever (existence check read "already synced" on every later run); now the flag stays `false` until `sendCapiEvent` actually returns `ok`, and a new retry pass (`findPendingPurchaseOrders`) re-attempts delivery for every order still pending on each run.
- `sync-orders.ts`'s daily sync now only processes `ticketSource: "eventbrite-owned"` events; the external Los Angeles listing carries a real `eventbriteId` too, but it belongs to a third party's account with no order-read access, so including it just generated an authorization error on every run.
- `EventTicketCta.astro`'s past/upcoming check now prefers `event.isoDate` (unambiguous ISO comparison) over the yearless `event.date` string. These pages are permanent and statically generated, so a rebuild guessing the wrong year off a bare "Feb 22" could reclassify an old show as upcoming and expose a stale checkout link.
- `EventLineupCard.astro` renders bios with `set:html` (matching `hosts.astro`'s existing pattern for the same static, internally authored copy) instead of escaping them, so inline `<em>` markup in a bio (e.g. Wyatt's) italicizes instead of printing literal tags.
- The Agenda section on `/events/[slug]` is now omitted for TBA/coming-soon shows (no confirmed `isoDate`) instead of showing a fabricated default 8 PM run of show; the Location section's background flips to off-white in that case so section-background alternation still never repeats two adjacent colors.
- Logged an unrelated pre-existing bug found along the way: Event JSON-LD hardcodes the New York UTC offset for every city.
- Logged a won't-fix/by-design decision in BUGS.md: the cookie consent banner does not gate Meta Pixel, GTM, or the new server CAPI calls, and never has, by deliberate choice (US-only audience, no EU-targeted traffic).
- Third pre-push review pass (2026-08-14, on the merged-with-main ship branch) caught and fixed: the go redirect returned the rate limiter's 429 before resolving the destination (now the event resolves first, canceled and past shows 302 to /tickets, and a tripped limit only suppresses the CAPI call, never the redirect; new test/go-redirect.test.ts covers all branches); the build-time Eventbrite content fetch had no timeout, letting one hung request stall the whole deployment (10s AbortSignal.timeout, failing soft to manual copy); `data-event-vendor` mixed real vendors with ticketSource ownership categories across seven CTA sites (standardized on `vendorFromUrl`); formatter-escaped merge-conflict markers in this file; and a stale ENHANCEMENTS.md entry describing the deleted widget loaders. UNBOUNDED-SYNC-RUNTIME and the remaining coverage gap are queued in BUGS.md with the overnight fix lane as executor; EVENT-ID-REUSE recorded as won't-fix by design.
- Second pre-push review pass (2026-08-03) caught six more issues, all fixed before shipping:
  - `astro.config.mjs`'s sitemap lastmod map iterated `events` only; `/events/[slug].astro` generates a page for every entry in `allEvents` (confirmed shows plus TBA cities), so every TBA slug was unmapped and hit the sitemap serializer's "no lastmod" warning on every build. Now iterates `allEvents`.
  - `sync-orders.ts` advanced its global `changed_since` cursor to `now` even when a per-event fetch or per-order Firestore upsert failed mid-run, permanently skipping whatever changed on Eventbrite's side during that window (it never resurfaces on its own). The cursor now only advances on a run with zero failures; a partial failure holds it at the previous value so the next run re-requests the same window (safe to replay: order upserts are keyed by the stable Eventbrite order ID, and Purchase CAPI is gated on the `purchaseCapiSent` flag).
  - `/api/go/[slug]` fired a Meta CAPI `InitiateCheckout` for every request, including the link-preview/unfurl bots (Slack, iMessage, Meta, Discord, and others) that headlessly fetch tracked links whenever someone shares them, per the existing `rateLimit.ts` `goRedirect` comment. Added `src/lib/isBotUserAgent.ts`, a denylist of known unfurl-bot User-Agent strings, and skip the CAPI call (not the redirect) for a recognized bot.
  - `sync-orders.ts`'s Purchase-CAPI retry pass silently skipped orders whose source event had been pruned from `events.ts`, leaving `purchaseCapiSent` at `false` forever; since the retry query has no ordering and a 100-row limit, enough of these permanent orphans could crowd out genuinely retriable orders. Added a `purchaseCapiUnrecoverable` flag (new `markPurchaseCapiUnrecoverable`, added to the query's filters) so an orphaned order drops out of the retry set for good instead of occupying a slot on every future run.
  - `/events/[slug]` emitted two `<link rel="canonical">` tags: one from `BaseLayout.astro`'s existing default (`Astro.url.pathname` resolved against `Astro.site`) and a second, redundant one built locally from `BASE` + the event slug. Removed the local one; Google ignores all canonical tags on a page once there's more than one.
  - `/events/[slug]`'s `<meta name="description">` was built from the raw `event.description` instead of the `description` prop `getStaticPaths` already resolves through `resolveEventDescription` (real Eventbrite listing copy when the API pull succeeds). The visible page body used the resolved copy; the meta tag search engines read did not. Now both use the same resolved `description`.

## feat(events): shows are never deleted, canceled status + permanent history log (2026-08-14)

Owner rule: "remove a show" means hide it, never erase it. `EventEntry` gains `status: "canceled"`, `previousDate` and `note`; the shared `isDisplayable()` predicate keeps canceled shows off every surface (tickets, home hero and shows, city CTAs, footer, apply success list, llms.txt routes, admin pickers, invite/claim/portal/waiver APIs). The Aug 16 Manhattan show deleted earlier the same day is restored as canceled; six rescheduled shows carry their original dates (`previousStartDate` + `EventRescheduled` in JSON-LD); canceled shows emit no JSON-LD because their cards are not rendered. New `EVENTS-HISTORY.md` seeds the full change log mined from the complete `git log --follow` patch history of events.ts, including six shows deleted while their ticket links were still placeholders. (Correction 2026-08-14: the commit message for 310a9b0 says "16 new tests" and "all 44 commits"; the diff adds 18 test cases and the history count moves as new commits touch the file. The mining pass reviewed every commit in the file's history at the time it ran.) Notify-me roster set to the standing three: LA, SF, New York; Chicago and Houston removed, Edison TBA hidden. TBA suppression extracted as pure `computeAllEvents()` and canceled shows no longer suppress notify cards. Plan audited by Codex (3 rounds, final verdict WARNING, all findings incorporated).

## chore(queue): review retry-queue rows moved out of the tracked ENHANCEMENTS.md (2026-08-13)

The "Skipped reviews (pending retry)" section was machine telemetry living in a human backlog file, and because this repo TRACKS ENHANCEMENTS.md, every session worktree carried a duplicate copy of the same rows: the nightly retry job counted them all (~286 "pending" across the workspace) and burned three expensive reviews a night for ten nights with the count never moving. All 57 pending rows now live in the gitignored `reviews/retry-queue.md` in the primary checkout, where the (claude-global-config) retry tooling reads them once. The repo-local `core.hooksPath` override was also unset the same day: it bypassed the global safety gates and made fresh worktrees run zero hooks at all; the global hooks chain to `.husky` so nothing else changes. This migration's correctness depends on `claude-global-config` PR #18 (the retry tooling that reads `reviews/retry-queue.md`) merging first; until it does, the queue is gitignored and only the primary checkout's copy is authoritative.

## chore(hooks): duplicate type check removed from pre-push (2026-08-12)

Owner-approved cycle-time fix. `.husky/pre-push` ran `npm run check` even though `.husky/pre-commit` already runs `astro check` and vitest at commit time, so most pushed commits re-checked code that had already passed the identical gate minutes earlier. The global pre-push chain (build, Playwright, Codex review) is unchanged. Paired with the global-config cadence change that pushes once per task instead of after every commit, the per-task gate cost drops from N full gates to one.

## fix(deps): npm audit high advisories resolved in transitive dependencies (2026-08-12)

CI's security audit gate failed PR #159 on js-yaml (GHSA-5p4m-2wfm-xmqj, high) and nanoid (GHSA-2v37-7h3g-55p8, high), both published after main's last CI run and unrelated to the PR's content. `npm audit fix` applied semver-compatible lockfile bumps only, no package.json changes. Three moderate advisories remain in firebase-tools, a dev dependency below the gate's `--audit-level=high --omit=dev` threshold. (PR #135 applied the same two bumps independently the same day; see its entry below.)

## fix(review): CodeRabbit PR #135 review round, quick wins applied (2026-08-12)

First CodeRabbit pass after the PR left draft (17 threads). Fixed same day: branch guards in both `.husky` hooks; real stack presence in the PostHog `before_send` filter so stackless injected "Script error." noise is dropped from the issues UI; the legacy-photo migration revokes tokens through the documented Cloud Storage JSON API, asserts the token is gone and warns on a full 1000-doc page; timeouts on the waiver-form and ops-webhook fetches; the ops webhook no longer forwards applicant PII (ntfy topics are effectively public, the email path keeps full context); `/api/notify-application` derives the synthetic flag from the server-verified email instead of trusting the request body; `firestore.rules` validates every `photoPaths` member against the `photos/` contract; `storage.rules` requires `customMetadata.owner` to match the uploader's uid at create; the apply terms checkbox got a testid so the synthetic monitor and smoke tests stop matching any checkbox; both cron routes got a top-level failure boundary that pages before dying. Heavy-lift findings deferred to BUGS.md; the duplicate-type-member "Critical" was disproven (one `contact` member per literal, see PR thread). Round 2 (the review body's outside-diff and minor/nitpick comments, same day): photo uploads settle before failure cleanup so no late sibling orphans PII; client failure reports truncate to the alert schema's limits; alertOps bounds message length centrally (caller slices dropped); the waiver CSS module uses root tokens, a mobile-first name row and a 48px agreement target; rules-drift normalization ignores all blank lines; CI and synthetic workflows stop persisting checkout credentials and pass expressions via env; the synthetic verifier cleans up even when verification fails and reports revoke-only docs separately; SVG uploads are rejected in storage.rules (script execution risk via blob URLs); the alert-failure suite isolates the rate limiter; the Turnstile script and admin dashboard URLs moved to src/data/brand.ts.

## fix(deps): npm audit advisories resolved in js-yaml and nanoid (2026-08-12)

CI's security audit gate failed on js-yaml (CVE-2026-59870, high) and nanoid (GHSA-2v37-7h3g-55p8, high). `npm audit fix` applied semver-compatible lockfile bumps only, no package.json changes. Same pattern as the 2026-08-03 audit entry.

## fix(waiver): native /waiver signing form replaces the CSP-blocked JotForm embed (2026-07-13, recorded 2026-08-12)

The July 7 CSP hardening never allowlisted `form.jotform.com`, so `/waiver` showed its loading spinner forever and on-stage participants could not sign online (broken 2026-07-07 to 07-13, ships in PR #135). Fix: first-party `StandaloneWaiverForm` posting to the existing `/api/stage-waiver` endpoint, sharing scroll-through and typed-signature logic with the contestant portal via `useWaiverSignature`, with failure paging and smoke coverage. BUGS.md entry removed per doc routing; root-cause rule recorded in LESSONS.md (third-party embeds).

## fix(hooks): finish the hooks-architecture review response (2026-08-12)

Closes out the July 14 Codex retry-review on the session/63763 branch (PR #135):

- `.husky/pre-push` now sets `set -e`, so a failing `npm run check` blocks the push instead of falling through to a zero exit.
- husky removed from devDependencies and the `prepare` script no longer touches `core.hooksPath`: husky 9.1.7's installer resets the hooks path to the gitignored `.husky/_`, which is the exact mechanism that silently disabled every quality gate in July. Hooks are the checked-in `.husky` files, run by the global `~/.git-hooks` chain; `prepare` only marks them executable.
- `.gitignore` review-state entry anchored to `/reviews/` so nested directories named `reviews` are not silently ignored.
- Trailing-newline fix for the `.husky` hook files (reviewer MEDIUM, fixed in 84c8cef) recorded here; entry removed from BUGS.md per doc routing.

## fix(review): CodeRabbit reviews markdown again (2026-08-03)

Removed the `!**/*.md` path filter from `.coderabbit.yaml`. On the free CodeRabbit plan the bot is often a PR's only reviewer, and the global pre-push rework (claude-global-config PR #15) makes markdown-only pushes skip local suites once merged; the blanket exclusion meant README/docs changes could reach a PR with no review anywhere.

## fix(deps): npm audit advisories resolved in transitive dependencies (2026-08-03)

CI's security audit gate failed on brace-expansion (GHSA-mh99-v99m-4gvg, high), postcss (GHSA-r28c-9q8g-f849, high) and tar (GHSA-r292-9mhp-454m, moderate). `npm audit fix` applied semver-compatible lockfile bumps only, no package.json changes. Three moderate advisories remain in firebase-tools, a dev dependency below the gate's `--audit-level=high --omit=dev` threshold.

## fix(events): Boston show moved from August 2 to August 13, start time to 7 PM (2026-08-03)

Same venue (Elephant and Castle), same Eventbrite listing; show now runs 7 to 9 PM (was 6 to 8 PM). Updated everywhere the date appears: the show card data in `src/data/events.ts`, plus the Boston FAQ answer, the "when we announce a date" body paragraph and the apply FAQ in `src/data/cities/us-northeast.ts` (the city-page spots were caught over two rounds of pre-push Codex review after the first pass missed them). Resolves the queued STALE-EVENT-DATE, MISSING-CHANGELOG and stale-city-copy findings from the 2026-08-03 push reviews; their BUGS.md lines are removed in the same commits.

## test(contestant-workflow): backend unit coverage for zohoMailer, cal.com webhook, and cron jobs (2026-07-16)

Closes the backend half of the P1 to P5 contestant workflow test-coverage gap (see BUGS.md): a Stryker mutation report found these files at 0 to 8% mutation coverage since none had a single unit test.

- `src/lib/zohoMailer.test.ts` (new): missing-credential throws, SMTP transport config, from-name and reply-to defaults and overrides, error propagation from the underlying transport.
- `test/cal-webhook.test.ts` (new): HMAC signature verification (missing signature, wrong signature, unconfigured secret), invalid JSON body, unknown trigger events, missing attendee email, New to Contacted status transition, and the reschedule/cancel `calBookingId` mismatch guards.
- `test/post-show.test.ts` (new): auth guard, status filter, the D3 to D10 day send window boundaries, already-sent/soft-deleted/missing-participatedAt/missing-email skips, and confirming a `sendMail` failure does not mark the applicant as sent.
- `test/followups.test.ts` (extended): all four passes now covered, scheduling follow-up (with the `MAX_PER_RUN` cap), waiver nudge (including invite-link resolution via `fsQuery`), auto-decay, and the NYC-timezone-deduped host briefing.

`src/components/ContestantPortal.tsx` and the admin `TaskInbox.tsx`/`ContestantFunnel.tsx` remain untested; see ENHANCEMENTS.md for why and what ships next.

## fix(tickets): recover from silent Eventbrite modal failures on mobile (2026-07-16)

Seven PostHog-filed issues (#136, #151, #152, #153, #154, #155, #156) traced back to one root cause: Eventbrite's own `eb_widgets.js` click handler throws asynchronously in specific mobile in-app browsers (Instagram/Facebook WKWebView bridge probing, Firefox iOS reader mode, a ChunkLoadError from EB's webpack runtime resolving against our origin). `createWidget()` succeeding only proves EB registered a handler, not that the modal opens, and because our trigger buttons call `preventDefault()`, a failure inside EB's handler left the Buy Tickets CTA completely dead with no fallback, on 70% mobile traffic.

- Added silent-failure detection and recovery to the modal-trigger path in `EventbriteWidgetInit.astro` (tickets page cards, home hero pill, home shows cards; city pages use the inline embed path, which keeps its existing 8 second iframe check) and to `ApplySuccessPanel.tsx` (apply success upsell). The shared logic lives in `src/lib/eventbriteRecovery.ts` with unit tests
- After a trigger click, a per-click MutationObserver watches 2.5 seconds for the `div.eds-structure_main` modal to be inserted. A modal that appears counts as success even if the user closes it again before the deadline (a plain presence check at the deadline would misread that as a failure). If it never appears the helper fires a `widget_load_failed` analytics event and recovers by navigating the current tab to the fallback URL: the anchor triggers' real href, the `data-eb-url` attribute on the home shows button, or a URL built with `buildTicketUrl()` on the apply success panel. Same-tab navigation because 2.5 seconds is past the browser's transient activation window, where `window.open` gets popup-blocked
- When `createWidget()` itself throws, the helper records the failure and installs a direct click fallback on the trigger (buttons always navigate; anchors only when something suppressed their native navigation) instead of opening checkout with no user gesture
- Wired up `cfg.fallbackUrl` in `EventbriteWidgetInit.astro`, which `readCfg()` already computed but nothing consumed

**Files:** `src/components/EventbriteWidgetInit.astro`, `src/components/apply/ApplySuccessPanel.tsx`, `src/lib/eventbriteRecovery.ts`, `src/lib/navigation.ts`

## fix(ci): required check runs on every PR, docs included (2026-07-14)

The ruleset "Protect Main" requires the "Lint, Types, Test, Build" check, but ci.yml ignored markdown and docs paths, so docs-only PRs never started the check and sat permanently blocked (hit on PR #139). The paths-ignore block is gone: full CI runs on every PR to main. Owner decision: no conditional skips and no success reported without the checks actually running.

## fix(portal): instant load, zero CLS and full design pass on the contestant flow (2026-07-14)

The contestant portal took seconds to show anything, then shoved the whole page down when content arrived. Three root causes fixed across `/contestant-portal` and `/contestant-prep`:

- New `src/lib/portalBootstrap.ts`: the `/api/portal-state` request now starts from an Astro page script the moment the HTML arrives, overlapping the serverless cold start, rate limit and Firestore read with bundle download and hydration instead of running after them. Idempotent through a window global, so the page script and the React island share one request no matter who runs first (StrictMode included). Result is parsed replayable data with a single 12s budget; the response mapping is a pure exported function with full unit coverage. Non-object JSON bodies (a literal `null`, a bare string) are treated as empty payloads so the never-rejects contract holds (review finding, fixed in the same commit).
- Invite links (`?invite=`) are single-use bearer tokens but stayed in the URL all session, visible to analytics and history. An inline head script now stashes the link context (invite or show, one slot, latest link wins) and scrubs the URL synchronously during parse, before the deferred GTM, PostHog and Meta scripts can execute. The bootstrap keeps an in-memory fallback for storage-disabled browsers, clears the context on successful claim and on definitive server rejection and preserves it through transient failures (429, 5xx, network) so a flaky request never downgrades a contestant to the bare portal. A one-load explicit flag keeps dead-link errors visible to the person who actually followed the link while stored contexts self-heal to the session cookie.
- The portal's "Loading..." one-liner is now a full skeleton mirroring the packet form inside a viewport-height reservation. The waiver locked hint and unlock confirmation share one always-rendered slot whose text swaps in place (no height change when messages wrap on narrow screens), the signature error keeps a reserved slot and the claim error moved below the submit button so late-arriving server text can never move the button mid interaction. `/contestant-prep` had the worst shift of all: the static build baked the full guide, hydration collapsed it to a skeleton, then re-expanded it. The gate is now derived from a `useSyncExternalStore` hydration flag so the build bakes the skeleton and nothing swaps. Measured CLS on every reachable state, desktop and mobile: 0.0000.
- Design pass: the 442-line global style block in `contestant-portal.astro` moved to a scoped `ContestantPortal.module.css` (consumed by `ContestantPortal`, `WaiverPanel`, `WaiverDocument`), matching the prep page's CSS module pattern. Form and terminal views now sit in white cards on the off-white page like the prep guide. Fixed `var(--gray-600)` references to a token that does not exist (text silently inherited charcoal, flattening hierarchy) and small muted text that missed the 4.5:1 contrast floor. Added `role="alert"` to the portal error view and prep error card, `aria-busy` plus a screen reader announcement on skeletons, and dropped dead classes (`portal-cta`, `portal-required-note`).

## chore(deps-dev): bump typescript from 5.9.3 to 6.0.3 (2026-07-14)

Dependabot's TypeScript 7.0.2 bump (PR #134) could never merge: `@astrojs/check` (peer `^5 || ^6`) and `typescript-eslint` (peer `<6.1.0`) do not support TypeScript 7 (the native compiler), so `npm ci` failed with ERESOLVE in CI and on Vercel.

- `package.json` retargeted to `typescript@~6.0.3`, the latest stable both peer ranges accept and the same version `astro@7.0.7` builds against. Lockfile regenerated.
- `.github/dependabot.yml` now ignores TypeScript major bumps (with a WHY comment) so Dependabot stops re-filing a permanently red TS 7 PR weekly. Remove the rule once the Astro toolchain declares TS 7 peer support.
- Branch merged up to date with main.

## fix(portal): industry-standard clickwrap waiver panel + portal secret documented (2026-07-13)

Contestant portal waiver rebuilt after a contestant hit the scroll-to-unlock wall without knowing it existed, on top of a production 500 from `/api/contestant-open-claim`:

- New `WaiverPanel.tsx` (fully controlled, extracted from the 829-line `ContestantPortal.tsx`): instruction above the waiver, bottom fade + "Scroll to keep reading" pill that disappear at the end, `role="status"` unlock announcement, and the signature input now locks until the contestant scrolls through the whole waiver (previously only the checkbox locked, with the only hint below it).
- Waiver box restyled to a clickwrap document: white paper surface, `--border-light` border replacing the harsh `rgba(0,0,0,0.1)` one, real internal padding, taller `clamp(260px, 45vh, 340px)` viewport, and first-ever typography for the `waiver-doc-*` classes.
- All waiver strings moved to `src/data/contestantPortal.ts` (`WAIVER_PANEL`).
- Scroll unlock hardened per review: `ResizeObserver` rechecks the fits-without-scroll case on container or content resize, a zero-height layout guard prevents unlocking before the box is laid out and a once-guard stops duplicate unlock calls.
- Root cause of the production 500 documented: `signPortalToken` throws when `CONTESTANT_PORTAL_SECRET` is missing and the secret is documented nowhere, so it likely was never added to Vercel. Fix is an operator step (generate with `openssl rand -base64 32`, add in Vercel, redeploy) plus PR #135's endpoint error handling. An `.env.example` entry is written but sits uncommitted: the pre-commit secrets guard blocks staging any `.env*` file, template included.
- `https://www.facebook.com` added to CSP `frame-src` (Meta pixel spawns a hidden facebook.com iframe that was logging CSP violations in the contestant's console).

## fix(admin): Applicants tab default plus pending state on card actions (2026-07-13)

Two operator-requested admin fixes following a real double-delete incident during applicant triage:

- `/admin` now lands on the Applicants tab instead of Today. Explicit operator request ("show me applicants first, not today"). This intentionally reverses the P3 "default landing" choice below; the Today inbox stays one click away.
- Single-flight `pendingAction` guard in `AdminDashboard.tsx`: delete, restore and mark-participated now disable every card and modal action button and show a spinner in the acting button until the Firestore write settles. A slow delete with no visible feedback caused a second click to soft-delete a second applicant; this makes that impossible.
- `Spinner` derives its color from `currentColor` so one component reads correctly on dark pills, outline buttons and light surfaces.

## feat(contestant-workflow): Contestant Workflow Control Tower -- P1 through P5 (2026-07-03)

End-to-end contestant pipeline management built into the admin dashboard. Replaces manual juggling of Zoho mail, cal.com, Tally, and a paper notebook with one consolidated tool.

**P1 (Zoho SMTP foundation):**

- `src/lib/zohoMailer.ts` -- Nodemailer transport to smtp.zoho.com:465 with SSL. All contestant-facing emails sent through Zoho to hit Primary inbox.
- `src/data/emails.ts` -- 8 email templates: scheduling invite, scheduling followup, invite approval, waiver nudge, waiver receipt, rejection, host briefing, post-show thank-you.
- One-click "Send scheduling email" button in `ApplicantModal` calls `POST /api/actions/send-scheduling-email`.
- `emailNormalized` field (lowercased email) added to `useApplyForm.ts` Firestore write for webhook correlation.

**P2 (cal.com webhook):**

- `src/pages/api/webhooks/cal.ts` -- HMAC-SHA256 verified (X-Cal-Signature-256, timing-safe compare). Handles BOOKING_CREATED / BOOKING_RESCHEDULED / BOOKING_CANCELLED.
- Sets `scheduledAt`, `calBookingUrl`, `calBookingId` on applications via `emailNormalized` Firestore index query.
- Logs `booking_created/rescheduled/cancelled` events to `applications/{id}/events` subcollection.
- Firestore index on `emailNormalized` added to `firestore.indexes.json`. Firestore rules enforce `emailNormalized == email.lower()` on create.

**P3 (Task Inbox and decision recording):**

- `src/components/admin/TaskInbox.tsx` -- "Today" tab (default landing) with 6 priority buckets: needs outreach, waiting on scheduling, today's interviews, log outcome, needs invite, waiver pending.
- Interview outcome inline form (approve/reject/unsure + notes) calls `POST /api/actions/record-decision`.
- Rejection email sent automatically on reject decision.
- Per-applicant timeline in `ApplicantModal` (real-time `onSnapshot` listener on events subcollection) plus "Add note" field.
- `create-invite.ts` modified: sends invite via Zoho, sets `invitedAt`, logs `invite_sent`.
- `stage-waiver.ts` modified: verifies portal token, sets `waiverSignedAt`, sends `waiverReceipt` via Zoho, logs `waiver_signed`.
- New action routes: `send-scheduling-email`, `send-scheduling-followup`, `record-decision`, `log-note`, `send-waiver-nudge`.

**P4 (Vercel Cron):**

- `src/pages/api/cron/followups.ts` (daily 14:00 UTC) -- 4 automated scans: scheduling followup (48h nudge), waiver nudge (48h nudge with signed portal token), auto-decay to "No Response" (7d no reply), host briefing email (idempotent, one bundled email per day listing next 24h interviews).
- `src/pages/api/cron/post-show.ts` (weekly Monday 15:00 UTC) -- sends post-show thank-you to recent Participated applicants.
- `vercel.json` updated with two cron entries.
- `handleParticipated` in `AdminDashboard` now sets `participatedAt` and logs `participated` event.

**P5 (Funnel analytics):**

- `src/components/admin/ContestantFunnel.tsx` -- 8-stage contestant funnel (Applied through Participated) rendered at the top of the Analytics tab.
- 7 / 30 / 90 day window selector. Each stage shows count, conversion rate vs previous stage, and median transition time. Slowest stage highlighted in brand-red.
- Per-city breakdown table (top 10 cities by applied count).
- Zero extra Firestore queries -- computed purely from the already-loaded applications list.

---

## feat(analytics): p5 conversion tracking and mobile performance cleanup (2026-07-02)

- Reviewed the open analytics/SEO/performance PR stack and added p5 fixes for gaps it left: canonical UTM catalog, event-time UTM preservation, ticket-vendor subdomain detection, and richer checkout lifecycle properties.
- Reworked `/links` into a mobile-first conversion path with Buy Tickets, Apply, and City Waitlist before watch/YouTube links, while keeping YouTube available lower on the page.
- Strengthened `/tickets`, city pages, and journal pages with standardized CTA metadata, waitlist/email raw events, city-specific conversion bridges, and tracked related links.
- Added Lighthouse mobile configs/scripts plus focused tests for analytics domain helpers, UTM forwarding, and canonical UTM links.

---

## fix(schema): mark future on-sale events as pre-sale (2026-07-01)

- Updated Event JSON-LD offers to emit `https://schema.org/PreSale` for non-sold-out events whose `onSaleAt` is still in the future, while preserving `validFrom`.
- Added focused coverage for pre-sale and post-sale-start availability.

---

## fix(ci): overhaul all pipelines to make failures meaningful (2026-06-17)

### What changed

**Phase 1: Fix broken pipelines**

- **Article Refresh**: Converted `scripts/refresh-articles.js` from CommonJS `require()` to ESM `import`. The workflow was failing every month with `ReferenceError: require is not defined` because `package.json` has `"type": "module"`. Also bumped workflow Node version from 20 to 22 for consistency.
- **Link Check**: Fixed the root cause of 6+ weeks of consecutive failures. `src/pages/cities/[slug].astro` was calling `getPostBySlug()` (which returns all posts including unpublished) and linking to articles with future `datePublished` dates. Those URLs return 404 because Astro SSG only builds pages for published posts. Added `isPublished` filter matching the pattern already used in `journal/[slug].astro`.
- **CI Mutation Testing**: Added `timeout-minutes: 45` to the Stryker job to prevent 3+ hour hangs. Simplified the Stryker `mutate` exclusions from 6 individual entries to a single `!src/**/data/**/*.ts` wildcard, correctly excluding all static data files (journal, events, press, socials, gallery, etc.) that were being wastefully mutated.
- **Production Health Check**: Added `test.setTimeout(180_000)` to the "Every live journal post loads correctly" Playwright test, which iterates 75+ published posts and was timing out at the 30s global limit.
- **Local hooks**: Slimmed pre-commit to lint-staged only (~2s) and pre-push to `astro check` only (~5s). CI handles tests, builds, and full validation. These hooks now fail only if there is a real lint error or type error.

**Phase 2: Add missing safety nets**

- **Dependabot**: Added `.github/dependabot.yml` for weekly npm security patches (grouped, max 5 open PRs) and monthly GitHub Actions version bumps.
- **Lighthouse CI**: Added `lighthouserc.js` and a Lighthouse CI job to `ci.yml` that runs against the local static build on 4 key pages (`/`, `/tickets`, `/apply`, `/journal`). Fails CI if performance, accessibility, or SEO scores drop below 90.
- **Axe accessibility**: Installed `@axe-core/playwright` and added `assertAxeClean()` helper to the Playwright smoke tests. Runs WCAG 2.0 A + AA checks on all 12 static pages across all 4 viewport sizes as part of the Section A smoke loop.

### Files affected

- `scripts/refresh-articles.js` — ESM conversion
- `.github/workflows/article-refresh.yml` — Node 20 to 22
- `src/pages/cities/[slug].astro` — `isPublished` filter for relatedPosts
- `.github/workflows/ci.yml` — Stryker timeout + Lighthouse job
- `stryker.config.mjs` — simplified data file exclusions
- `tests/smoke/site.spec.ts` — journal test timeout + axe-core integration
- `.husky/pre-commit` — lint-staged only
- `.husky/pre-push` — astro check only
- `.github/dependabot.yml` — new file
- `lighthouserc.js` — new file
- `package.json` — added `@axe-core/playwright` devDependency

### Decisions and trade-offs

- Stryker data exclusion uses `!src/**/data/**/*.ts` (broad wildcard) rather than per-file entries. All data files are static content arrays with no branching logic worth mutation testing. This reduces mutation count by ~60-70%, bringing runtime from 3+ hours to under 45 minutes.
- Lighthouse runs against the local static build (not the Vercel preview URL) to keep it simple with no additional secrets. The local build accurately reflects performance for an SSG site, though CDN-specific improvements (cache headers, HTTP/2) are excluded via `skipAudits`.
- Axe runs on the static page state only. Modal/accordion accessibility in dynamic states is a future enhancement.

## feat(events): add Jun 7 NYC show at Top Secret Comedy Club (2026-06-01)

### What changed

- Added confirmed Manhattan show: Jun 7 "Summer of Love" at Top Secret Comedy Club, 6:00 to 8:00 PM, with Eventbrite modal checkout widget (ID: 1990821381343).
- Inserted chronologically between the May 31 Manhattan show and the Jun 21 Manhattan Pride show.

### Files affected

- `src/data/events.ts`

### Decisions

- Used existing `VENUE_TOP_SECRET` constant. Matches pattern of all other Top Secret Comedy Club NYC events.

---

## feat(events): add Aug 2 NYC show at Top Secret Comedy Club (2026-05-30)

### What changed

- Added confirmed Manhattan show: Aug 2 "Cuffing Season Coming" at Top Secret Comedy Club, 6:30 to 8:30 PM, with Eventbrite modal checkout widget (ID: 1990583884985).
- Inserted chronologically after the Jul 19 Los Angeles show.

### Files affected

- `src/data/events.ts`

### Decisions

- Used existing `VENUE_TOP_SECRET` constant. Matches pattern of all other Top Secret Comedy Club NYC events.

---

## feat(events): add May 31 NYC show at Top Secret Comedy Club (2026-05-22)

### What changed

- Added confirmed Manhattan show: May 31 at Top Secret Comedy Club, 6:30 to 8:30 PM, with Eventbrite modal checkout widget (ID: 1990168950906).
- Inserted chronologically between the May 10 San Francisco show and the Jun 21 Manhattan Pride show.

### Files affected

- `src/data/events.ts`

### Decisions

- No manual tagline set — the positional auto-tagline system assigns one at runtime based on event position.

## fix(csp): allow Twitter/X tracking endpoints in connect-src (2026-05-20)

### What changed

- Added `https://t.co` and `https://analytics.twitter.com` to the CSP `connect-src` directive in `vercel.json`.

### Why

Twitter's Universal Website Tag (`uwt.js`), loaded via GTM, POSTs conversion data to four endpoints (`t.co/1/i/adsctp`, `analytics.twitter.com/1/i/adsctp`, etc.). These domains were already in `script-src` and `img-src` but missing from `connect-src`, causing CSP violations that silently dropped all Twitter conversion tracking.

### Files affected

- `vercel.json`

### Decisions

Purely additive change. No new origins introduced: `t.co` and `analytics.twitter.com` were already trusted in `img-src`. This just extends the allowlist to `connect-src` for XHR/fetch requests from the same trusted domains.

## feat(events): add LA show July 19 at Lyric Hyperion, update TBA cities (2026-05-20)

### What changed

- Added confirmed Los Angeles show: July 19 at Lyric Hyperion Theater & Cafe (2106 Hyperion Ave, Silver Lake), 6:30 to 8:30 PM, with Eventbrite modal checkout widget.
- Updated TBA cities to Chicago and Houston (top South Asian population metros without upcoming confirmed shows), replacing San Diego.
- LA stays in TBA_CITIES so it automatically reverts to a "Coming soon" card after the July 19 show passes on next deploy.
- Added dedup logic to `allEvents`: TBA city cards are suppressed at build time when that city already has an upcoming confirmed event, preventing duplicate cards.

### Files affected

- `src/data/events.ts`

### Decisions

- Importing `isEventPast` into `events.ts` keeps the dedup co-located with the data — no changes needed in tickets.astro or index.astro.
- TBA city selection based on South Asian population density: Chicago and Houston are the largest distinct metros without shows after NYC, SF, Philly, and LA.

## content: add Gen Zenophobic podcast URL (2026-05-15)

### What changed

- Added YouTube URL to the Gen Zenophobic press entry in `src/data/press.ts` so the podcast is now a clickable link in the press section.

### Files affected

- `src/data/press.ts`

## feat(analytics): merge revenue dashboard with current main (2026-05-15)

### What changed

- Added the admin Analytics tab with revenue KPIs, charts, lead funnel metrics, channel attribution, application status metrics, and a manual Eventbrite sync action.
- Added Firestore-backed analytics infrastructure: Eventbrite order sync, order and sync metadata types, service-account Firestore access, analytics API aggregation, and authenticated sync endpoints for manual or external scheduled runs.
- Added Kit subscriber sync after successful lead capture, plus a CRON_SECRET-protected backfill endpoint that reads Firestore leads with service-account credentials.
- Preserved current `main` lead-capture hardening, click-id support, IndexNow deploy pings, city/event content, smoke-test setup, and Firebase tooling while integrating the analytics branch.
- Restricted analytics and manual order sync Firebase-token access to UIDs listed in `ADMIN_UIDS`; external job access still uses `CRON_SECRET`.

### Files affected

- `src/components/admin/AnalyticsDashboard.tsx`
- `src/pages/api/analytics.ts`
- `src/pages/api/sync-orders.ts`
- `src/pages/api/sync-leads-to-kit.ts`
- `src/pages/api/capture-lead.ts`
- `src/lib/eventbrite.ts`
- `src/lib/firestoreAdmin.ts`
- `src/lib/kit.ts`
- `src/types/analytics.ts`
- `firestore.rules`
- `vercel.json`
- `.env.example`

### Required environment

- `ADMIN_UIDS`: comma-separated Firebase Auth UIDs allowed to view analytics and manually sync orders.
- `EVENTBRITE_API_TOKEN`: Eventbrite private API token for order sync.
- `KIT_API_SECRET`: Kit API secret for lead subscriber sync.
- `CRON_SECRET`: bearer token for external scheduled jobs and Kit backfill endpoints.

---

## feat(seo): IndexNow sitemap ping after every deploy (2026-05-15)

### What changed

- Added `scripts/ping-indexnow.mjs`: reads all URLs from the generated sitemap XML and POSTs them to IndexNow after every build. Bing and other IndexNow-compatible engines are notified immediately on deploy.
- Added `public/053daf33e1f144f28143394db082d4b7.txt`: IndexNow key verification file served at `garammasaladating.com/053daf33e1f144f28143394db082d4b7.txt`.
- Added `postbuild` npm script so the ping runs automatically after `astro build`.
- Changed `vercel.json` `buildCommand` from `astro build` to `npm run build` so Vercel triggers the `postbuild` hook.
- Handles Vercel's generated sitemap location under `dist/client` so the postbuild hook pings the deployed sitemap instead of skipping.
- Limits automatic pings to production Vercel builds, with `INDEXNOW_DRY_RUN=1` available for local verification.

### Why

Google deprecated their sitemap ping endpoint in January 2023. No search engine was being notified when new articles were published. Sitemap was regenerated on every deploy but search engines only discovered new URLs on their own crawl schedule. IndexNow provides an automated post-deploy notification path.

### Note on Google

Google does not officially support IndexNow. For Google indexing, the sitemap at `https://garammasaladating.com/sitemap-index.xml` must be submitted once in Google Search Console. After that, Google re-crawls it on its own schedule. IndexNow data shared by Bing may also benefit Google indirectly.

### Files affected

- `scripts/ping-indexnow.mjs` (new)
- `public/053daf33e1f144f28143394db082d4b7.txt` (new)
- `package.json`
- `vercel.json`
- `CHANGELOG.md`

---

## fix(api): keep lead capture routes server-side (2026-05-15)

### What changed

- Marked the lead capture and phone update API routes as non-prerendered so Vercel deploys them as server handlers.
- Fixes production `405 Method Not Allowed` responses from `/api/capture-lead`.

### Files affected

- `src/pages/api/capture-lead.ts`
- `src/pages/api/update-lead.ts`
- `CHANGELOG.md`

---

## fix(footer): keep featured city links visible (2026-05-15)

### What changed

- Updated footer show-link generation so featured market links like Los Angeles, San Francisco, and San Diego stay visible even as announced event inventory changes.
- Preserves announced show links and de-dupes featured cities already present from upcoming events.

### Files affected

- `src/data/footer.ts`
- `CHANGELOG.md`

---

## chore(firebase): add local Firebase CLI for rules deploys (2026-05-15)

### What changed

- Added `firebase-tools` as a dev dependency so `npx firebase ...` resolves to the deploy CLI instead of the Firebase app SDK.
- Reauthenticated the Firebase CLI and deployed `firestore.rules`.

### Files affected

- `package.json`
- `package-lock.json`
- `CHANGELOG.md`

---

## content(events): normalize event city and state labels (2026-05-15)

### What changed

- Split event location data into `city`, full `state`, and `stateAbbr` fields.
- Added a shared event location formatter so public event cards render `City, State`.
- Updated tickets, home shows, links, city ticket buttons, apply success tickets, and admin prep labels to use the shared formatter.
- Added tests that preserve existing labels like `Manhattan, New York`, `Jersey City, New Jersey`, and `Philadelphia, Pennsylvania` while fixing California labels.

### Files affected

- `src/data/events.ts`
- `src/utils/eventCity.ts`
- `src/pages/tickets.astro`
- `src/components/home/HomeShows.astro`
- `src/components/home/HomeHero.astro`
- `src/components/apply/ApplySuccessPanel.tsx`
- `src/components/admin/AdminDashboard.tsx`
- `src/pages/cities/[slug].astro`
- `src/pages/links.astro`

---

## content(events): expand San Francisco city label on event cards (2026-05-15)

### What changed

- Updated the San Francisco event entries to display `San Francisco, California` on tickets and show cards.

### Files affected

- `src/data/events.ts`
- `CHANGELOG.md`

---

## content(copy): restore almost sold out and remove new dates announced (2026-05-15)

### What changed

- Restored `Almost sold out` for the first event subtitle.
- Replaced `New dates announced` with a sales-focused line so the event copy stays useful without sounding awkward.

### Files affected

- `src/data/copy.ts`
- `CHANGELOG.md`

---

## content(copy): make event card subtitles more sales focused (2026-05-15)

### What changed

- Replaced the awkward event subtitle sequence with clearer sales-focused copy in `EVENT_TAGLINES`.
- Kept the event card CTA text unchanged and only updated the supporting submessage line.

### Files affected

- `src/data/copy.ts`
- `CHANGELOG.md`

---

## docs(process): add branch safety rule to agent instructions (2026-05-15)

### What changed

- Added a root `AGENTS.md` with an explicit branch safety rule.
- Updated `CLAUDE.md` to forbid committing or pushing on `main` or `master`.
- Added a lessons note so the branch mistake is recorded and not repeated.

### Files affected

- `AGENTS.md`
- `CLAUDE.md`
- `LESSONS.md`
- `CHANGELOG.md`

---

## docs(enhancements): expand admin event management plan (2026-05-15)

### What changed

- Expanded the Admin Event Management backlog item with a rollout plan, acceptance criteria, and open implementation decisions.
- Added a planning note that this item should stay documentation-only until implementation is explicitly requested.
- Recorded the correction in `LESSONS.md` so enhancement backlog items are not treated as build requests.

### Files affected

- `ENHANCEMENTS.md`
- `LESSONS.md`
- `CHANGELOG.md`

---

## data(events): add SF Seed Round and Philadelphia shows, fix city page lifecycle (2026-05-15)

### What changed

- Added SF Seed Round show at The Faight Collective on Jun 25, 6:30 to 8:30 PM (eventbriteId 1989633237573)
- Added Philadelphia show at Next In Line Comedy on Jul 12, 7:30 to 9:30 PM (eventbriteId 1989618938805)
- Extracted VENUE_FAIGHT_COLLECTIVE and VENUE_NEXT_IN_LINE constants; backfilled streetAddress and postalCode for the existing May 10 SF event
- Updated SF and Philadelphia city pages: present-tense body copy, venue-specific FAQs, venueName, includeEventSchema enabled
- Moved Philadelphia from us-northeast.ts to active.ts (spread order in index.ts requires this to avoid us-northeast overwriting active entries)
- Restored status: "coming-soon" and waitlist CTAs for both SF and Philadelphia after incorrectly setting them to "active" — city page rendering is already event-driven via getUpcomingEventsForCity(), so the status field and hub badge auto-update based on event presence without any manual change
- Added caveat to STEALER discount code text in apply form and success panel: only valid for Garam Masala produced events, not external promoter events like Next In Line Comedy
- Added Admin Event Management CRUD feature to ENHANCEMENTS.md

### Files affected

- `src/data/events.ts`
- `src/data/cities/active.ts`
- `src/data/cities/us-northeast.ts`
- `src/components/apply/ApplySuccessPanel.tsx`
- `src/components/ApplyPage.tsx`
- `ENHANCEMENTS.md`

### Decisions

- SF and Philadelphia keep status: "coming-soon" because they are touring cities, not recurring venues like Manhattan or Jersey City. The hub page already auto-overrides the badge to "Tickets Available" when events exist, and auto-reverts to "Coming Soon" when they expire via isEventPast().
- Admin CRUD enhancement logged in ENHANCEMENTS.md as the long-term solution for code-free event management.

## fix(leads): route signup forms through hardened lead API (2026-05-14)

### What changed

- Moved the homepage Spice List, homepage popup, city waitlist, city notify, tickets notify, reusable lead modal, and request-city flows off direct client Firestore lead writes and onto `/api/capture-lead` plus `/api/update-lead`.
- Hardened `/api/capture-lead` to trim and cap submitted fields to the same limits enforced by Firestore rules, including the 50-character `source` limit that can be exceeded by page-specific Spice List attribution.
- Added `fbclid` and `gclid` support to `/api/capture-lead` and `firestore.rules`, with a server fallback that retries without those click IDs if currently deployed Firestore rules have not been updated yet.
- Excluded local `.worktrees/**` directories from Vitest and ESLint so auxiliary worktrees and their `node_modules` are not treated as part of this app.
- Updated Playwright smoke tests to preview `dist/client` with a local static server that preserves extensionless route lookup and redirect behavior.
- Restored the `/links` destination in the shared footer link data so the public links page remains reachable from the site footer.
- Hardened best-effort geo attribution against non-JSON responses and stopped local preview from loading PostHog/Eventbrite scripts that cannot run correctly on localhost.
- Added focused tests for capture-lead sanitization, click-ID fallback, malformed email rejection, and lead attribution click-ID capture.

### Why

Lead submissions could fail with a generic "Something went wrong" when the client payload included attribution fields not accepted by Firestore rules, especially paid click IDs from Facebook/Google traffic. Centralizing writes through the server endpoint keeps popup, waitlist, and Spice List submissions consistent and prevents oversized attribution fields from causing permission-denied errors.

---

## fix(seo): Google indexing recovery for 328 discovered-not-indexed pages (2026-05-11)

### What changed

Root cause: Google discovered 328 URLs via the sitemap but wasn't crawling them due to weak internal link signals, a noindex/sitemap contradiction on /waiver, and thin cross-linking on the two crawled-not-indexed journal articles.

- `src/components/home/HomeJournal.astro` (new): "From the Journal" section added as the last section on the homepage, before the email signup and footer. Shows the 3 most recently published journal articles with title, excerpt, and Read link. Uses `var(--off-white)` background to maintain section color alternation (HomeFAQ above is cream-warm, HomeSignup below is brand-red). Cards are full-width on mobile, 3-column grid on desktop. This creates direct homepage-to-article links, the strongest possible internal signal for crawl prioritization.
- `src/pages/index.astro`: Imports and renders `HomeJournal` after `HomeFAQ`.
- `astro.config.mjs`: Added `/waiver` to the sitemap filter exclusion list (alongside `/admin` and `/contestant-prep`). The waiver page has `noindex` but was leaking into the sitemap, sending Google a contradictory signal.
- `src/pages/faq.astro`: Updated the "What cities is Garam Masala Dating in?" answer to link to `/cities` instead of just `/tickets`. Adds a crawlable internal link from a high-value FAQ page to the cities hub, and now mentions LA, SF, and San Diego expansion.
- `src/data/journal/core.ts`: Added city cross-links to both crawled-not-indexed journal articles. The casting article closing paragraph now links to `/apply`, `/cities/manhattan`, and `/cities/jersey-city`. The prep article closing paragraph now links to `/cities/manhattan` and `/apply`. Both previously had zero outbound links to the rest of the site.
- `src/data/cities/europe.ts`: Fixed Hamburg metaDescription which was truncated mid-sentence ("...and northern."). A cut-off meta description is a direct content quality signal Google uses to deprioritize indexing.
- `public/llms.txt`: Removed stale `/south-asian-dating-tips` entry (that route redirects to `/journal`) and updated the Journal entry description.

### Why

Google's "Discovered - currently not indexed" status means URLs were found in the sitemap but not crawled. Google rations crawl budget based on how prominently a site's own pages link to its content. The homepage had zero body links to journal articles or city pages. After this change, every homepage visitor (and Googlebot's homepage crawl) will encounter direct links to 3 journal articles. The FAQ and journal cross-links further distribute link equity from high-value pages.

### Files affected

`src/components/home/HomeJournal.astro`, `src/pages/index.astro`, `astro.config.mjs`, `src/pages/faq.astro`, `src/data/journal/core.ts`, `src/data/cities/europe.ts`, `public/llms.txt`

### Post-deploy manual actions required

1. Resubmit `sitemap-index.xml` in Google Search Console after deploy.
2. Use URL Inspection to request indexing for: `/journal`, `/cities`, the top 5 city pages, and the 2 previously crawled-not-indexed journal articles. Limit is ~10-20 requests per day.
3. Share journal article URLs directly on social media (not linktree) to generate organic traffic signals that raise Google's crawl demand estimate.

---

## fix(seo): suppress /api/geo robots.txt warning + fix deriveSeoTitle dangling prepositions (2026-05-01)

### What changed

- `public/robots.txt`: Added `Allow: /api/geo` before the blanket `Disallow: /api/` rule. Googlebot's renderer calls the geo endpoint on every page load (used by lead attribution) and was getting blocked, producing a Search Console "Googlebot blocked by robots.txt" warning for a resource that contains no indexable content. The more specific path wins per robots.txt precedence rules.
- `src/utils/meta.ts`: Fixed `deriveSeoTitle()` to strip trailing function words after word-boundary truncation. Previously, titles like "The Realest Way to Meet Desi Singles in NYC (That Isn't an App)" produced "The Realest Way to Meet Desi Singles in" which Google considers low-quality and replaces with the raw URL in search results. The fix adds a `DANGLING` set of prepositions, articles, conjunctions, and possessives. After truncation, any trailing function words are popped until the title ends on a meaningful word. 22 posts across 6 journal files were affected. The safety guard prevents the loop from emptying the entire word array.
- `src/utils/meta.test.ts`: Created new test file with 12 test cases for `deriveSeoTitle`, plus coverage for `pageTitle` and `ogTitle`.

### Why

Google Search Console showed the `the-realest-way-to-meet-desi-singles-in-nyc` journal post appearing as a raw URL instead of a title. Investigation revealed the `deriveSeoTitle` function was systematically producing dangling prepositions across 22 posts.

## feat(analytics): complete event tracking coverage (2026-04-29)

### What changed

- `src/lib/analytics.ts`: Added Meta Pixel standard event mapping (`Lead`, `CompleteRegistration`, `InitiateCheckout`, `Purchase`) — fires via `fbq("track", ...)` inside `trackLeadEvent()` for all mapped events. Changed `identifyLead()` to use PostHog's third `$set_once` argument for attribution properties, keeping `email` as the only `$set` field so first-touch UTM/referrer data is never overwritten by later interactions.
- `src/lib/leadAttribution.ts`: Added `fbclid` and `gclid` capture to `LeadAttribution` interface and sessionStorage. Both are captured first-touch via `setIfMissing()` and included in every attribution object, tying Facebook and Google ad clicks to Firestore lead documents.
- `src/env.d.ts`: Added `fbq` to the `Window` interface. Updated `posthog.identify` signature to include the optional third `$set_once` properties argument.
- `src/components/EventbriteWidgetInit.astro`: Added `fbq("track", "InitiateCheckout")` when checkout modal opens, `fbq("track", "Purchase", { value, currency })` on order complete.
- `src/pages/tickets.astro`: Same two Meta Pixel calls.
- `src/components/apply/ApplySuccessPanel.tsx`: Same two Meta Pixel calls.
- `src/components/apply/useApplyForm.ts`: Apply form now identifies by email (primary) with IG handle as fallback, matching all other lead forms. This eliminates split person profiles in PostHog where applicants were identified by `@ighandle` and lead-form submitters by email.
- `src/components/ui/FaqAccordion.astro`: Added `faq_opened` tracking via `trackLeadEvent()` inside the existing toggle listener. Component script changed from plain to module script to support the import.
- `src/components/LeadCaptureModal.astro`: Added `lead_phone_skipped` event on "Maybe later" button, and `lead_capture_modal_opened` event when any `[data-open-modal]` trigger opens the dialog.
- `src/components/NotifyModal.astro`: Added `lead_phone_skipped` event with city-slug-aware source.
- `src/components/home/HomeSignup.astro`: Added `lead_phone_skipped` event on skip button.
- `src/lib/analytics.test.ts`: Updated 4 `identifyLead` tests to match new 3-argument `posthog.identify` signature.

### Why

Meta Pixel was firing zero conversion events, making it impossible for Facebook/Instagram ad campaigns to optimize for conversions or build lookalike audiences from purchasers and applicants. The `fbclid`/`gclid` gap meant paid ad clicks couldn't be attributed to Firestore leads. The apply form's IG-handle identity created split PostHog person profiles. The `$set` overwrite on identify meant a user's original referral source could be replaced if they returned from a different channel. City-page FAQ interactions (via `FaqAccordion`) were invisible while homepage FAQ was fully tracked. Phone skip rate and lead modal open events were untracked, making funnel analysis of the email-to-phone step impossible.

### Decisions

- Meta Pixel standard events follow Meta's recommended naming (`Lead`, `CompleteRegistration`, `InitiateCheckout`, `Purchase`) rather than custom events, so they're immediately usable for ad optimization without additional pixel configuration.
- `InitiateCheckout` and `Purchase` are added inline in the 3 Eventbrite widget files rather than routing through `trackLeadEvent()`, because those files use different JS contexts (Astro module, Astro inline, React) and the existing code can't be shared.
- `$set_once` is used for all properties except `email` in `identifyLead()`. Email is always `$set` so it stays current if someone updates their address. Everything else (UTMs, landing page, referrer) is first-touch only.

## feat(analytics): add checkout_opened, checkout_abandoned, widget_load_failed events (2026-04-29)

### What changed

- `src/components/EventbriteWidgetInit.astro`: Added `checkout_opened` (fires when EB modal renders), `checkout_abandoned` (fires on close if no purchase, includes `duration_seconds`), and `widget_load_failed` (fires when `createWidget()` throws). Added `event_id` to `eb_cta_source` sessionStorage.
- `src/pages/tickets.astro`: Same three events. Also added the missing `closeObserver` MutationObserver that watches for modal removal — tickets.astro previously had no close detection at all.
- `src/components/apply/ApplySuccessPanel.tsx`: Same three events. Added a MutationObserver (none existed) at the `useEffect` level with proper cleanup returned from the effect.

### Why

The checkout funnel had a black hole between `cta_clicked` and `order_complete`. We can't track inside the Eventbrite iframe (browser same-origin policy), but we CAN detect when the modal appears and disappears. `duration_seconds` on `checkout_abandoned` distinguishes fast bounces (price friction, under ~10s) from slow abandons (form friction, over ~60s). `widget_load_failed` shows how many users fall through to the external link fallback.

### PostHog funnel to build

Insights > Funnels: `cta_clicked` → `checkout_opened` → `order_complete`. Breakdown by `city` or `utm_source`.

## fix(analytics): proxy PostHog through Vercel to bypass ad blockers (2026-04-29)

### What changed

- `vercel.json`: Added 3 Vercel rewrite rules that proxy all PostHog traffic through the site's own domain (`/ingest/*`) instead of loading directly from `us.i.posthog.com`. Ad blockers (uBlock Origin, Brave, Safari content blockers) cannot block first-party paths on the same domain.
- `vercel.json`: Added `https://us.posthog.com` to `script-src` and `connect-src` CSP directives for PostHog toolbar and survey compatibility.
- `src/components/posthog.astro`: Changed `api_host` from `"https://us.i.posthog.com"` to `"/ingest"`. Added `ui_host: "https://us.posthog.com"` so the PostHog toolbar and session replay player still link correctly to the PostHog UI.

### Why

PostHog was loading directly from external PostHog domains, which ad blockers block by default. With 70% mobile traffic and growing iOS Safari content blocker adoption, a significant portion of visitors were invisible. The reverse proxy routes all PostHog requests through the same domain as the site, making them indistinguishable from first-party requests.

The SDK's script URL self-adapts: the bootstrap snippet's string replace finds no match on `"/ingest"`, so it produces `/ingest/static/array.js`, which Vercel routes to PostHog's CDN.

### Decisions

- Kept existing PostHog CDN domains in CSP for cached-page transition safety.
- No changes to `EventbriteWidgetInit.astro` or `tickets.astro`: confirmed via Eventbrite docs that `EBWidgets.createWidget()` has no `affiliateCode` parameter. The `onOrderComplete` PostHog callback already captures richer attribution than Eventbrite's `aff` param would provide.
- Kept deferred loading strategy (`requestIdleCallback`) to avoid LCP impact.

## data(events): add SF show May 10, update NYC Pride to Jun 21 (2026-04-29)

### What changed

- Added San Francisco show at The Faight Collective on May 10 (6:30 to 8:30 PM) with Eventbrite ID 1988516311818
- Updated NYC Pride Edition date from Jun 14 to Jun 21 (same URL and venue, corrected date)
- Removed San Francisco from TBA_CITIES since it now has a confirmed show

### Files affected

- `src/data/events.ts`

### Decisions

- SF entry inserted in chronological order between Jersey City (May 3) and NYC (Jun 21)
- startTime/endTime set to 18:30/20:30 matching the 6:30 to 8:30 PM window on the Eventbrite listing

## design(cities): clean up CTA hierarchy and remove redundant red stat label (2026-04-23)

### What changed

Cleaned up three visual problems on all city landing pages via a single template change. No city data files were touched.

1. Removed the `communityStats` render entirely. The field was a generic sentence ("X has a growing South Asian community...") styled as a tiny red uppercase label, which looked like a broken UI element rather than editorial content.
2. Made inline CTA phrases in body paragraphs clickable. Text like "Get on the list" and "apply to be a contestant" was previously plain italic text. The template now regex-replaces those phrases with a `<button data-waitlist-trigger>` (opens the waitlist modal) and an `<a>` link to the apply page respectively. Applies to all city pages automatically.
3. Replaced the equal-weight two-button CTA stack with a primary button + small text link. The "Join Waitlist" button keeps the full bordered style; the "Apply to Be a Contestant" action is now a lightweight text link underneath, creating clear visual hierarchy instead of two identical-looking rows.

### Files affected

- `src/pages/cities/[slug].astro`

### Decisions

Template-only fix: using `set:html` with regex replacement is safe here because the data source is hardcoded TypeScript, not user input. Avoided touching any of the 300+ city data files by handling the transformation at render time.

## content(instagram): update third reel URL to latest post (2026-04-22)

### What changed

Updated the third entry in `INSTAGRAM_REEL_URLS` in `src/lib/constants.ts` from `https://www.instagram.com/reel/DWuAL_REcJD/` to `https://www.instagram.com/p/DXCWVUpPsDl/`.

### Files affected

- `src/lib/constants.ts`

---

## fix(seo): resolve Bing Webmaster alt-attribute and title-length warnings (2026-04-22)

### What changed

**Meta Pixel alt attribute** (`src/components/meta-pixel.astro`): Added `alt=""` to the noscript `<img>` tracking pixel. The pixel loads on every page via BaseLayout, which is why Bing flagged 629 pages. One-character fix, zero functional change.

**Journal index title** (`src/pages/journal/index.astro`): Shortened `"South Asian Dating & Relationships Journal"` to `"Desi Dating & Relationships Journal"` (67 total chars → 61). Fixes the one static page Bing flagged for exceeding its 65-char limit.

**`deriveSeoTitle` utility** (`src/utils/meta.ts`): New exported function that shortens a display title for use in the HTML `<title>` tag. Strategy: split at the first colon if within the 43-char limit, otherwise truncate at the last word boundary before 43 chars. 43 + " | Garam Masala Dating" (22) = 65 exactly. This is a pure function with no side effects and is reusable for any future content type.

**Journal post SEO titles** (`src/pages/journal/[slug].astro`, `src/data/journal/types.ts`): Journal posts use their full display title as `<h1>` (for readability and keyword density), but the `<title>` tag now uses `post.seoTitle ?? deriveSeoTitle(post.title)`. Added optional `seoTitle?: string` to `JournalPost` for manual per-post overrides when needed. 79 of 124 posts had display titles exceeding 43 chars — all now resolve cleanly without touching any data files.

### Files affected

- `src/components/meta-pixel.astro`
- `src/pages/journal/index.astro`
- `src/utils/meta.ts`
- `src/pages/journal/[slug].astro`
- `src/data/journal/types.ts`

## feat(analytics): hero/shows aff split + full session attribution on purchases (2026-04-22)

### What changed

**Hero vs shows tracking split** (`src/utils/eventUrl.ts`): Homepage hero pill and shows section now generate separate Eventbrite tracking link values (`garamsitehomehero` vs `garamsitehomeshows`). Previously both sent `garamsitehome`. All other pages unchanged.

**Full session attribution on every purchase** (`EventbriteWidgetInit.astro`, `tickets.astro`, `ApplySuccessPanel.tsx`): Every `order_complete` event (PostHog + dataLayer) now includes `landing_page`, `referrer_host`, `utm_source`, `utm_campaign`, `utm_medium`, `utm_content` from the existing `leadAttribution.ts` system. Reuses `buildLeadAttribution()` in TypeScript-capable scripts and reads `gmd-*` sessionStorage keys directly in `is:inline` scripts.

**Eventbrite tracking links to create** (6 total):
`garamsitehomehero` · `garamsitehomeshows` · `garamsitetickets` · `garamsitelinks` · `garamsitecities` · `garamsiteapply`

### Files affected

- `src/utils/eventUrl.ts` — aff suffix includes content for "home" campaign only
- `src/components/EventbriteWidgetInit.astro` — imports `buildLeadAttribution`, adds attribution to PostHog + dataLayer
- `src/pages/tickets.astro` — reads `gmd-*` sessionStorage keys directly, adds attribution
- `src/components/apply/ApplySuccessPanel.tsx` — imports `buildLeadAttribution`, adds attribution

---

## feat(analytics): track conversion source and push purchase events to dataLayer (2026-04-22)

### What changed

**Eventbrite tracking link differentiation** (`src/utils/eventUrl.ts`): Changed `aff` param from static `garamsite` to `garamsite{campaign}` so each page generates its own Eventbrite tracking link value. Add these 4 entries in Eventbrite → Manage → Tracking Links: `garamsitehome` (homepage), `garamsitetickets` (/tickets), `garamsitelinks` (/links), `garamsitecities` (city pages). Eventbrite will now attribute ticket sales and revenue per page source natively.

**Conversion source attribution** (`src/components/EventbriteWidgetInit.astro`, `src/pages/tickets.astro`): On every "Get Tickets" button click, the CTA's section, page path, city, and price are written to `sessionStorage` under `eb_cta_source`. The `onOrderComplete` callback reads this context and includes `source_section` and `source_page` in the PostHog `order_complete` event, so PostHog now shows which page/section drove each purchase. Key cleared from `sessionStorage` immediately after reading.

**GA4 purchase events** (same files): `onOrderComplete` now pushes a GA4-compatible ecommerce `purchase` event to `window.dataLayer` with currency, value, item name/ID, and source context. GTM can pick this up with a Custom Event trigger on `purchase` + GA4 Enhanced Ecommerce tag — enabling GA4 to track revenue and conversions.

### Files affected

- `src/utils/eventUrl.ts` — `aff` param now includes campaign name
- `src/components/EventbriteWidgetInit.astro` — sessionStorage write on click, enriched `onOrderComplete` with PostHog + dataLayer events
- `src/pages/tickets.astro` — same enrichment in inline widget script, added `price` to `widgetEvents`

### Decisions

- Tracking link values use no separators (alphanumeric only) per Eventbrite's constraints
- `sessionStorage` chosen over `localStorage` so context clears on tab close and doesn't bleed across sessions
- Fallback values (`"tickets"` / `"/tickets"`) ensure `order_complete` always has a source even if sessionStorage was somehow missed

---

## feat(seo): city page enrichment for Google indexability (2026-04-22)

### What changed

Added `communityStats`, `faqItems`, and `relatedArticleSlugs` optional fields to `CityData` interface (`src/data/cities/types.ts`). Updated `[slug].astro` to render three new sections: a community stat line between eyebrow and H1, a "From the Journal" related articles section (cream-warm background), and an FAQ accordion using native `details/summary` HTML (off-white background). Added FAQPage JSON-LD to the `@graph` array on city pages that include `faqItems`, building on the existing LocalBusiness + BreadcrumbList schema.

**Cities enriched with unique local content:**

- `active.ts`: San Diego (fixed incorrect sold-out claim, replaced with accurate coming-soon framing), Los Angeles, San Francisco
- `us-midwest.ts`: Chicago
- `us-south-texas.ts`: Dallas, Houston, Austin
- `us-northeast.ts`: Boston, Philadelphia
- `us-west.ts`: Seattle
- `us-southeast.ts`: Washington DC, Atlanta, Miami
- `canada.ts`: Toronto, Vancouver
- `uk.ts`: London
- `australia.ts`: Sydney

Each enriched city has: a unique community stat with real neighborhood callouts, 2 to 4 FAQ items with city-specific questions, and 2 to 3 related article slugs from the journal.

**Journal cross-links (Phase 4):** Added city page links at the end of 5 articles to build content cluster authority: "Where to Meet Indian Singles in NYC" and two other NYC articles link to `/cities/manhattan`; "Indian Comedy Shows in NYC" links to `/cities/manhattan`; "The Indian Tech Bro's Guide to Dating in Silicon Valley" links to `/cities/san-francisco`.

**Video constants:** Updated `YOUTUBE_VIDEO_ID` to `fw3keeNmJB4`, `uploadDate` to `2026-04-18`, duration to `PT1H31M20S`. Updated the corresponding test.

### Why

309 city pages were not being indexed by Google because 80 to 85 percent of every page was identical boilerplate. Google treated them as thin clones. Unique local content (neighborhood names, population stats, city-specific FAQ) gives each page genuine value. The journal cross-links build topical authority between content clusters. FAQPage JSON-LD enables rich results in search.

### Files affected

`src/data/cities/types.ts`, `src/pages/cities/[slug].astro`, `src/data/cities/active.ts`, `src/data/cities/us-midwest.ts`, `src/data/cities/us-south-texas.ts`, `src/data/cities/us-northeast.ts`, `src/data/cities/us-west.ts`, `src/data/cities/us-southeast.ts`, `src/data/cities/canada.ts`, `src/data/cities/uk.ts`, `src/data/cities/australia.ts`, `src/data/journal/events.ts`, `src/data/journal/core.ts`, `src/data/journal/entertainment.ts`, `src/data/journal/identity.ts`, `src/lib/constants.ts`, `src/lib/constants.test.ts`

---

## refactor(content): consolidate /south-asian-dating-tips into /journal with 301 redirects (2026-04-21)

### What changed

Merged the 3 standalone `/south-asian-dating-tips` articles into the `/journal` section. The separate section had only 3 posts against 116 journal posts, split SEO authority, and used an identical content format.

**Content moved**: Created `src/data/journal/tips.ts` holding the 3 tip posts as `JournalPost` objects with appropriate `relatedSlugs`. Added the new category to `src/data/journal/index.ts`. Each article now renders with the full journal template (related articles, prev/next navigation, mid-article CTA, hero background).

**301 redirects**: Added 4 permanent redirects in `astro.config.mjs` via Astro's `redirects` config, which the `@astrojs/vercel` adapter compiles to native Vercel redirects at build time. Confirmed all 4 rules appear with `"status": 301` in `.vercel/output/config.json`.

**Sitemap cleaned**: Removed all `tipPosts` / `south-asian-dating-tips` references from `astro.config.mjs` (import, `contentLastmod` map, `buildGitDatesMap`, `getPriority`, `getChangefreq`, sitemap filter). The 3 articles now appear in the sitemap under `/journal/*` with priority 0.6. Zero `/south-asian-dating-tips` URLs remain in the sitemap.

**Routes deleted**: Removed `src/pages/south-asian-dating-tips/index.astro` and `[slug].astro`. Removed old `src/data/tips.ts`.

**Footer link updated**: Removed the "Dating Tips" link pointing to `/south-asian-dating-tips` from `FOOTER_EXPLORE_LINKS` in `src/data/footer.ts`.

**LLM feeds updated**: Removed `tipPosts` imports from `llms.txt.ts` and `llms-full.txt.ts`. The 3 articles now appear naturally in the journal section of both feeds.

### Before/After URLs

| Old                                                                                      | New                                                                      | Status |
| ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | ------ |
| `/south-asian-dating-tips`                                                               | `/journal`                                                               | 301    |
| `/south-asian-dating-tips/how-to-find-love-as-a-desi-in-new-york`                        | `/journal/how-to-find-love-as-a-desi-in-new-york`                        | 301    |
| `/south-asian-dating-tips/how-to-find-someone-before-your-parents-arrange-marry-you-off` | `/journal/how-to-find-someone-before-your-parents-arrange-marry-you-off` | 301    |
| `/south-asian-dating-tips/why-going-with-the-flow-is-ruining-your-dating-life`           | `/journal/why-going-with-the-flow-is-ruining-your-dating-life`           | 301    |

### Files changed

- `src/data/journal/tips.ts` — new category file with 3 posts
- `src/data/journal/index.ts` — added import and spread
- `src/data/tips.ts` — deleted
- `src/pages/south-asian-dating-tips/index.astro` — deleted
- `src/pages/south-asian-dating-tips/[slug].astro` — deleted
- `astro.config.mjs` — redirects added, tipPosts references removed
- `src/data/footer.ts` — removed Dating Tips link
- `src/pages/llms.txt.ts` — removed tipPosts reference
- `src/pages/llms-full.txt.ts` — removed tipPosts reference and tips section

---

## fix(seo): fix sitemap lastmod, future-post exclusion, priority, changefreq, and footer hub link (2026-04-21)

### What changed

Six sitemap/SEO fixes across two files (`astro.config.mjs`, `src/data/footer.ts`).

**Root cause fixed — `const buildDate = new Date()`**: Every static page (homepage, all cities, all static pages) was falling through to `buildDate`, producing identical timestamps on every build. Google treats this as machine-generated noise and deprioritizes crawling. Removed `buildDate` entirely.

**Static page lastmod via git dates**: Added `STATIC_PAGE_FILES` map (URL → source file path) and `staticLastmod` object that calls the existing `getGitDate()` for each page's source `.astro` file. Each static page now gets a real, distinct lastmod that auto-updates when the file is modified in git. No hardcoded dates that go stale.

**City page lastmod via git dates**: Added `getCityLastmod()` that scans all `src/data/cities/*.ts` files and returns the most recent git modification date across all of them. City pages now reflect actual data changes rather than build time.

**Future `dateModified` clamped at today**: `effectiveDate()` now caps its result at `TODAY_STR`. A post with `dateModified: "2026-05-05"` was previously emitting `<lastmod>2026-05-05</lastmod>` in the sitemap even if the post was live. Now capped to the build date.

**`tipPosts` filtered by `isPublished()`**: `tipPosts` was not filtered before being added to `contentLastmod`. Added `tipPostsPublished = tipPosts.filter(p => isPublished(p.datePublished))`, matching the existing pattern for journal posts.

**Belt-and-suspenders sitemap filter**: The sitemap `filter` function now explicitly excludes any `/journal/` or `/south-asian-dating-tips/` URL not present in `contentLastmod`. This catches future-dated posts that somehow got rendered as pages before `isPublished` was enforced.

**Priority tuning**: `/cities` hub page: 0.5 (default) → 0.7. `/cities/[slug]`: 0.4 → 0.5. `/links`: 0.7 → 0.3. `/privacy`, `/terms`, `/waiver`: 0.5 → 0.3.

**`changefreq` added**: New `getChangefreq()` function added to `serialize()`. Homepage: `daily`. Hub pages (`/journal`, `/south-asian-dating-tips`, `/cities`): `weekly`. All posts and city pages: `monthly`. All static pages: `monthly`.

**Footer hub link for `/south-asian-dating-tips`**: This hub page had zero internal links from the homepage, nav, or footer. Added `{ label: "Dating Tips", href: "/south-asian-dating-tips" }` to `FOOTER_EXPLORE_LINKS` in `src/data/footer.ts`. `/journal` and `/cities` were already present in the footer.

### Files changed

- `astro.config.mjs` — all sitemap logic
- `src/data/footer.ts` — added Dating Tips footer link

### Decisions

- Used git dates for static pages rather than hardcoded dates: self-updating, uses existing `getGitDate()` infrastructure, never goes stale.
- `effectiveDate` cap is intentional: a future `dateModified` is a planned refresh date, not a signal that content has already changed. Capping prevents false freshness signals to Google.

---

## fix: smoke-test SHA poll, seenNo CSS selector, modal token extraction (2026-04-16)

### What changed

**smoke-tests.yml:** Reverted the broken SHA-based polling loop. Astro SSG builds static HTML and never embeds `GITHUB_SHA` in page content, so `grep -q "${GITHUB_SHA}"` always timed out after 300 seconds and the Playwright tests never ran. Replaced with `sleep 90` and added a comment pointing to the Vercel Deployments API as the correct upgrade path when a `VERCEL_TOKEN` secret is available.

**ApplyPage.module.css:** Fixed a CSS selector mismatch in `.seenNo`. The JSX renders `<p className={styles.seenNo}>` directly, so `.seenNo p {}` never matched. Merged `margin-top: 10px` and the font/color/line-height styles into a single `.seenNo {}` rule so brand-red text color, 13px size, and 1.55 line-height all apply correctly.

**Modal.astro + modal-tokens.css:** Extracted the two hardcoded `padding: 24px` values in Modal.astro into `--modal-inner-padding` and `--modal-content-padding` tokens in modal-tokens.css. Both default to 24px, matching prior behavior exactly.

**LeadCaptureModal.astro:** Added `phoneSuccessMessage` prop so the success message text is configurable per-channel. The phone submission path now reads `data-lc-phone-success-msg` instead of hardcoding the string "You're on the list! Deals incoming."

**EventbriteWidgetInit.astro:** Switched the `popstate` guard from `e.state?.ebModal` to the `historyEntryPushed` boolean flag. More reliable because it does not depend on the state object surviving serialization.

**ApplyPage.tsx:** Moved the hardcoded disclaimer text to `copy.ts` as `submissionDisclaimer`.

**scripts/setup-branch-protection.sh:** Added `gh` CLI availability and auth prerequisite checks so the script fails fast with an actionable message instead of silently erroring mid-run.

### Files affected

- `.github/workflows/smoke-tests.yml`
- `src/components/ApplyPage.module.css`
- `src/components/ui/Modal.astro`
- `src/components/ui/modal-tokens.css`
- `src/components/LeadCaptureModal.astro`
- `src/components/EventbriteWidgetInit.astro`
- `src/components/ApplyPage.tsx`
- `src/data/copy.ts`
- `scripts/setup-branch-protection.sh`

---

## feat: success panel EB widget + Instagram DM + scroll/back-button fix (2026-04-15)

### What changed

**Bug 11 (ApplySuccessPanel):** The "Get Tickets" button in the apply success panel now opens the Eventbrite checkout widget inline (same modal as the tickets/shows pages) with the STEALER promo code pre-applied, rather than opening a new tab. The component loads the EB script lazily via `useEffect` and falls back to an external `<a>` link if the next show has no `eventbriteId`. Instagram card copy updated to "Follow and DM @garammasaladating" — more actionable for applicants who just submitted. Added `border: none; cursor: pointer` to `.successTicketButton` so the style applies identically whether the element is rendered as `<button>` or `<a>`.

**Bug 6 (Eventbrite scroll preservation):** Eventbrite's SDK calls `window.scrollTo(0,0)` when it opens its checkout modal, jumping the viewport to the top. `EventbriteWidgetInit.astro` now saves `window.scrollY` on each trigger button click and restores it via `requestAnimationFrame` once `eds-structure_main` is injected into the DOM.

**Bug 10 (Mobile back button):** On mobile, pressing the hardware back button while the Eventbrite modal was open navigated away from the page. The fix uses the History API: a dummy entry `{ ebModal: true }` is pushed when the modal opens; a `popstate` listener intercepts the back gesture and clicks the modal's close button instead. A `MutationObserver` detects when `eds-structure_main` is removed (modal closed normally) and calls `history.back()` to clean up the dummy entry, keeping the browser history consistent.

### Files affected

- `src/components/apply/ApplySuccessPanel.tsx`
- `src/components/ApplyPage.module.css`
- `src/components/EventbriteWidgetInit.astro`

---

## ci: fix smoke test placement and add production health check (2026-04-15)

### What changed

Fixed two compounding problems with the smoke test setup.

**Problem 1: Smoke tests were post-merge.** Running Playwright after a merge can't block anything.

**Problem 2: Smoke tests tested a local build, not production.** Without `PLAYWRIGHT_BASE_URL` set, the post-merge job just rebuilt locally — catching nothing that the `build` job in ci.yml didn't already catch.

**Fixes:**

`.github/workflows/ci.yml` — Added `smoke` job (Job 5). Playwright runs pre-merge, builds locally, tests all routes across 4 viewports (iPhone, iPad, iPad landscape, desktop). Results are visible on every PR so broken builds are obvious before merging.

`.github/workflows/smoke-tests.yml` — Repurposed as a **production health check**. Now sets `PLAYWRIGHT_BASE_URL: https://garammasaladating.com` so it hits the live site after deploy. Adds a 90-second wait for Vercel to finish. Tells you if the deploy itself broke production.

Note: enforcing these as hard merge blockers requires GitHub Pro (branch protection on private repos). The checks run and are visible; blocking requires upgrading when ready.

### Files affected

- `.github/workflows/ci.yml`
- `.github/workflows/smoke-tests.yml`

## fix(coderabbit): address all 11 unresolved PR comments (2026-04-14)

### What changed

11 fixes across 13 files in response to CodeRabbit review on PR #14. 4 threads dismissed with explanation (already fixed / new-file typography / wrong rule application).

**TermsModal.module.css** — Replaced both `background: white` literals with `var(--white)`. The `.dialog` and secondary button background were both hardcoded; both now use the design token.

**AuthorBio.astro / copy.ts** — Moved the author bio paragraph ("Co-creator and host...") from inline JSX into `AUTHOR_BIO.surbhi` in `src/data/copy.ts`. All user-facing text now lives in the data layer.

**HomeShows.astro + HomeHero.astro + EventbriteWidgetInit.astro** — Fixed duplicate DOM IDs: HomeShows and HomeHero were both rendering `eventbrite-widget-modal-trigger-{id}` for the same event when co-rendered on index.astro. HomeShows now uses `eventbrite-widget-modal-trigger-home-shows-{id}`. Both triggers now carry `data-eb-event-id` attribute. EventbriteWidgetInit prefers `dataset.ebEventId` for extraction and falls back to parsing the DOM id for any legacy triggers.

**HomeStats.astro** — Replaced en dash in CSS comment `(480px–767px)` with `(480px to 767px)`.

**capture-lead.ts** — Switched geo coordinate parsing from `parseFloat()` + `isFinite()` to `Number()` + `Number.isFinite()`. `parseFloat("40.7abc")` silently returns `40.7`; `Number("40.7abc")` returns `NaN` and is correctly rejected. Prevents malformed coordinate strings from being persisted to Firestore.

**faq.astro** — Replaced em dash separator in FAQ answer with a comma: `"matchmaking — and"` → `"matchmaking, and"`.

**situationship-masterclass.astro** — Added `.mc-cta-btn:active { transform: scale(0.97); }` per the mandatory press-feedback rule for all CTA buttons.

**llms-full.txt.ts** — Fixed malformed sentence: `"through the show: and counting"` → `"through the show, and counting"`. CodeRabbit suggested an em dash, but that violates the no-dash rule; comma used instead.

**links.astro** — Added `hasLink &&` guard to the Eventbrite branch condition. Without it, `buildTicketUrl(event.url, ...)` could throw at render time if `event.url` is empty or `"#"`.

**waiver.astro** — Hardened `postMessage` handler: now checks `e.origin` against a JotForm allowlist before processing, and validates `data.formID === "261031391833047"` to prevent unrelated cross-origin messages from hiding the loader early.

**copy.ts** — Fixed `shortDescription`: `"Bi-weekly in Manhattan"` → `"Weekly in Manhattan"` to match the show's actual cadence and align with the full description which says "every week."

### Files affected

- `src/components/apply/TermsModal.module.css`
- `src/components/AuthorBio.astro`
- `src/components/EventbriteWidgetInit.astro`
- `src/components/home/HomeHero.astro`
- `src/components/home/HomeShows.astro`
- `src/components/home/HomeStats.astro`
- `src/data/copy.ts`
- `src/pages/api/capture-lead.ts`
- `src/pages/faq.astro`
- `src/pages/journal/situationship-masterclass.astro`
- `src/pages/links.astro`
- `src/pages/llms-full.txt.ts`
- `src/pages/waiver.astro`

### Decisions

- Dismissed 4 threads: journal badge (already fixed + rule targets iOS input zoom, not decorative spans), TermsModal font-size threads (new file, not a modification), cities/[slug] soldOut (already fixed in bd0bbcf).
- Used comma (not em dash) for the llms-full.txt.ts sentence fix — em dash would violate the no-dash rule.

## fix(apply): clear jsxDEV prod cache + fix hero image path (2026-04-14)

### What changed

**Vite dep cache poison fixed** (`astro.config.mjs`) — After running `astro build`, Vite's esbuild pre-bundler was caching `react/jsx-dev-runtime` with `NODE_ENV=production`. The production variant of that module explicitly sets `exports.jsxDEV = void 0`, so every subsequent `astro dev` session threw `TypeError: jsxDEV is not a function` and the apply page crashed on load. Root cause: esbuild constant-folded `process.env.NODE_ENV === 'production'` to `true` during dep optimization, and Vite's cache invalidation only watches config/lockfile hashes, not NODE_ENV changes. Fix: added `optimizeDeps.esbuildOptions.define['process.env.NODE_ENV'] = '"development"'` to `astro.config.mjs`. The `optimizeDeps` section only runs during `astro dev`, never during `astro build`, so hardcoding `development` here is correct. Also cleared the stale `node_modules/.vite/` cache. This is the standard Vite fix for CJS packages that branch on NODE_ENV at bundle time.

**Apply page background image path corrected** (`src/pages/apply.astro`) — The decorative background image was referencing `/images/promo/cupid-garden.webp`, which does not exist in that directory. Updated to `/images/hero/hero.webp`, which exists and is the appropriate hero photo for this page.

### Files affected

- `astro.config.mjs` — added `optimizeDeps.esbuildOptions.define`
- `src/pages/apply.astro` — fixed background image path

### Decisions

The permanent fix for the jsxDEV issue is the `optimizeDeps.esbuildOptions.define` config, not just clearing the cache. Without it, the next `astro build` run would re-poison the cache. The `define` ensures dev-mode React is always used during dep pre-bundling regardless of how the cache was last built.

---

## Code review fixes: part 4 (CTA data layer, press feedback, font-size, test mock) (2026-04-14)

### What changed

**"Grab My Spot" moved to data layer** (`src/data/copy.ts`, `src/pages/cities/[slug].astro`) — The literal string was hardcoded twice in the city template. Added `EVENTS.ticketCta` to `copy.ts` and replaced both instances. No visual change; text stays "Grab My Spot". Aligns with the rule that all user-facing copy lives in `src/data/`.

**`.city-cta` font-size raised from 15px to 16px** (`src/pages/cities/[slug].astro`) — Interactive CTAs must be at or above 16px to prevent iOS auto-zoom on focus.

**`.city-cta` press feedback added** (`src/pages/cities/[slug].astro`) — Added `transform 0.15s` to the transition list and `.city-cta:active { transform: scale(0.97) }` so all ticket/apply CTAs on city pages produce the required scale press feedback.

**`.event-link:active` press feedback added** (`src/pages/links.astro`) — Both `a.event-link` and `button.event-link` now scale on press. Added to the base `.event-link:active` rule; the existing `transition: all 0.2s ease` already covered transform.

**`.lc-skip:active` press feedback added** (`src/components/LeadCaptureModal.astro`) — Skip button in the lead capture modal now scales on press. Added `transform` to the transition list and `.lc-skip:active { transform: scale(0.97) }`.

**Test mock corrected** (`src/components/apply/useApplyForm.test.ts`) — `mockUploadBytesResumable` changed from `mockReturnValue` to `mockImplementation`. With `mockReturnValue`, every call shared the same `cancel: vi.fn()` instance; `mockImplementation` ensures each call gets a fresh spy, preventing cross-test state leakage.

### Skipped finding

`journal-card-badge` font-size (`src/pages/journal/index.astro:281`) remains at 11px. The badge is a decorative pill inside a card — it is not itself interactive. The 16px rule applies to buttons, inputs, and links per CLAUDE.md, not to text nested inside them. Font sizes are also explicitly called out as intentional typographic choices.

### Files affected

- `src/data/copy.ts`
- `src/pages/cities/[slug].astro`
- `src/pages/links.astro`
- `src/components/LeadCaptureModal.astro`
- `src/components/apply/useApplyForm.test.ts`

---

## Code review fixes: part 3 (badge, press-feedback, soldOut, isPublished) (2026-04-13)

### What changed

**Journal badge font-size** (`src/pages/journal/index.astro`) — `.journal-card-badge` raised from 9px to 11px for improved readability. Previous value was below the project minimum for text inside interactive elements.

**Animation-delay inline style removed** (`src/pages/journal/index.astro`) — `style={animation-delay: ...}` on `.journal-card` replaced with `data-index={i}` + 15 scoped CSS attribute-selector rules (`.journal-card[data-index="N"]`). Inline style props are banned by project rules.

**:active press feedback on modal buttons** (`HomeShows.astro`, `LeadCaptureModal.astro`, `NotifyModal.astro`) — Added `transform: scale(0.97)` on `:active` and extended `transition` to include `transform 0.06s` on `.modal-submit` (all three files), `.lc-submit`, and `.modal-skip`. Required by the CLAUDE.md design rule that every button must have `:active` press feedback.

**Sold-out detection unified** (`HomeShows.astro`, `links.astro`, `cities/[slug].astro`) — Replaced `tagline?.toLowerCase().includes("sold out")` with `event.soldOut ?? false` in three files. `tickets.astro` already used the boolean; these were the remaining outliers. Tagline parsing is fragile; `EventEntry.soldOut` is the canonical machine-readable field.

**`isPublished` utility extracted** (`src/utils/date.ts` new, `src/data/journal/index.ts`, `src/pages/journal/index.astro`) — Identical UTC-normalized publish-date logic existed in both `journalPostsPublished` (data layer) and `isMasterclassPublished` (page layer). Consolidated into a single exported `isPublished(dateStr)` function in `src/utils/date.ts`. Both consumers now import the shared helper; local function removed.

**termsAgreed test ambiguity fixed** (`src/components/apply/useApplyForm.test.ts`) — The `"validation requires termsAgreed"` test was missing an `email` field. Without it, `errors.email` would also be truthy after submit, making the assertion that `submitted === false` ambiguous. Added `set("email", "valid@example.com")` so the only missing required field is `termsAgreed`.

### Files affected

- `src/pages/journal/index.astro`
- `src/components/home/HomeShows.astro`
- `src/components/LeadCaptureModal.astro`
- `src/components/NotifyModal.astro`
- `src/utils/date.ts` (new)
- `src/data/journal/index.ts`
- `src/pages/links.astro`
- `src/pages/cities/[slug].astro`
- `src/components/apply/useApplyForm.test.ts`

---

## Code review fixes: part 2 (tests, tokens, events, tickets) (2026-04-13)

### What changed

**City error-clear test strengthened** (`src/components/apply/useApplyForm.test.ts`) — `handleCityInputChange clears city error` now also asserts `errors.name` stays "Required" before and after the call, proving the handler is surgical and does not wipe the whole error map.

**Journal badge color token** (`src/pages/journal/index.astro`) — `.journal-card-badge` `color: white` replaced with `color: var(--white)`. CHANGELOG Phase 5 did this in masterclass.astro; journal/index was not in scope. No visual change.

**Email test body assertions** (`test/notify-application.test.ts`) — The `email missing` and `email malformed` tests now assert `body.error === "Missing required fields"`, consistent with the `name missing` test and the actual API response.

**`getEventDisplayStatus` helper** (`src/data/events.ts`) — New exported helper returns `"Sold out"` when `event.soldOut` is true, otherwise returns `event.tagline`. CHANGELOG Phase 3 added `soldOut` as a machine-readable flag distinct from `tagline`; both llms pages were not updated in that pass and only used `tagline`, silently dropping sold-out shows with no tagline text.

**llms pages updated** (`src/pages/llms.txt.ts`, `src/pages/llms-full.txt.ts`) — Upcoming event status now calls `getEventDisplayStatus` instead of reading `tagline` directly.

**Eventbrite outside-click close on `/tickets`** (`src/pages/tickets.astro`) — Added MutationObserver that wires an outside-click handler on the Eventbrite modal container once it appears in the DOM. `EventbriteWidgetInit.astro` has the same pattern but `tickets.astro` uses `is:inline define:vars` and cannot import that component, so the observer is added inline. Uses the same `dataset.listenerAttached` guard to prevent double-registration.

### Files affected

- `src/components/apply/useApplyForm.test.ts`
- `src/pages/journal/index.astro`
- `test/notify-application.test.ts`
- `src/data/events.ts`
- `src/pages/llms.txt.ts`
- `src/pages/llms-full.txt.ts`
- `src/pages/tickets.astro`

---

## Code review fixes: upload, a11y, schema, CSS token, tests (2026-04-13)

### What changed

**Cancellable photo upload** (`src/components/apply/useApplyForm.ts`) — Replaced `uploadBytes` + `Promise.race` with `uploadBytesResumable`. On a 30-second timeout the `UploadTask.cancel()` method is now called before rejecting, which actually stops the in-flight request. The existing catch-block cleanup (`deleteObject`) then runs correctly. Test mock updated from `uploadBytes` to `uploadBytesResumable` using `.mockReturnValue` to keep the type compatible with `...args` spread.

**`type` included in `applicationData`** (`src/components/apply/useApplyForm.ts`) — `type: form.type.trim()` is now part of the `applicationData` object so the fire-and-forget notify fetch receives it. The conditional spread in `addDoc` was removed since the field is already present in the spread.

**MCP `inputSchema` gets optional `type`** (`src/components/ApplyPage.tsx`) — `type` added to `inputSchema.properties` (not `required`) so AI-driven and web-form submissions serialize the same data shape.

**NotifyModal keyboard focus ring** (`src/components/NotifyModal.astro`) — Removed unconditional `outline: none` on `.modal-dialog`. Added `.modal-dialog:focus-visible` with `outline: 3px solid var(--brand-red)` so keyboard users see a focus indicator when the modal opens.

**CSS token for castingIntro** (`src/components/ApplyPage.module.css`) — `rgba(220, 38, 38, 0.04)` replaced with `rgba(var(--brand-red-rgb), 0.04)` to stay in sync with the brand token.

**Boundary-value geo tests** (`src/lib/leadAttribution.test.ts`) — New test case verifies -90/90 lat and -180/180 lng are accepted and preserved, guarding against future range-clamping regressions.

**Stable URL-param tests** (`src/components/apply/useApplyForm.test.ts`) — Replaced `Object.defineProperty(window, "location", ...)` with `history.replaceState` in three URL-seeding tests to prevent brittle property-descriptor conflicts between runs.

### Files affected

- `src/components/apply/useApplyForm.ts`
- `src/components/apply/useApplyForm.test.ts`
- `src/components/ApplyPage.tsx`
- `src/components/ApplyPage.module.css`
- `src/components/NotifyModal.astro`
- `src/lib/leadAttribution.test.ts`

---

## feat(apply): casting intro, consent gate, instagram label, type field (2026-04-13)

### What changed

**Casting intro block** — A styled blurb now appears at the top of the apply form (before the type selector) with the show description and three eligibility bullets. Copy lives in `APPLY_PAGE` in `src/data/copy.ts`.

**Consent gate on submit button** — Submit is disabled until the applicant selects Yes on the marketing consent radio AND checks the Terms box. Selecting No shows an immediate inline warning ("Selecting No means you will not be considered. You must be okay going viral to apply.") with `role="alert"`. The validate() function also defensively rejects `marketingConsent === "no"` to block server-side bypasses.

**Instagram label** — Updated from "Instagram Handle" to "Instagram handle @ (we wanna stalk you 👀)" to match the show's tone.

**"What's your type" optional field** — New text field after gender/orientation. No validation, saves to Firestore only if non-empty. Helps the show match contestants.

**Tests updated** — 15 tests updated: string-match fixes for the new validation message (period added), submit-click tests now unlock the gate first, and 4 tests rewritten to verify the new disabled-button UX instead of testing validation-error display for consent/terms.

### Files affected

`src/data/copy.ts`, `src/components/ApplyPage.tsx`, `src/components/apply/useApplyForm.ts`, `src/components/ApplyPage.module.css`, `src/components/ApplyPage.test.tsx`, `src/components/apply/useApplyForm.test.ts`

### Decisions

- Button disabled state chosen over showing validation errors on click, because a disabled button communicates the prerequisite clearly before any attempt — no wasted click, no confusion.
- `type` field written to Firestore only if non-empty to keep documents clean for applicants who skip it.

---

## fix(leads): parse geoLatitude/geoLongitude as numbers before Firestore writes (2026-04-13)

### What changed

Firestore rules were updated (in a prior commit) to require `geoLatitude` and `geoLongitude` as `float` type. The server-side `/api/capture-lead` was updated alongside and was already safe. But three client-side Firestore SDK write paths were still sending strings, causing permission denied errors that swallowed silently in try/catch.

**Root cause**: `buildLeadAttribution()` read lat/lng from sessionStorage (always a string) and returned them as `string`. The Firestore JS SDK sends JavaScript strings as Firestore `string` type, which fails the `is float` rule check.

**Fix**: `LeadAttribution` interface now types `geoLatitude`/`geoLongitude` as `number`. `buildLeadAttribution()` now parses them from sessionStorage and validates range (`-90 to 90`, `-180 to 180`), omitting the field if out of range or NaN. All consumers that spread attribution into Firestore payloads now receive numbers that the SDK sends as the correct Firestore float type.

### Files affected

- `src/lib/leadAttribution.ts` — interface type change + parse logic
- `src/components/NotifyModal.astro` — payload type widened at 2 addDoc call sites
- `src/components/home/HomeShows.astro` — payload type widened at addDoc call site
- `src/components/LeadCaptureModal.astro` — payload type widened for fetch body
- `src/lib/leadAttribution.test.ts` — updated assertions + added invalid/out-of-range tests

### Affected write paths

- NotifyModal (email step): `/tickets`, `/` (HomeShows) — was broken
- NotifyModal (phone create fallback): same pages — was broken
- HomeShows city request form — was broken
- LeadCaptureModal: was already safe (API converts server-side), type fix only

## fix(modals): make Modal.tsx a transparent centering overlay, fix all React modal positioning (2026-04-13)

### What changed

`Modal.tsx` was relying on browser UA stylesheet centering for `<dialog>`, which broke when combined with custom `display` or `overflow` styles on the dialog element. Both `TermsModal` (apply page) and `ApplicantModal` (admin) were opening in the top-left corner or rendering incorrectly.

**Root cause:** `Modal.tsx` applied the caller's `className` directly to the `<dialog>` element, creating CSS cascade conflicts between `Modal.module.css` defaults and each modal's own styles. The Astro counterpart (`Modal.astro`) already used the correct pattern.

**Fix:** Aligned `Modal.tsx` with `Modal.astro`'s established pattern:

- `<dialog>` is now a transparent full-screen centering overlay (`display: flex; align-items: center; justify-content: center`) owned by `Modal.module.css`
- `className` is applied to an inner `<div>` — each modal uses it to style the visible white box
- `TermsModal.tsx` simplified (removed manual inner wrapper, now provided by Modal)
- `TermsModal.module.css` cleaned up (`.dialog` is now the white box only, no overlay styles)
- Body text increased 13px → 15px, title 17px → 20px for readability

**Files:** `src/components/ui/Modal.tsx`, `src/components/ui/Modal.module.css`, `src/components/apply/TermsModal.tsx`, `src/components/apply/TermsModal.module.css`

## fix(apply): remove extra spacing around terms checkbox button (2026-04-13)

### What changed

The "I agree to the Terms & Conditions \*" label had visible extra whitespace around the button text. `.termsLink` had `padding: 0 8px` which added 8px of space on each side of the button, and `.requiredMark` had `margin-left: 3px`. Together these made the inline sentence look broken.

**Fix:** Set `padding: 0` on `.termsLink` (the `min-height: var(--touch-target)` already satisfies vertical touch target). Removed `margin-left: 3px` from `.requiredMark` — the text flows naturally with the surrounding sentence now.

**Files affected:** `src/components/ApplyPage.module.css`

---

## fix(tickets): prevent anchor navigation when EB widget modal is active (2026-04-13)

### What changed

`EBWidgets.createWidget()` attaches its own click handler to the trigger element but never calls `preventDefault`. When trigger elements were `<button>` this was harmless. After PR #14 converted them to `<a target="_blank">` for native fallback, both the widget modal AND a new tab opened on every click.

**Fix:** After each successful `createWidget()` call, immediately attach a `click` listener that calls `e.preventDefault()`. This suppresses anchor navigation only when the widget is confirmed active. If `createWidget` throws or the EB script fails to load, no listener is added — the anchor's native `href` + `target="_blank"` handle navigation as intended.

Also removed the now-redundant `applyFallbacks()` function and `script.onerror = applyFallbacks` from `EventbriteWidgetInit.astro`. The `onerror` path no longer needs an explicit handler because the unchanged anchor default behavior is identical.

**Files affected:** `src/components/EventbriteWidgetInit.astro`, `src/pages/tickets.astro`

---

## CodeRabbit PR #14 full review pass (2026-04-13)

### What changed

Addressed all 30 CodeRabbit review comments on the `design-updates` branch (PR #14). 29 resolved in this pass; 1 was already resolved before this session.

**Phase 1 — Security and server validation**

- `src/pages/api/capture-lead.ts`: Sanitize geo fields before writing to Firestore. Cap string fields to 255 chars; validate lat/lng with a coordinate regex to prevent Firestore rule rejection from malformed input.
- `src/pages/api/notify-application.ts`: Add server-side email validation (`email` was checked on the client but not the server endpoint). Add `|| !body.email || validateEmail(body.email)` to the validation guard.
- `test/notify-application.test.ts`: Add `email` to the valid body fixture; add two new tests for missing and malformed email.

**Phase 2 — Real bugs**

- `src/pages/index.astro`: Remove `{ once: true }` from exit-intent mouseleave listener. The once flag permanently removed the listener even when the popup did not show (timing or cooldown guard returned early).
- `src/components/ApplyPage.tsx`: Add `email` field (type string, format email) to the MCP `registerTool` schema. The form required email but the tool schema omitted it entirely.
- `src/pages/journal/situationship-masterclass.astro`: Guard the arrow-key navigation handler against modifier keys (Alt/Ctrl/Meta) and interactive elements (buttons, anchors, contenteditable). Previously stole arrow keys from focused links and blocked Alt+Left/Right browser history.

**Phase 3 — soldOut boolean field**

- `src/data/events.ts`: Add `soldOut?: boolean` to `EventEntry` interface. Mark 4 sold-out events with `soldOut: true`.
- `src/pages/tickets.astro`, `src/components/home/HomeHero.astro`: Replace all `tagline?.toLowerCase().includes("sold out")` control flow with `event.soldOut ?? false`. Tagline stays for display only.

**Phase 4 — Widget resilience**

- `src/pages/tickets.astro`, `src/components/home/HomeHero.astro`: Convert Eventbrite widget trigger `<button>` elements to `<a href={url} target="_blank">` so the browser provides native navigation if the widget script fails or init throws.
- `src/components/EventbriteWidgetInit.astro`: Update CSS selector from `button[id^="..."]` to `[id^="..."]` to match anchor triggers. Get fallback URL from `getAttribute("href")` instead of `data-eb-url`.
- Both files: Read widget theme colors (`brandColor`, `fontColor`, `background`) from CSS custom properties via `getComputedStyle` at runtime instead of hardcoded hex literals.
- Both files: Wrap `EBWidgets.createWidget()` in `try/catch`. Remove `applyFallbacks` and `console.warn/error` calls.
- `src/pages/tickets.astro`: Change stagger delay from `style={\`animation-delay: ...\`}`to`style={\`--stagger-delay: ...\`}`with`animation-delay: var(--stagger-delay, 0.1s)` in CSS.
- `src/pages/tickets.astro`: Add `aria-hidden="true"` to both decorative arrow SVGs.

**Phase 5 — Design tokens**

- `src/index.css`: Add `--white: #ffffff`, `--white-rgb: 255, 255, 255`, `--gray-light: #999`, `--gray-mid: #888`, `--black-rgb: 0, 0, 0` to `:root`.
- `src/pages/journal/situationship-masterclass.astro`: Replace all hardcoded color literals (`#888`, `#999`, `#555`, `white`, `rgba(220,38,38,...)`, `rgba(0,0,0,...)`, `rgba(255,255,255,...)`) with CSS custom property references.

**Phase 6 — Accessibility**

- `src/components/LegalModal.astro`: Add `.legal-dialog:focus-visible` outline to replace the invisible `outline: none` on programmatic focus.
- `src/pages/links.astro`: Same pattern for `.modal-dialog:focus-visible`.
- `src/pages/journal/situationship-masterclass.astro`: Raise font sizes to 16px minimum on `.mc-back`, `.mc-mid-cta-text`, `.mc-cta-btn`, `.mc-footer-back`, `.mc-footer-apply`. Add `min-height: 48px` and flex alignment to back link and footer links for touch target compliance.

**Phase 7 — Content to data files and date-gating fix**

- `src/data/copy.ts`: Add `PAGES.home.description`, `PAGES.tickets.intro`, `PAGES.links.subtitle`, `APPLY_PAGE.subtitle`.
- `src/data/masterclasses.ts`: Add `promoText` field to `MasterclassPost` interface; set it on the situationship masterclass entry.
- Update `src/pages/index.astro`, `src/pages/tickets.astro`, `src/pages/links.astro`, `src/components/ApplyPage.tsx`, `src/pages/journal/situationship-masterclass.astro` to reference data constants instead of hardcoded strings.
- `src/pages/journal/index.astro`: Replace UTC `toISOString().slice(0,10)` masterclass date filter with the same local-date approach used by `journalPostsPublished` to prevent timezone-boundary mismatches.

**Phase 8 — GitHub dismissals**

- 6 threads dismissed with explanatory replies: hero copy (once-only strings), tickets TITLE/DESC (codebase-wide pattern), JSON-LD descriptions (SEO metadata, not content copy), photo upload dimensions (client-side render, unknown intrinsic size), CSS composes pattern (already used at line 354).
- All 29 unresolved threads resolved via GitHub GraphQL API.

### Files affected

`src/data/events.ts`, `src/data/copy.ts`, `src/data/masterclasses.ts`, `src/index.css`, `src/pages/tickets.astro`, `src/pages/index.astro`, `src/pages/links.astro`, `src/pages/journal/index.astro`, `src/pages/journal/situationship-masterclass.astro`, `src/components/EventbriteWidgetInit.astro`, `src/components/home/HomeHero.astro`, `src/components/LegalModal.astro`, `src/components/ApplyPage.tsx`, `src/pages/api/capture-lead.ts`, `src/pages/api/notify-application.ts`, `test/notify-application.test.ts`

### Decisions

- Widget trigger buttons converted to anchors rather than adding JS fallback listeners. Anchors provide browser-native fallback (including `target="_blank"` behavior) when JS fails, and BaseLayout's existing `a[href*="eventbrite.com"]` mutation automatically handles mobile UTM attribution — resolving Comments 22, 25, and 13 in one move.
- `soldOut` boolean added to `EventEntry` rather than parsing tagline strings. Tagline stays as display-only copy.
- TITLE/DESC page-level constants left as inline pattern (consistent with all other pages). Only marketing/content copy strings were moved to data files.
- JSON-LD descriptions left inline as established pattern across all pages (they are schema.org-specific metadata, not user-facing content strings).

## fix(modals): remove X button focus ring on open across all modals (2026-04-13)

### What changed

When any modal opened, the X (close) button immediately showed the focus ring. Persistent across NotifyModal, LegalModal, and the inline dialogs on the /links page.

**Root cause:** Two separate bugs with the same symptom.

1. `NotifyModal.astro` and `LegalModal.astro` were explicitly calling `.focus()` on the close button immediately after `showModal()`. Calling `element.focus()` in JS is treated as a keyboard-initiated focus heuristic by browsers, triggering `:focus-visible` and showing the global `outline: 2px solid var(--brand-red)` rule.

2. `links.astro` inline dialogs had no `tabindex="-1"` and no explicit `dialog.focus()` call, so `showModal()` auto-focused the first focusable descendant (the close button). Non-deterministic `:focus-visible` depending on prior keyboard activity.

**Fix:** All modal open handlers now call `dialog.focus()` (where the dialog has `tabindex="-1"`) instead of focusing the close button. Focusing a `tabindex="-1"` element is consistently treated as non-keyboard by all browsers, so `:focus-visible` never triggers. Added `outline: none` to dialog elements as a belt-and-suspenders guard. Keyboard users who Tab to the close button still get the ring (correct a11y).

### Files affected

- `src/components/NotifyModal.astro`
- `src/components/LegalModal.astro`
- `src/pages/links.astro`

### Decisions

Avoided suppressing `:focus-visible` on the close button via CSS (e.g. `button:focus { outline: none }`) because that would also kill keyboard focus rings for users navigating by Tab — a serious a11y regression. The correct fix is to not focus the close button in the first place.

## refactor(links): reorder link sequence for conversion optimization (2026-04-13)

### What changed

Reordered the 7 links on the `/links` page to prioritize revenue and reduce choice paralysis. Also removed the "Short form content @ Instagram" button — it sent visitors back to the platform they just came from, adding zero conversion value. The social icons row at the bottom already covers all social platforms.

**New sequence:**

1. Upcoming Shows & Tickets (red primary)
2. Get on the List
3. Apply to Be on the Show
4. Full episodes @ YouTube
5. As Seen In
6. Booking & Press Inquiries

**Previous sequence:** Get on the List (primary), Apply, Instagram, YouTube, Tickets, Press, Booking

**Why:** Ticket sales are the most direct revenue action, yet they were buried at position #5. The email capture (always important) is now the immediate fallback at #2 for visitors who cannot attend current shows. "As Seen In" was moved up from #6 to #5 so social proof lands while visitors are still deciding. Updated PostHog `data-ph-cta` on the primary button from `"get-on-list"` to `"tickets"`.

### Files affected

- `src/pages/links.astro`

### Decisions

Kept the email capture ("Get on the List") at #2 rather than removing it or pushing it lower — it serves a different intent than tickets (nurture vs. immediate purchase) and should stay in the top half. 7 links reduced to 6 by removing the Instagram standalone button; fewer choices = less paralysis.

## feat(links): add Eventbrite embedded checkout to /links page, modal-in-modal safe (2026-04-13)

### What changed

The `/links` page (Instagram bio entry point) was the only surface on the site still opening Eventbrite in a new tab. All other ticket CTAs (home hero, home shows section, tickets page, city pages) already use the embedded checkout modal. This change brings `/links` into parity.

**Modal-in-modal problem:** The event list on `/links` lives inside a native `<dialog>` element. Naively embedding the EB widget would create two failure modes: (1) the browser's top-layer mechanism for `showModal()` would visually block or z-index-conflict with Eventbrite's injected overlay, and (2) the outside-click handlers for both modals would fire simultaneously on a backdrop click, creating a stuck state. The fix is to close the `<dialog>` synchronously before the EB widget processes the click.

**Implementation:**

- `src/pages/links.astro`: Added `EventbriteWidgetInit` import and render (placed outside the dialog). Updated event list to use the same 3-way conditional as every other page: `eventbriteId && !isSoldOut` renders a modal trigger button; events without an ID or sold-out events still render as `<a href>` fallback links. Added `button.event-link` CSS resets to match the existing anchor style. Added a capture-phase click listener on `#events-modal` that closes the dialog when an EB trigger button is clicked — `capture: true` ensures it fires before the EB widget's own bubble-phase listener, so the top layer is clear when checkout opens.

### Files affected

- `src/pages/links.astro`

### Decisions

Closed the native dialog before opening EB checkout rather than attempting to manage z-index or stacking context. This is the only approach that avoids both the top-layer conflict and the handler collision — two modals competing for the same top layer is a browser-level constraint, not something solvable with CSS.

## fix(apply): email validation, photo preview, upload timeout (2026-04-13)

### What changed

Three bugs fixed on the `/apply` form page:

**1. Shared email validation utility**
Created `src/utils/validateEmail.ts` as the single source of truth for email validation across the app. The apply form previously used a weak `includes("@")` check with a generic "Required" message. The `capture-lead` API had its own inline `EMAIL_RE` regex. Both now import from the shared utility, which returns distinct messages: "Email is required" (empty) vs "Please enter a valid email address" (malformed).

**2. Photo preview shows full photo**
Changed `object-fit: cover` to `object-fit: contain` in `.photoPreview` so the entire photo is visible instead of cropped. Added `.photoDropzoneWithPreview` CSS class that removes padding and switches from dashed to solid border when a photo is loaded. Removed incorrect `width={200} height={200}` attributes from the preview `<img>` element (container height is fixed at 280px via CSS).

**3. Upload timeout prevents stuck submit button**
Wrapped `uploadBytes` in a `Promise.race` with a 30-second timeout. Firebase Storage SDK retries `ERR_FILE_NOT_FOUND` with exponential backoff, which previously kept the submit button in a loading state indefinitely. The timeout ensures the error surfaces within 30s and the button resets.

**Root cause note:** The Firebase Storage `ERR_FILE_NOT_FOUND` error is a configuration issue. Firebase Storage must be enabled in the Firebase Console and `PUBLIC_FIREBASE_STORAGE_BUCKET` in `.env.local` must match the actual bucket. Storage rules must be deployed via the Firebase CLI.

**Files changed:**

- `src/utils/validateEmail.ts` — new shared utility
- `src/components/apply/useApplyForm.ts` — use `validateEmail`, add upload timeout
- `src/pages/api/capture-lead.ts` — import from shared utility, remove local `EMAIL_RE`
- `src/components/ApplyPage.module.css` — fix `.photoPreview`, add `.photoDropzoneWithPreview`
- `src/components/apply/PhotoUploadField.tsx` — conditional dropzone class, fix img attributes

## feat(tickets): replace all external Eventbrite links with embedded checkout modal (2026-04-13)

### What changed

Every ticket CTA on the site now opens the Eventbrite checkout modal in-page instead of a new tab. Checkout friction eliminated at the most critical conversion point.

**Architecture:**

- New shared `src/components/EventbriteWidgetInit.astro`: zero-visual component that loads the Eventbrite widget script once per page, finds all `button[id^="eventbrite-widget-modal-trigger-"]` elements by scanning the DOM, and initializes the checkout modal for each. Handles script load failure by attaching click handlers that open the external URL as a fallback.
- Added `MutationObserver` pattern to close the EB modal when user clicks the overlay backdrop (dispatches `Escape` keydown to EB's overlay container div).

**Files changed:**

- `src/components/EventbriteWidgetInit.astro` — new shared component
- `src/components/home/HomeHero.astro` — pill renders as `<button>` with EB trigger ID when event has `eventbriteId` and is not sold out; otherwise keeps existing `<a>` tag. Added `appearance/border/cursor` button resets to `.next-show-pill`.
- `src/components/home/HomeShows.astro` — show cards: three-way conditional (widget button / live link / notify button). `.show-card` already had full button resets so no style changes needed.
- `src/pages/cities/[slug].astro` — city CTAs conditional button vs anchor; added `appearance/cursor` reset to `.city-cta`; added `<EventbriteWidgetInit />`.
- `src/pages/index.astro` — added `<EventbriteWidgetInit />` after main content (handles both HomeHero pill and HomeShows cards in one init pass).

**Skipped:** `links.astro` — events list is inside a native `<dialog>` opened with `showModal()`, which enters the browser top layer. The EB widget's fixed-position iframe would render below the dialog backdrop, making it invisible. External links preserved there.

**Fallback behavior:** Events without `eventbriteId` or with "sold out" tagline continue to open Eventbrite externally via `<a>` tags.

### Decisions / trade-offs

The shared component pattern avoids duplicating the 100-line init script across three pages. Widget configs are read entirely from DOM `data-*` attributes on the trigger buttons, so no server-side `define:vars` is needed. The outside-click close via `MutationObserver` + `Escape` dispatch is the only programmatic way to close the EB modal since the widget API has no `close()` method; the selector `div[id^="eventbrite-widget-container-"]` must be verified against the actual DOM the EB widget injects in devtools.

## seo(desi): fix 6 missed South Asian dating show instances in audit (2026-04-13)

### What changed

Comprehensive audit after the main rollout found 6 files that still had "South Asian dating show" describing the show itself. All fixed.

**Files updated:**

- `src/pages/faq.astro:16`: FAQ first answer body text
- `src/pages/tickets.astro:50`: EventSeries JSON-LD description
- `src/pages/llms-full.txt.ts:184`: AI-readable site content (hosts section)
- `src/components/ApplyPage.tsx:37`: MCP tool description
- `src/pages/hosts.astro:94`: Hosts page narrative about the show's growth
- `src/pages/sponsorship.astro:99,246`: Two MCP tool descriptions (hero + footer email links)

**Intentionally excluded:**

- `src/components/ContestantPrepPage.tsx:68`: Kept as "South Asian dating show" per explicit user instruction

### Reasoning

These instances slipped through the original rollout because they were in JSON-LD metadata, AI-indexing files, and MCP tool descriptions rather than visible component copy. The audit used grep across all `.ts`, `.tsx`, and `.astro` files to find remaining violations.

---

## seo(desi): revert "drop NYC's from taglines" — geographic specificity increases conversion (2026-04-13)

### What changed

Reverted commit `78c13c1` which had removed "NYC's" from eyebrows and taglines. CRO research confirmed geographic specificity gives 10-35% conversion lift: "NYC's #1 Live Desi Dating Show" is the correct final form.

**What reverted:** `src/data/copy.ts`, `src/components/home/HomeHero.astro`, `src/pages/index.astro`

### Reasoning

"NYC's" is a trust signal. Local audiences recognize their city name in the headline. "#1" is legitimate (no live in-person desi dating show competition in the US). "Live" differentiates from online content. Reverting was the right call.

---

## seo(desi): roll out desi dating show keyword across site (2026-04-13)

### What changed

Strategic keyword rollout targeting "desi dating show NYC" — a keyword with zero live in-person competition. Changed "South Asian dating show" to "desi dating show" in 11 files wherever copy describes THE SHOW ITSELF. Kept "South Asian" everywhere it describes the audience, community, or culture, and on dedicated south-asian keyword pages.

**Files updated:**

- `src/utils/eventSchema.ts`: EVENT_DESCRIPTION (every event's JSON-LD — highest-volume signal)
- `src/lib/constants.ts`: VIDEO_METADATA title + description (VideoObject JSON-LD)
- `src/data/copy.ts`: shortDescription, footerLine, ogImageAlt, HOME_FAQS[0].short, MARQUEE_ITEMS[0]
- `src/pages/tickets.astro`: visible intro paragraph
- `src/components/home/HomeFooter.astro`: hardcoded footer tagline
- `src/components/AuthorBio.astro`: author bio on all journal articles
- `src/components/ApplyPage.tsx`: apply form subtitle
- `src/pages/apply.astro`: skeleton subtitle (server-rendered fallback)
- `src/pages/links.astro`: H1
- `src/components/ApplyPage.test.tsx` + `src/utils/eventSchema.test.ts`: updated assertions to match new copy

**What was intentionally NOT changed:**

- Hero sub-copy ("New York City's #1 live South Asian comedy dating show") — paired with "desi" eyebrow above it, provides both signals
- FAQ "Is the show only for South Asian people?" — factually accurate
- Journal/tips/cities pages — dedicated south-asian keyword pages
- `SITE.tagline` — brand tagline in llms.txt, kept as-is
- Sponsorship/corporate demographic copy — "70%+ South Asian professionals" is factual

### Reasoning

Title tag already targeting "Desi Dating Show NYC" (from prior session). This rollout propagates the keyword consistently across on-page copy, JSON-LD schemas, and UI strings while maintaining the "south asian" signal where it serves SEO on dedicated pages or is factually accurate.

## fix(seo): remove nonexistent sitemap.xml and invalid llms.txt from robots.txt Sitemap directives (2026-04-13)

### What changed

Removed two incorrect `Sitemap:` entries from `public/robots.txt`:

- `sitemap.xml` — this file does not exist. `@astrojs/sitemap` generates `sitemap-index.xml` + `sitemap-0.xml`, never a bare `sitemap.xml`. Advertising it was causing the Google Search Console 404 error.
- `llms.txt` — per the official llmstxt.org spec, llms.txt is discovered by convention (AI crawlers look for `/llms.txt` at the domain root, no advertisement needed). Listing it under `Sitemap:` would cause Google to attempt parsing it as a plain-text sitemap; since it's markdown, Google would either fail or produce errors. The file itself is unchanged and still accessible.

`robots.txt` now has a single correct Sitemap directive: `sitemap-index.xml`.

### Files affected

- `public/robots.txt`

### Reasoning

Both entries were incorrect per their respective specs. The `sitemap.xml` 404 was the direct cause of the Google Search Console error. The `llms.txt` entry was removed because the llms.txt spec defines no robots.txt mechanism — convention-based discovery is sufficient and correct.

---

## fix(favicon): replace placeholder icons with actual logo wordmark (2026-04-13)

### What changed

Replaced all three favicon assets with the real logo, matching the header exactly (red wordmark on transparent background):

- `public/favicon.svg` — rewritten with all logo path data from `logo.svg`, fill set to `#DC2626` (brand red), transparent background. Same technique as the CSS mask in PageNav.
- `public/apple-touch-icon.png` — regenerated as 180x180 PNG using sharp from the new favicon.svg (previously a broken 563-byte stub).
- `public/favicon.ico` — regenerated as a real 32x32 ICO using ImageMagick (previously a broken 563-byte pink pixel stub).
- `public/asset-3.svg` — moved to `public/images/asset-3.svg` (source reference file, not served at root).

### Files affected

`public/favicon.svg`, `public/apple-touch-icon.png`, `public/favicon.ico`, `public/images/asset-3.svg`

### Why

The old favicon.svg was an invented "G" on a red square — not the logo. The ICO and PNG were broken stubs from a previous generator run. Google search results show the favicon next to the site URL; having the real wordmark there is part of brand recognition.

---

## feat(tracking): per-page, per-section, per-device Eventbrite UTM tracking (2026-04-13)

### What changed

Replaced the flat `?aff=garamsite` parameter (and stale Eventbrite-generated UTMs) on all ticket links with structured UTM tracking that identifies exactly which page and section drove each ticket sale.

New parameter scheme: `?aff=garamsite&utm_source=garamsite&utm_medium=web&utm_campaign={page}&utm_content={section}`

**Link inventory after change:**

| Page             | Section       | `utm_campaign` | `utm_content`               |
| ---------------- | ------------- | -------------- | --------------------------- |
| `/`              | Hero pill     | `home`         | `hero`                      |
| `/`              | Shows section | `home`         | `shows`                     |
| `/tickets`       | Event cards   | `tickets`      | `listing`                   |
| `/cities/[slug]` | City CTA      | `cities`       | `{slug}` (e.g. `manhattan`) |
| `/links`         | Events modal  | `links`        | `modal`                     |

Mobile visitors automatically get `utm_medium=mobile` via a client-side script in BaseLayout that detects viewport width on page load.

### Why

All Eventbrite links previously looked identical in Eventbrite's Traffic and Sales report. This made it impossible to know whether ticket sales were coming from the home page, the tickets page, city landing pages, or the links page. With per-section UTMs, each traffic source is now distinguishable in Eventbrite's reports and PostHog.

### Architecture decision

Event URLs in `data/events.ts` now store clean base URLs with no tracking parameters. Tracking is applied at render time via `buildTicketUrl()` in each component. This is the correct pattern: the data layer stays canonical, attribution belongs to the presentation layer. The schema.org JSON-LD (which also uses `e.url`) automatically benefits from the clean URL.

### Files affected

- `src/utils/eventUrl.ts` (new): `buildTicketUrl(baseUrl, campaign, content)` helper
- `src/data/events.ts`: stripped all tracking params from 6 event URLs
- `src/components/home/HomeHero.astro`: `buildTicketUrl(event.url, "home", "hero")`
- `src/components/home/HomeShows.astro`: `buildTicketUrl(event.url, "home", "shows")`
- `src/pages/tickets.astro`: `buildTicketUrl(event.url, "tickets", "listing")` on href, data-eb-url, and fallbackUrl
- `src/pages/cities/[slug].astro`: `buildTicketUrl(event.url, "cities", city.slug)`
- `src/pages/links.astro`: `buildTicketUrl(event.url, "links", "modal")`
- `src/layouts/BaseLayout.astro`: mobile `utm_medium` upgrade script

## fix(csp): allow Eventbrite script-src to unblock checkout widget (2026-04-13)

### What changed

Added `https://www.eventbrite.com` to the `script-src` directive in `vercel.json`. The tickets page dynamically injects `eb_widgets.js` from Eventbrite to power the embedded checkout modal. `frame-src` already listed Eventbrite (for the checkout iframe), but `script-src` was missing the domain, causing the browser to block the script with a CSP violation.

Files affected: `vercel.json`

### Why

The Eventbrite checkout modal was silently broken for all users on the live site. The widget script load was blocked before it could attach to any "Get Tickets" button. Fallback behavior (direct Eventbrite link on error) would have kicked in, but the modal experience was completely unavailable.

### Trade-offs

Minimal trust expansion: `https://www.eventbrite.com` is a first-party dependency we already trust for iframes; adding it to `script-src` is consistent with that trust level.

---

## seo: optimize for desi dating show keyword (2026-04-13)

### What changed

Added "desi dating show" and "desi dating show New York" as primary SEO targets. Previously the site used "South Asian dating show" exclusively in all title tags, meta descriptions, and structured data, with zero "desi" signals in any high-weight SEO field.

Files affected: `src/pages/index.astro`, `src/pages/faq.astro`, `src/pages/tickets.astro`, `src/data/copy.ts`

### Changes

- Homepage `<title>`: "NYC's #1 Live South Asian Dating Show" changed to "NYC's #1 Live Desi Dating Show" (highest-weight signal for target keyword)
- Homepage meta description: now leads with "desi dating show" while keeping "South Asian singles" to preserve existing signals
- Organization JSON-LD `alternateName`: added "Desi Dating Show NYC", "Desi Dating Show New York", "NYC Desi Dating Show"
- Organization and EventSeries JSON-LD descriptions: swapped "South Asian" to "desi" as primary descriptor; "South Asian" remains in supporting context
- FAQ page `<title>`: "FAQ: Desi Dating Show NYC" (also removed a banned em dash separator)
- Tickets page meta description: includes "desi dating show New York" and "South Asian singles mixer"
- `SITE.tagline` and `SITE.description` in `copy.ts`: "desi" as primary descriptor (used in HomeExperience body copy and llms.txt)

### Decisions

"South Asian" is preserved in descriptions and all body copy so existing ranking signals are not removed. The title tag change is intentional: Google weights the `<title>` tag heavily, and leading with "desi" is the fastest path to ranking for the new keyword while the body copy continues to signal "south asian" contextually. "Desi dating show New York" appears naturally in the Tickets meta description because that page targets intent-to-attend searches where geography matters.

---

## fix(favicon): replace wordmark SVG with proper square icon (2026-04-12)

### What changed

Replaced `public/favicon.svg` with a proper 64x64 square icon (red `#DC2626` background, off-white "G" centered). The previous file was the full "GARAM MASALA DATING" wordmark (663x340 viewBox), which rendered as a blurry pink pixel at 16px favicon size in browser tabs and Google Search.

Also identified that `favicon.ico` and `apple-touch-icon.png` are broken 563-byte placeholder stubs that have never worked. These must be regenerated manually via realfavicongenerator.net using the new SVG and dropped into `public/`.

### Files affected

- `public/favicon.svg` (replaced wordmark with square icon)

### Trade-offs

Used a system serif font stack (`Georgia, 'Times New Roman', serif`) for the "G" rather than embedding Playfair Display, so the icon renders consistently in every browser and Google's crawler without a font dependency. The visual result is nearly identical since Georgia is also a classical serif.

---

## feat(tickets): add Eventbrite modal checkout widget and update CTA to "Grab My Spot" (2026-04-12)

### What changed

Added Eventbrite's modal checkout widget to the tickets page so users can complete ticket purchase without leaving the site. Non-soldout events with an `eventbriteId` now render as buttons that trigger an Eventbrite checkout modal overlay instead of opening Eventbrite in a new tab.

Changed "Get Tickets" to "Grab My Spot" across all conversion CTAs on the site. First-person language ("My"), action verb ("Grab"), and "Spot" over "Ticket" all reduce friction and match the show's energy. Nav links keep "Get Tickets" since they serve a navigational, not conversion, purpose.

Also fixed a dash-rule violation in the Apr 19 event tagline ("Low tickets, grab yours now" replaces the banned em dash form).

### Files affected

- `src/data/events.ts` — added `eventbriteId` and `promoCode` fields to `EventEntry` interface; populated both for Apr 26 Jersey City; `eventbriteId` for Apr 19 Manhattan; fixed em dash in Apr 19 tagline
- `src/pages/tickets.astro` — non-soldout events with widget ID render as `<button>` with Eventbrite trigger; async script loads `eb_widgets.js` and initializes modal per event; `onerror` fallback opens Eventbrite in new tab; noscript fallback links for SEO; PostHog `order_complete` event on purchase; "Grab My Spot" CTA
- `src/components/home/HomeShows.astro` — "Grab My Spot" CTA
- `src/components/home/HomeHero.astro` — "Grab My Spot" CTA
- `src/components/home/HomeExperience.astro` — "Grab My Spot" CTA
- `src/components/home/HomeFAQ.astro` — "Grab My Spot" CTA
- `src/pages/cities/[slug].astro` — "Grab My Spot" CTA

### Decisions

- Modal over inline embed: 70% mobile traffic makes inline iframes a UX trap (scroll-within-scroll). Modal works correctly on mobile as full-screen overlay.
- Widget scoped to tickets page only: homepage show cards link to the tickets page, which is the dedicated conversion destination.
- `eb_widgets.js` loaded async via dynamic script injection, not a blocking `<script src>` in the head, so it does not affect LCP.
- Sold-out events stay as `<a>` links to Eventbrite (widget is irrelevant for sold-out inventory).
- `promoCode` stored per-event in data so it auto-applies to Jersey City's existing discount.

## feat(masterclass): add Steps 9 and 10, split Steps 8-10 into sub-slides (2026-04-10)

### What changed

Added Steps 9 ("Become Their Ex (But Better)") and 10 ("When They Finally Ask 'What Are We?'... Hesitate.") to the masterclass. Steps 8, 9, and 10 each contain multiple natural sub-sections, so each was split into 2-3 consecutive full-height slides (continuation slides) rather than one very tall scroll block. Every beat now gets its own visual weight.

Continuation slides use the same `type: "step"` but omit `stepNumber` and `stepLabel`. The page template was updated to conditionally render the step label paragraph and to add an `mc-step--cont` class for proper top spacing. Background alternation is automatic across all step slides.

### Files affected

- `src/data/masterclasses.ts` — step 08 split into 3 slides, steps 09 and 10 added as 3 slides each (9 new slides total)
- `src/pages/journal/situationship-masterclass.astro` — step label made conditional, aria-label fallback added, `mc-step--cont` CSS class added

### Decisions

- Continuation slides identified by absence of `stepNumber`/`stepLabel` — no new type field needed
- Background alternates across all step slides including continuations, maintaining the site's contrast pattern
- Mid-CTA still fires after step 04 slide (keyed on `slide.stepNumber === "04"`, unchanged)

---

## feat(masterclass): add Step 8 to Situationship Masterclass (2026-04-10)

### What changed

Added Step Eight ("Give Them the Best Sex of Their Life, Then Leave") to the Situationship Conversion Playbook masterclass. The step covers the power move of going all in for your partner then leaving without reciprocating, with practical gender-split advice and a hot take badge. Used the cleaner second draft the user provided, discarding the duplicate first draft.

### Files affected

- `src/data/masterclasses.ts` — new step slide object inserted after step 07, before the science slide

### Decisions

- Step renders automatically via the existing `stepSlides.map()` in the page template; no template changes needed
- Background alternates correctly: step 08 is index 7 (odd) so it gets `bg-warm`, matching the alternating pattern
- No separator dashes in copy per site rule

---

## feat(apply): add email field and rename Place to Metropolitan Area (2026-04-10)

### What changed

Added a required email field to the apply form (positioned below Instagram). Changed the "Place" label to "Metropolitan Area" with placeholder "(Ex. Chicago)". Email is stored lowercase in Firestore, included in the admin notification email as a clickable mailto link, and validated client-side for presence and `@` character.

### Files affected

- `src/components/apply/useApplyForm.ts` — added `email` to `FormState`/`INITIAL`, email validation, email in `applicationData`
- `src/components/ApplyPage.tsx` — new email `<FieldGroup>`, updated Metropolitan Area label and placeholder
- `src/types/application.ts` — added `email?: string` to `Application` interface
- `src/pages/api/notify-application.ts` — added `email` to `ApplicationNotification`, rendered as mailto link in email HTML
- `src/components/ApplyPage.test.tsx` — updated city placeholder, added email field tests
- `src/components/apply/useApplyForm.test.ts` — added email to `fillRequired` helper, added email field tests

### Decisions

- Email stored as `form.email.trim().toLowerCase()` before writing to Firestore for consistency
- `type="email"` + `inputMode="email"` + `autoComplete="email"` for mobile keyboard and browser autofill
- Email rendered as a mailto anchor in the admin notification so the reviewer can reply in one click
- `email?: string` (optional) in the `Application` type so existing Firestore documents without email remain valid

## refactor(apply): replace city search API with plain text input (2026-04-10)

### What changed

The "Place" field on the apply page was stuck in a disabled loading skeleton while a Vercel serverless function cold-started to load the `country-state-city` npm package (~18,000 cities). Replaced the entire React Select dropdown plus `/api/city-search` API combo with a plain `<input type="text">`. Also deleted the now-unused `useCitySearch` and `useGeoData` hooks and all associated tests (1,200+ lines removed).

### Files affected

- `src/components/ApplyPage.tsx` — React Select removed, plain text input added
- `src/components/apply/useApplyForm.ts` — all geo/city-search state removed, `cityInput` + `handleCityInputChange` added
- `src/components/ApplyPage.test.tsx` — updated tests, removed React Select mock
- `src/components/apply/useApplyForm.test.ts` — removed all geo-related tests
- Deleted: `src/hooks/useCitySearch.ts`, `src/hooks/useGeoData.ts`, and their test files

### Decisions

- The `/api/city-search` route and `citySearchShared.ts` are kept untouched since `HomeShows.astro` still uses them for the "request a city" modal
- `autoComplete="address-level2"` on the new input lets the browser suggest the user's saved city from autofill
- Validation now checks `form.city.trim()` (set by the input) rather than requiring a structured `country` field
- URL seeding (`/apply?city=Manhattan&state=NY`) sets the input text directly as `"Manhattan, NY"`

## feat(content): add Situationship Masterclass as new content type (2026-04-10)

### What changed

Published "The Situationship Conversion Playbook" as the first `MasterclassPost`, a new content type for long-form interactive pieces distinct from regular journal posts.

**New content type: `MasterclassPost`**

- `src/data/masterclasses.ts` defines `MasterclassSlide` and `MasterclassPost` interfaces. Slides have a richer `type` field (`title | disclaimer | step | science | twist | bonus | cta`) plus `stepNumber`, `stepLabel`, `hotTake` — not reducible to the flat `PostBlock[]` used by `JournalPost`.
- The data file holds all 13 slides and 5 SEO-targeted FAQs (targeting: "convert situationship", "intermittent reinforcement dating", "stop being someone's situationship", etc.).

**New page: `/journal/situationship-masterclass`**

- Static Astro page (`src/pages/journal/situationship-masterclass.astro`) takes route priority over the dynamic `[slug].astro`. All content is rendered as HTML for full indexability.
- **Full-viewport scroll sections**: each of the 13 slides is a `min-height: 100svh` section. Big Playfair ghost step numbers (opacity 0.06), hot-take badges, alternating `--off-white` and `--cream-warm` backgrounds.
- **Scroll animations**: Intersection Observer (threshold 0.05) triggers staggered reveals per section. Label animates first (0ms), title (100ms), body (200ms), hot-take badge (320ms). Respects `prefers-reduced-motion`.
- **Progress bar**: 3px red fixed bar at top of page, updated on scroll.
- **Mid-scroll CTA** after Step 04 (brand-red band linking to tickets and apply).
- **Closing CTA section**: full-viewport, `--brand-red` background, white text, pill button linking to `/tickets`.
- **FAQs section**: 5 questions rendered as visible `<dl>` for AEO, plus `FAQPage` JSON-LD schema.
- **JSON-LD**: Article + BreadcrumbList + FAQPage schemas.
- **OG meta**: `article:published_time`, `article:modified_time`, `article:author`, `ogType="article"`.

**Journal index updated**

- `src/pages/journal/index.astro` now imports `masterclassPosts` and merges them with `journalPostsPublished` into a single `allPosts` array sorted newest-first.
- Masterclass cards show a red "Masterclass" badge above the date.

### Files affected

- `src/data/masterclasses.ts` (new)
- `src/pages/journal/situationship-masterclass.astro` (new)
- `src/pages/journal/index.astro` (updated)

### Design decisions

- Separate content type rather than fitting into `PostBlock[]` — the rich slide data (step numbers, hot-take badges, slide types) requires a richer schema.
- Static `.astro` page rather than extending `[slug].astro` — masterclasses need a fundamentally different template. Astro static routes take priority over dynamic routes, so no routing conflict.
- All text rendered in DOM (not behind JS) for full SEO indexability even though the experience is visual-first.

---

## polish: fix touch target and cursor on HomeSignup skip button (2026-04-10)

### What changed

Same class of defect caught in the previous polish pass, now in `HomeSignup.astro`:

1. **`.spicelist-skip` insufficient touch target**: The "Maybe later" skip button had `padding: 4px` with no `min-height`. Fixed to `padding: 12px 16px` + `min-height: var(--touch-target)` — matching the pattern in NotifyModal's `.modal-skip`.

2. **`.spicelist-skip` missing `cursor: pointer`**: Button had no cursor declaration, defaulting to `cursor: default` in browsers.

3. **`.spicelist-form button` missing `cursor: pointer`**: The email and phone submit buttons also lacked an explicit cursor. All other form submit buttons across the codebase (`modal-submit`, `popup-submit`) have it explicitly set.

### Files affected

- `src/components/home/HomeSignup.astro`

---

## fix(leads): forward geo fields from buildLeadAttribution to Firestore (2026-04-10)

### What changed

`buildLeadAttribution()` collects 6 geo fields from `/api/geo` (`geoCity`, `geoRegion`, `geoCountry`, `geoLatitude`, `geoLongitude`, `geoTimezone`) and spreads them into every lead payload. However `capture-lead.ts` did not declare them in its `LeadPayload` interface and did not write them to Firestore, so the data was silently dropped on every lead submission.

Also deployed `firestore.rules` and `storage.rules` to Firebase production (had not been pushed previously).

**Fixes:**

1. Added 6 geo fields to `LeadPayload` interface in `capture-lead.ts`.
2. Added conditional field writes for each geo field.
3. Added the 6 geo keys to the `hasOnly()` allowlist in `validLead()` in `firestore.rules`.
4. Added per-field optional validators for each geo field (string, non-empty, capped sizes).
5. Deployed updated Firestore and Storage rules via the Firebase CLI.

### Files affected

- `src/pages/api/capture-lead.ts`
- `firestore.rules`

---

## polish: fix touch target and missing cursor on HomeShows modal close (2026-04-10)

### What changed

Two real defects in `HomeShows.astro` that a polish pass caught:

1. **`.modal-close` touch target too small**: The Request City modal close button had `padding: 4px` with no `min-width` or `min-height`. The 48x48px minimum touch target (set via `--touch-target`) was not met. Fixed to match the pattern used in NotifyModal: `padding: 12px`, `min-width: var(--touch-target)`, `min-height: var(--touch-target)`.

2. **`.request-city button` missing `cursor: pointer`**: HTML buttons default to `cursor: default` in most browsers. The "Don't see your city? Request it" button had no explicit cursor declaration. Added `cursor: pointer` to match every other interactive button on the page.

### Files affected

- `src/components/home/HomeShows.astro`

---

## arrange(stats): fix mobile layout overflow on narrow phones (2026-04-10)

### What changed

The stats section was using `flex: 0 1 33.33%` for all mobile widths, forcing 3 items per row even at 375px (where each column is only ~92px wide). The "One Night Stand Rate" label with `white-space: nowrap` was overflowing its column at every phone width below ~540px.

**New 3-tier responsive layout:**

- **<480px**: single column (`flex: 0 1 100%`) — 5 stats stacked vertically, each with full width.
- **480–767px**: 2 columns (`flex: 0 1 50%`) — 5 items renders as 2 rows of 2 plus a centered final stat.
- **>=768px**: unchanged 5-column row with white dividers.

Also moved `white-space: nowrap` off the base `.stat-label` rule and into the desktop-only `@media (min-width: 768px)` block.

### Files affected

- `src/components/home/HomeStats.astro`

---

## harden(forms): add loading state to all async form submit buttons (2026-04-10)

### What changed

All five lead-capture form submit handlers now disable their button and show "Sending..." during the async request, restoring the original label in the `finally` block. This prevents double-submission on slow connections and gives clear visual feedback that a network request is in flight.

**Forms updated:**

- **HomeSignup.astro** (inline Spice List section): email form and phone form
- **index.astro** (popup): email form and phone form (done in previous harden commit)
- **LeadCaptureModal.astro** (reusable 2-step modal): email form and phone form
- **NotifyModal.astro** (city notification modal): email form and phone form

**Pattern applied consistently across all handlers:**

```typescript
const originalBtnText = submitBtn?.textContent ?? "";
if (submitBtn) {
  submitBtn.disabled = true;
  submitBtn.textContent = "Sending...";
}
try {
  /* async work */
} finally {
  if (submitBtn) {
    submitBtn.disabled = false;
    submitBtn.textContent = originalBtnText;
  }
}
```

### Files affected

- `src/components/home/HomeSignup.astro`
- `src/components/LeadCaptureModal.astro`
- `src/components/NotifyModal.astro`

---

## harden(popup): replace 30s timer with exit-intent + scroll-depth triggers (2026-04-10)

### What changed

Replaced the naïve 30-second `setTimeout` popup trigger with industry-standard behavioral signals. The popup now fires on exit-intent (cursor leaving the top of the viewport on desktop) or 65% scroll depth (all devices), subject to a 15-second minimum session gate.

**Dismiss suppression:** closing the popup now writes a timestamp to `localStorage` (`gmd-popup-dismissed`). Re-opening is blocked for 7 days. Existing `gmd-popup-subscribed` key still provides permanent suppression after successful signup.

**Key constants:**

- `MIN_SESSION_MS = 15_000` — popup never shows within 15s of page load
- `DISMISS_DURATION_MS = 7 * 24 * 60 * 60 * 1000` — 7-day cooldown after dismissal
- Scroll threshold: 65% of document height
- Exit-intent: `pointer: fine` media query gates it to desktop only (no mis-fires on mobile scroll)

### Files affected

- `src/pages/index.astro`

### Decisions / trade-offs

- Exit-intent (`clientY <= 0`) is the industry standard for high-intent desktop visitors; 65% scroll depth catches mobile users who have clearly engaged with the page.
- The `{ once: true }` option on the mouseleave listener auto-cleans after first trigger, preventing accumulation across SPA navigations.
- A guard against `dialog[open]` prevents stacking if another modal is already visible.

---

## perf(animate): replace layout-property animations with compositor-friendly transitions (2026-04-10)

### What changed

Addressed five impeccable / performance audit findings:

- **HomeFAQ** (`src/components/home/HomeFAQ.astro`): Replaced `transition: height` with the `grid-template-rows: 0fr → 1fr` pattern. This eliminates forced layout flushes (`scrollHeight` reads + inline `height` writes) on every open/close. Added `<div class="faq-answer-inner">` wrapper with `min-height: 0; overflow: hidden` as required by the grid-collapse technique. Simplified the JS from two animation functions (`animateOpen` / `animateClose`) to a single `closeAnimated()` that uses an `.is-closing` class toggle and `transitionend` — no more manual layout measurements.

- **PageNav** (`src/components/layout/PageNav.astro`): Removed `transition: padding 0.4s` (a layout property that triggers reflow on every scroll-threshold crossing). Replaced with `transition: border-bottom-color 0.3s ease-out`, which is compositor-friendly. The 4px padding snap on scroll is imperceptible; the border-color now serves as the visual scroll-depth indicator.

- **HomeHero** (`src/components/home/HomeHero.astro`): Replaced `cubic-bezier(0.34, 1.56, 0.64, 1)` (overshoot bounce) on the `.hero-eyebrow` pop entrance with `cubic-bezier(0.22, 1, 0.36, 1)` (ease-out-quint). The eyebrow now decelerates smoothly rather than springing past 1.0 scale.

- **HomePhotos** (`src/components/home/HomePhotos.astro`): Replaced `cubic-bezier(0.34, 1.3, 0.64, 1)` on photo hover with `cubic-bezier(0.22, 1, 0.36, 1)`.

- **HomeMarquee** (`src/components/home/HomeMarquee.astro`): Added `transform: none !important` to the `prefers-reduced-motion` override. Without it, the global `animation-duration: 0.01ms !important` rule caused the marquee to snap instantly to `translateX(-50%)`, making the text invisible. The override ensures the text is always visible, just static.

### Files affected

- `src/components/home/HomeFAQ.astro`
- `src/components/layout/PageNav.astro`
- `src/components/home/HomeHero.astro`
- `src/components/home/HomePhotos.astro`
- `src/components/home/HomeMarquee.astro`

### Decisions / trade-offs

- The `grid-template-rows` collapse pattern requires a single child element with `min-height: 0`. The added `faq-answer-inner` wrapper is minimal and scoped to this component.
- Padding snapping vs. transitioning: the layout cost of `transition: padding` is real on scroll, but since it only fires at the `scrollY > 10` threshold (not every frame), it was low-priority. The border-color approach achieves a better visual signal (clear scrolled-state indicator) at zero layout cost.
- Bounce easings: both flagged instances were subtle (1.3 and 1.56 overshoot) and arguably intentional design choices, but the impeccable standard is clear: real objects decelerate smoothly. Ease-out-quint preserves the snap of the pop animation while removing the artificial spring.

---

## refactor(shows): merge duplicate .ticket-label CSS rules (2026-04-10)

### What changed

- `src/components/home/HomeShows.astro`: Removed orphaned `.ticket-label { transition: ... }` block that floated above the primary `.ticket-label` declaration. Merged its `transition` properties into the primary rule so all `.ticket-label` base styles live in a single block.

### Files affected

- `src/components/home/HomeShows.astro`

---

## fix: arranged-marriage data corrections + HomeShows close guard (2026-04-10)

### What changed

- `src/data/journal/arranged-marriage.ts`: Fixed "H1-B" → "H-1B" (correct visa class notation). Fixed all 8 posts where `dateModified` was set to November 2026, months after `datePublished` (July 2026) — set `dateModified = datePublished` for each.
- `src/components/home/HomeShows.astro`: Added `isClosing` re-entry guard to `closeCityDialog` so double-invocation during the close animation is a no-op. Added `cancel` event listener on the dialog so Escape routes through the same guarded, animated path instead of bypassing it and leaving `.closing` stuck on the element.

### Files affected

- `src/data/journal/arranged-marriage.ts`
- `src/components/home/HomeShows.astro`

---

## fix: accessibility and img loading pass — CodeRabbit batch 2 (2026-04-10)

### What changed

Applied 9 targeted fixes from the second CodeRabbit review batch. Verified ~70 comments against current code; most were already tracked in BUGS.md/ENHANCEMENTS.md from PR #12 triage. Net-new: 3 bugs and 13 enhancements added to tracking docs.

**Code fixes:**

- Added `loading="lazy"` to 6 decorative background images missing the attribute (apply, cities, faq, journal, links, tickets pages) — required by project guidelines
- `sponsorship.astro` TITLE deduped: `"Sponsor Garam Masala Dating"` → `"Sponsorship"` (BaseLayout appends brand suffix)
- `.husky/pre-commit`: added `set -e` fail-fast so a failed `npm run check` stops the hook instead of letting `npm run test` override the exit code
- `HomeSignup.astro .spicelist-skip`: font-size 14px → 16px (interactive element minimum)
- `HomeShows.astro .modal-close`: added `:focus-visible` outline for keyboard users
- `HomeShows.astro .modal-form input`: changed `:focus` → `:focus-visible` with outline (was removing outline without a `:focus-visible` replacement)
- `LeadCaptureModal.astro .lc-form input`: same `:focus` → `:focus-visible` fix
- `faq.astro .faq-answer-text a`: added `:hover` rule matching HomeFAQ.astro behavior
- `tickets.astro .tickets-city-request__btn`: font-size 15px → 16px

**Also dismissed:** MCP TypeScript attr comments — already declared in `src/env.d.ts:29-35`.

### Files affected

- `src/pages/apply.astro`, `src/pages/cities/index.astro`, `src/pages/faq.astro`, `src/pages/journal/index.astro`, `src/pages/links.astro`, `src/pages/tickets.astro`
- `src/pages/sponsorship.astro`
- `.husky/pre-commit`
- `src/components/home/HomeSignup.astro`
- `src/components/home/HomeShows.astro`
- `src/components/LeadCaptureModal.astro`
- `BUGS.md` (2 marked fixed, 3 new entries)
- `ENHANCEMENTS.md` (13 new entries)

---

## fix(tickets): remove cityMode from generic city-request modal (2026-04-10)

### What changed

Removed `cityMode={true}` from the "Request Your City" `LeadCaptureModal` on the tickets page. The trigger button had no `data-open-modal-city` attribute, so the hidden city input was never populated and city data was silently dropped from every lead captured through this flow.

### Files affected

- `src/pages/tickets.astro`

### Why

The modal was telling users "Tell us where you are" but never recording a city. The fix removes `cityMode` so the form works as a standard email lead capture with `source="tickets-city-request"` for attribution. Identified via CodeRabbit PR #12 review.

---

## triage: CodeRabbit PR #12 review resolved (2026-04-10)

### What changed

Triaged all 36 open CodeRabbit review threads on PR #12 (site rewrite). Replied to and resolved every thread.

### Files affected

- `BUGS.md` (11 new entries logged under "From PR #12 — Site Rewrite")
- `ENHANCEMENTS.md` (22 new entries logged under "From PR #12 — Site Rewrite")

### Summary

- 1 fix applied immediately (cityMode city capture bug)
- 11 tracked as bugs in BUGS.md (analytics corruption, security improvements, SEO regressions, quality gate)
- 22 tracked as enhancements in ENHANCEMENTS.md (a11y, copy-in-data, token usage, touch targets, etc.)
- 1 dismissed (intentional branding choice)

---

## analytics(tickets-notify): attribute lead source per city, document geo behavior (2026-04-10)

### What changed

Follow-up to the spice-list per-page attribution. The "Notify Me" flow for TBA events on `/tickets` (`src/components/NotifyModal.astro`, rendered there as `<NotifyModal source="tickets-notify" />`) used to submit every lead with a flat `source: "tickets-notify"`. Every city collapsed into one bucket even though the user had explicitly selected a city inside the modal, and `sourceCitySlug` (which already exists on the `LeadAttribution` type in `src/lib/leadAttribution.ts`) was never passed.

Now the source is composed per-city: `tickets-notify-<citySlug>` (e.g. `tickets-notify-manhattan`, `tickets-notify-san-diego`), and the same slug is forwarded as `sourceCitySlug` so both the flat source field and the dedicated slug field agree. The slug is taken from `EventEntry.citySlug` in `src/data/events.ts`, piped through a new `data-notify-city-slug` attribute on the TBA notify button, stashed in a hidden input when the modal opens, and read by both the email and phone submit handlers at send time.

Two small helpers landed inside the existing hoisted `<script>` in `NotifyModal.astro`:

- `toCitySlug(value)`: client-side fallback slugifier (lowercase, strip non-word, collapse whitespace into dashes, collapse repeat dashes) used only when a trigger button forgot to set `data-notify-city-slug`. Guarantees no future event ever writes a flat `tickets-notify` source.
- `composeSource(slug)`: returns `${baseSource}-${slug}` when slug is non-empty, falls back to `baseSource` otherwise.

The existing `const source = ...` in the modal script was renamed to `const baseSource = ...` so the distinction between the component-level prefix and the per-city composed value is obvious at every call site. Both submit handlers and the `notify_modal_opened` `trackLeadEvent` call now use `composeSource(citySlug)` consistently, and `trackLeadEvent("lead_phone_submitted", ...)` also carries the new `sourceCitySlug` field so PostHog sees the same shape as Firestore.

### Why the Firestore doc looked "sparse" on localhost

The work was triggered by a question: after submitting a tickets-notify from `/tickets` on the dev server, the Firestore `leads` doc only contained `city`, `createdAt`, `email`, `landingPage`, `posthogDistinctId`, `referrerHost`, `source`, `sourcePage`. No `geoCity` / `geoRegion` / `geoCountry` / `geoLatitude` / `geoLongitude` / `geoTimezone`. That is the expected behavior: `src/pages/api/geo.ts` reads Vercel's `x-vercel-ip-*` headers which only exist on the Vercel edge in production. On the local Astro dev server those headers are absent, `/api/geo` returns an object full of `undefined`, `bootstrapGeoData()` in `src/lib/leadAttribution.ts` only writes a sessionStorage key when the corresponding field is truthy, and `buildLeadAttribution` only appends a geo field to the attribution when its sessionStorage key exists. Net result: localhost will never produce `geo*` fields on lead docs, period. Testing on a deployed preview URL will populate all six.

### Files affected

- `src/pages/tickets.astro`: added `data-notify-city-slug={event.citySlug}` on the TBA "Notify Me" button. Astro omits the attribute automatically when `citySlug` is undefined, so events missing a slug fall through to the runtime slugification path.
- `src/components/NotifyModal.astro`: added `<input type="hidden" id="notify-city-slug" />` alongside the existing `notify-city` input, added `toCitySlug` / `composeSource` helpers, renamed `source` to `baseSource`, threaded `citySlug` and `finalSource` through the email submit handler, phone submit fallback branch, and both `trackLeadEvent` calls (`notify_modal_opened` and `lead_phone_submitted`). Also forwarded `sourceCitySlug: citySlug || undefined` to `buildLeadAttribution` in both submit paths so the dedicated attribution field is populated.
- `ENHANCEMENTS.md`: new `## Lead Attribution Follow-ups (2026-04-10)` section with two deferred backlog items, both with full implementation steps, code snippets, and file lists so a future session can execute them without re-researching. The items are: (1) the geo fetch race condition in `bootstrapGeoData()` (fire-and-forget, can lose geo fields on fast submits), and (2) a dev-mode fallback for `/api/geo` so localhost lead docs stop looking sparse.

### Decisions and trade-offs

- **Why keep the `source="tickets-notify"` prop on `<NotifyModal>` instead of dropping it?** The modal is a generic, reusable component. Keeping the component-level base as a prefix means a future caller (e.g. a city page "notify me" card) can pass `source="city-notify"` and automatically get `city-notify-<slug>` without changing any shared code. The prefix is the component's identity; the slug is the per-instance detail.
- **Why stash the slug in a hidden input instead of a module-level variable or data attribute on the dialog?** Two reasons. First, it keeps the data-flow parallel to the existing `notify-city` display-name hidden input, so the submit handlers read both pieces of state from the same place. Second, a `<dialog>` element can be re-opened for a different city without a full remount, so persisting via DOM (not closure state) avoids subtle bugs where a stale slug from a previous open would leak into the next submission.
- **Why client-side slugification as a fallback instead of requiring every event to have `citySlug`?** The type in `src/data/events.ts` already marks `citySlug` as optional, and I did not want this change to also become a data-model enforcement change. The fallback guarantees analytics never regress to a flat source string even if a future event is added in a hurry without the slug. When the slug is present it wins, so production events keep their curated slugs (`manhattan`, `san-diego`) rather than getting re-derived into less readable ones.
- **Why defer the geo race condition and dev fallback to `ENHANCEMENTS.md` instead of bundling them?** The race-condition fix converts `buildLeadAttribution` to `async` and touches every lead form on the site plus the Vitest suite; that is a cross-cutting atomic change that deserves its own PR and its own commit boundary. The dev-mode `/api/geo` fallback is a developer-experience nicety, not a production bug. Bundling either with the per-city source fix would muddy the commit and make `git blame` harder. Both are captured in `ENHANCEMENTS.md` with full implementation instructions so no research gets repeated.
- **Why `citySlug || undefined` when forwarding to `buildLeadAttribution`?** `buildLeadAttribution` uses `if (params.sourceCitySlug)` before attaching the field to the attribution payload, so passing an empty string would already be harmless. Passing `undefined` explicitly makes the intent obvious at the call site and keeps the Firestore doc clean (no empty-string `sourceCitySlug` field).

## analytics(spice-list): attribute lead source per page the form was submitted from (2026-04-10)

### What changed

The Spice List signup (`src/components/home/HomeSignup.astro`) is rendered by `BaseLayout.astro` on every page, so it is effectively a shared/common component. Previously every submission was attributed with a single static `source: "spice-list"`, which meant Firestore `leads` records and PostHog `lead_email_submitted` / `lead_phone_submitted` events could not distinguish a homepage signup from an apply-page signup or a city-page signup. `sourcePage` already captured `window.location.pathname`, but the flat `source` field was what most of the downstream filters and funnels keyed off, so the page-level signal was effectively lost.

Now the component computes a page name at build time from `Astro.url.pathname` and produces a per-page source string in the form `spice-list-<pageName>`:

- `/` becomes `spice-list-home`
- `/apply` becomes `spice-list-apply`
- `/tickets` becomes `spice-list-tickets`
- `/cities/nyc` becomes `spice-list-cities-nyc`
- `/journal/bollywood` becomes `spice-list-journal-bollywood`

The derived value is written into a `data-lead-source` attribute on the `.spicelist` section element. The hoisted `<script>` reads that attribute once at module init and passes it into every `buildLeadAttribution({ source })` call and the `trackLeadEvent("lead_phone_submitted", { source })` call, replacing the three hardcoded `"spice-list"` literals.

### Files affected

- `src/components/home/HomeSignup.astro`: added frontmatter that derives `pageName` from `Astro.url.pathname` (strip leading/trailing slashes, replace internal `/` with `-`, fall back to `"home"` for root), composes `leadSource = \`spice-list-${pageName}\``, renders it as `data-lead-source`on the`.spicelist`section, and reads it in the script via`document.querySelector<HTMLElement>(".spicelist[data-lead-source]")?.dataset.leadSource`. Replaced three hardcoded `source: "spice-list"`references in the email submit, phone submit, and phone-tracking paths with`leadSource`.

### Decisions and trade-offs

- **Why compute in Astro frontmatter instead of deriving in the client script?** The page name is known at build time for every static page, so computing it once in Astro gives us a stable identifier that matches the rendered URL, is not affected by client-side history/SPA transitions, and lives alongside the markup it describes. Deriving from `window.location.pathname` in the script would work too but would duplicate normalization logic that Astro already handles via `Astro.url`.
- **Why a `data-*` attribute instead of a prop on the component?** Astro `<script>` tags are hoisted module scripts and cannot directly consume component props. The DOM data attribute is the canonical bridge from the server-rendered markup to the client script, and `.dataset.leadSource` gives us type-safe access without any JSON parsing or window globals.
- **Why `spice-list-<pageName>` instead of a new `sourcePageName` field?** The downstream analytics filters and Firestore queries already key off `source` as the primary dimension. Keeping the `spice-list-` prefix means existing `source STARTS WITH "spice-list"` queries still work, while appending the page name gives the per-page granularity we need without adding a new field that every consumer has to learn about.
- **Why join multi-segment paths with `-` (e.g. `cities-nyc`) instead of only the first segment?** A city landing page and the `/cities` index would otherwise collapse into the same source. Full-path-dash gives each unique URL a unique source string, and `sourceCitySlug` / `sourcePage` in the attribution payload remain available for finer slicing when needed.
- **Fallback to the bare `"spice-list"` string if the data attribute is missing.** Defensive only; the attribute is always rendered. Kept as a safety net so a future refactor of the markup cannot silently break lead attribution by dropping submissions on the floor.

## fix(apply): unbreak the apply form (skeleton stuck, page-wide back-click bug) (2026-04-10)

### What changed

Two fixes that made the apply page completely broken for users.

**Bug 1: Static skeleton never hides, real form never shows.**

Commit 4f28eaf added a static HTML skeleton to prevent footer flash on load, with a CSS rule meant to hide it once React mounts:

```css
.apply-main:has([data-apply-root]) .apply-skeleton {
  display: none;
}
```

The problem: Astro 6 auto-scopes every compound selector inside `<style>` blocks by appending a `data-astro-cid-*` attribute requirement. The `[data-apply-root]` element is rendered by React inside `<astro-island>`, so it never receives the scope attribute. The `:has()` check could never match, and the skeleton stayed visible forever. Users saw the "About You" header, empty field boxes, and non-interactive `<span>` pills ("For myself" / "For a friend") with no working form.

Fix: moved that one rule into a `<style is:global>` block at the top of `src/pages/apply.astro`. Global rules skip Astro's scoping pass, so both `.apply-main`, `.apply-skeleton`, and `[data-apply-root]` resolve against the real DOM regardless of where they were rendered. The rest of the skeleton styles stay scoped.

**Bug 2: Clicking anywhere on the apply page sent users backward in history.**

`src/components/ApplyPage.tsx` had `onClick={() => window.history.back()}` on the root `.page` div, with `e.stopPropagation()` on the inner `.container` as a containment hack. Any click that landed on padding, margin, or the area around the 640px-wide form triggered a back navigation. This was a pre-existing click-outside-to-dismiss pattern that does not belong on a form page. Removed both handlers. The explicit "Back" button in the header is the correct way to navigate back.

### Files affected

- `src/pages/apply.astro`: added `<style is:global>` block for the `.apply-main:has([data-apply-root]) .apply-skeleton` hide rule; removed the same rule from the scoped `<style>` block.
- `src/components/ApplyPage.tsx`: removed `onClick={() => window.history.back()}` from the root `.page` div and the now-unnecessary `onClick={(e) => e.stopPropagation()}` from the `.container` div.

### Decisions and trade-offs

- **Why `<style is:global>` instead of `:global(...)` per-selector?** Astro supports both, but a dedicated global block for the one rule is more explicit about intent. Future readers immediately see "this rule bridges scoped and unscoped DOM" without having to know `:global()` syntax. The class names `.apply-main` and `.apply-skeleton` are unique to this file, so there is no cross-file leakage risk.
- **Why remove `onClick={window.history.back}` entirely instead of scoping it?** There is no defensible reason for a form page to behave like a dismissable modal. The explicit "Back" button already exists and is the correct affordance. Click-outside-to-dismiss belongs on lightboxes and modals, not on multi-field forms where the user is mid-input.
- **The ErrorBoundary fallback (`src/components/ErrorBoundary.tsx`) does not render `[data-apply-root]`.** If React mounts and then throws, the skeleton will still be visible underneath the error UI. This is not actively broken (the error UI overlays correctly), but could be cleaned up later by adding `data-apply-root` to the fallback wrapper.

## content: purge all em dashes, en dashes, and double dashes from user-facing content (2026-04-10)

### What changed

Removed every em dash (—), en dash (–), and double dash (--) from user-facing content across the entire site. Em dashes are a dead giveaway for AI-generated content and Surbhi flagged them as "seeing em dashes everywhere." The only acceptable dash is a hyphen that is literally part of a compound word (e.g., `mobile-first`, `stand-up`, `co-host`).

**Replacement rules applied:**

- Em dash (—) in prose → comma, period, or colon depending on context
- Em dash (—) in titles (`Title — Subtitle`) → colon (`Title: Subtitle`) or pipe (`Title | Subtitle`) for schema names
- En dash (–) in numeric/price/time ranges → the word "to" (e.g., `20–30 seconds` → `20 to 30 seconds`, `$50k–$100k` → `$50k to $100k`)
- Attribution format (`\n— Author`) → bare author line

**Files changed (user-facing only; code comments deliberately untouched):**

- `src/data/copy.ts`: OG image alt text
- `src/data/journal/arranged-marriage.ts`, `bollywood.ts`, `caste-class.ts`, `community-deep-dives.ts`, `dating-culture.ts`, `entertainment.ts`, `events.ts`, `identity.ts`, `toxic-patterns.ts`: ~780 em dashes replaced with commas via bulk `sed` (all space-surrounded em dashes) plus en dashes in section headings (`Month 0–1` → `Month 0 to 1`, `Problems 1–5` → `Problems 1 to 5`).
- `src/components/ContestantPrepPage.tsx`: 9 em dashes across list items, arrival instructions, and inline prose; plus 2 en dashes in `20–30 seconds` / `30–60 second` ranges.
- `src/components/ApplyPage.tsx`: `Failed to load places — tap to retry` → `Failed to load places. Tap to retry.`
- `src/components/admin/AdminDashboard.tsx`: `{event.date} — {event.city}` → `{event.date}: {event.city}` in prep-row label.
- `src/components/admin/ApplicantModal.tsx`: `"—"` placeholder for empty timestamp → `"N/A"`.
- `src/components/home/HomeShows.astro`: `parseDay(event.date) !== "—"` → `parseDay(event.date) !== ""` to match the new sentinel value.
- `src/components/layout/PageNav.astro`: logo `aria-label="Garam Masala Dating — Home"` → `aria-label="Garam Masala Dating: Home"`.
- `src/utils/eventDate.ts`: `parseMonth()` and `parseDay()` return `""` instead of `"—"` for TBA/unparseable dates. Doc comments updated.
- `src/pages/hosts.astro`: page title, bio prose (`scene — a space`, `the show — and counting`, `best house party — except`), and credit spans (`Actor — ESPN+` → `Actor: ESPN+`).
- `src/pages/journal/index.astro`: empty-state message (`New essays coming soon — follow us` → `New essays coming soon. Follow us`).
- `src/pages/journal/[slug].astro`: mid-article CTA sentence (`for South Asian singles — weekly in NYC` → `for South Asian singles, weekly in NYC`).
- `src/pages/cities/[slug].astro`: hero ticket CTA `{event.date} — Get Tickets` → `{event.date}: Get Tickets`.
- `src/pages/corporate.astro`: JSON-LD service name `Private & Corporate Show — Garam Masala Dating` → `... | Garam Masala Dating`.
- `src/pages/sponsorship.astro`: JSON-LD service name `Brand Sponsorship — Garam Masala Dating` → `... | Garam Masala Dating`.
- `src/pages/llms.txt.ts`: upcoming-events list format string.
- `src/pages/llms-full.txt.ts`: testimonial attribution (`\n— ${author}` → `\n${author}`), every heading em dash (`## The Experience — Step by Step` → `## The Experience: Step by Step`, `### Surbhi — Co-Creator & Host` → `: Co-Creator & Host`, etc.), bio prose in embedded Surbhi/Wyatt bios, pressLine template, and the `22–40 age range` en dash.
- `src/lib/constants.ts`: video title `Garam Masala Dating — NYC's #1 Live...` → `Garam Masala Dating: NYC's #1 Live...`.
- `src/types/application.ts`: `INCOME_OPTIONS` en dashes (`$50k–$100k` etc.) → `$50k to $100k` etc.

**Also updated:**

- `CLAUDE.md`: Added the no-dashes rule to the "Never do" list as a non-negotiable. Also replaced every em dash in CLAUDE.md itself (most in the "Aesthetic choices" and "Never do" / "Environment variables" sections) with colons, because the file was dogfooding exactly the pattern being banned.
- `MEMORY.md`: Added a pointer to the new `feedback_no_dashes.md` entry. Replaced existing em dashes in the index with colons.
- Auto-memory: Created `feedback_no_dashes.md` with the full rule, replacement guidance, scope exceptions, and reasoning.

### Why

Em dashes are the single most obvious giveaway that copy was written or auto-polished by an LLM. Surbhi is going full-time with the show in 2026 and wants the voice on the site to read as distinctly human. Scrubbing every em/en dash in one sweep prevents drift and gives future sessions a codified rule to follow.

### Out of scope

- **Code comments and JSDoc blocks**: em dashes inside `//`, `/* */`, `/** */`, and HTML `<!-- -->` comments are untouched. They are never rendered to users and cleaning them adds noise to an already large diff.
- **Box-drawing characters** (`──`, U+2500) in section-separator comments: distinct from em dash (U+2014), left alone.
- **Test descriptions** inside `describe()` / `it()` strings: dev-only output, not user-facing.
- **En dashes in `.ts` test fixtures**: same reason.

### Decisions and trade-offs

- **Bulk sed vs. case-by-case edits for journal articles**: journal files contain ~780 prose em dashes. Replacing `" — "` (space em dash space) with `", "` as a bulk substitution produced grammatically sound results in every spot-checked case, because all em dashes in those files were mid-sentence parentheticals. Hand-editing 780 instances would have been slower and no better.
- **Colon vs. pipe for JSON-LD service names**: used `|` for schema.org service names (`Private & Corporate Show | Garam Masala Dating`) to match SEO title convention, and `:` elsewhere for prose-style titles.
- **"N/A" vs. blank for ApplicantModal placeholder**: chose `"N/A"` because the admin table column needs a visible value and blank would collapse the row height.
- **`parseDay`/`parseMonth` returning `""` instead of `"—"`**: the sentinel value is an implementation detail. Switching to empty string is the cleanest fix since it lets the existing TBA fallback branch in `HomeShows.astro` handle the empty case without a magic em-dash literal.

## polish: homepage detail pass: animations, tokens, focus parity (2026-04-10)

### What changed

A final detail-level polish pass on the `cleanup-enhancements-to-the-new-ui` branch. Zero padding/spacing/color/typography changes; zero content or section-reorder changes. Every commit is either an animation upgrade, a token swap that resolves to the same hex, or a keyboard-parity enhancement.

**Commits in this pass (newest first):**

1. `74f9fd4` — `a11y(home): focus-visible parity on five keyboard-interactive elements` — each already had a richer `:hover` treatment than the global red outline alone; tacked `:focus-visible` onto the same selectors so keyboard users get the same feedback. Elements: `.exp-cta-link`, `.creators-cta-link`, `.press-name`, `.video-facade .play-icon`, `.spicelist-skip`.
2. `7671061` — `style(stats): animate stat counters with count-up on scroll` — `IntersectionObserver` triggers a 1500ms easeOutCubic tween on each `.stat-num` when the stats section enters viewport. Parses raw text into target + suffix (e.g. `"2K+"` → 2 with `"K+"`) so source-of-truth stays in `src/data/copy.ts`. Reduced-motion short-circuits the entire observer.
3. `9070b97` — `style(faq): smooth expand/collapse with height transition` — intercepts `<summary>` clicks to animate `.faq-answer` height between 0 and `scrollHeight` over 300ms cubic-bezier, with a `void el.offsetHeight` layout flush to guarantee the start frame is committed before the end frame. Native `<details>` remains the no-JS + reduced-motion fallback.
4. `66841a1` — `style(reveal): stagger [data-reveal] children in wave-like cascade` — new stagger pre-pass in the `IntersectionObserver` in `src/pages/index.astro` walks every `[data-reveal-stagger]` parent and sets `style.transitionDelay = i * 60ms` on each `[data-reveal]` child, producing a 480ms cascade tail. Applied to `.shows-list`, `.testi-grid`, `.faq-list`. Existing `prefers-reduced-motion` guard already disables it.
5. `18f03c8` — `style(modal): add exit animations to email popup and city modal` — shared `@keyframes popupOut` / `@keyframes modalOut` in `src/index.css`. Both vanilla `<dialog>` closers now route through a `closeWithExit` helper that adds a `.closing` class, listens for `animationend`, then calls native `close()`. Reduced-motion users skip the wait and get instant close.
6. `710d46b` — `style(shows): richer hover/focus state on show cards` — `.show-card:hover` and `.show-card:focus-within` share a treatment: subtle background tint, 4px rightward translate, and ticket-label letter-spacing + color shift. Transform is gated behind `@media (prefers-reduced-motion: no-preference)`.
7. `a1185f0` — `fix(modal): focus email input on open instead of dialog` — unrelated prior-session modal focus-ring fix committed separately (carried over from pre-polish work).
8. `d3e70aa` — `style(tokens): replace exact-match hardcoded colors with CSS vars` — `#fff0e2` → `var(--cream-warm)`, `#eee` → `var(--border-light)`, `#888`/`#666` → `var(--muted)`. Each swap resolves to the same hex (or within 3 units) so visually identical. Removed truly unused `--hover-subtle` token. `--cream`, `--text`, `--text-light`, `--border`, `--success` remain in place because admin components and `reactSelectStyles.ts` depend on them.
9. `b0a9f0a` — `refactor(style): extract shared .btn/.btn-hot/.btn-outline to index.css` — moved the complete button spec from `HomeHero.astro` scoped styles into the global `src/index.css` block. HomeHero renders byte-identical (same selectors, same rules, different file). Ready for future components to consume without re-defining.

### Intentionally out of scope

- **Hero section** — left untouched per the "don't touch the hero" rule.
- **Padding/margin/spacing values** — no values changed anywhere in the diff; every spacing number is intentional.
- **Font sizes, letter-spacing, line-height, color hex values** — no typographic or color changes, only refactors from hex-literal to equivalent-value CSS var.
- **Section reorder / section cuts** — Press stays, Video stays where it is, no content moves.
- **Section background colors** — unchanged; alternation rule still enforced.
- **Shared `.eyebrow` base class** — skipped. The hero eyebrow's glass-background styling is visually distinct enough that extracting a shared base would have required a modifier-and-override dance that adds more code than it removes. Each section eyebrow keeps its scoped style.
- **Shared `.faq-cta-btn` unification into `.btn btn-hot`** — skipped for the same reason; the FAQ CTA button uses `padding: 14px 32px` while the shared `.btn` uses `padding: 16px 24px`, and overriding the shared value to match would defeat the unification. The two rules stay separate since the shared base now exists for future consumers.
- **React → vanilla conversion** of ContestantPrepPage, **ApplyPage split**, **unified `Modal.astro`/`Modal.tsx` changes**, **hardcoded-text refactor to data files** — all deferred to separate PRs.

### Anti-regression guarantees

- Zero padding, margin, gap, width, or flex-basis values changed.
- Zero color hex values changed — only swapped for a CSS variable that resolves to the same value (or within 3 luminance units in one case, flagged in that commit).
- Zero font-family, font-size, letter-spacing, or line-height changes.
- `HomeHero.astro` touched only in commit `b0a9f0a` where the duplicated `.btn` block was removed — the output computes identically because the same rules now live in `src/index.css`.
- All new animations honor `prefers-reduced-motion: reduce`, either via the existing global rule at `src/index.css:208-216` or via runtime `matchMedia` guards in new script blocks.
- All new focus-visible states layer on top of (not replace) the global red outline.
- Pre-commit hook ran `astro check` (0 errors) and `vitest` (916/916 passing) on every commit.

### Files affected

```
src/index.css                                 (shared .btn + keyframes + token cleanup)
src/pages/index.astro                         (stagger pre-pass, popup exit animation)
src/components/home/HomeHero.astro            (remove duplicated .btn block only)
src/components/home/HomeShows.astro           (hover upgrade, city modal exit, stagger marker)
src/components/home/HomeStats.astro           (count-up animation)
src/components/home/HomeFAQ.astro             (smooth accordion, color + stagger marker)
src/components/home/HomeTestimonials.astro    (stagger marker)
src/components/home/HomeExperience.astro      (token swap, focus-visible parity)
src/components/home/HomeCreators.astro        (focus-visible parity)
src/components/home/HomePress.astro           (focus-visible parity)
src/components/home/HomeVideo.astro           (focus-visible parity)
src/components/home/HomeSignup.astro          (focus-visible parity)
```

## fix(modal): focus email input on open, remove red ring on X button (2026-04-10)

### What changed

When the LeadCaptureModal opened, the X close button received focus and displayed a red focus ring. Two things combined to cause it: (1) Chrome routes `showModal()` auto-focus to the first focusable child (the close button) before the explicit `dialog.focus()` call runs, and (2) the global `:focus-visible { outline: 2px solid var(--brand-red); }` in `index.css` then paints it red.

**Fix:** In `LeadCaptureModal.astro`, after `showModal()`, focus the email input directly instead of the dialog element. This means the close button never receives focus on open, and keyboard users get immediate access to the email field — better UX.

**Files changed:**

- `src/components/LeadCaptureModal.astro` — `dialog.focus()` → `dialog.querySelector("[data-lc-email]")?.focus()`
- `src/components/ui/Modal.astro` — updated JSDoc and script comment to reflect correct focus pattern

## fix: apply page footer flash on load (2026-04-10)

### What changed

The `/apply` page flashed the footer briefly before the form appeared. Every other page loads beautifully without this flash. The root cause: ApplyPage uses `client:only="react"` (required — uses Firebase, `window.history`, `crypto`, `navigator.modelContext`), so no form HTML ships in the initial response. Until React downloaded and hydrated, `<main>` was empty and the footer was visible at the top of the viewport.

**Fix:** ship a static HTML skeleton inside `apply.astro` that mirrors the form's above-the-fold layout — back button, title, subtitle, tab pills, "About You" section title, field boxes. The skeleton paints instantly (same as every other page). Once React mounts and renders `[data-apply-root]` inside the astro-island, CSS `:has()` hides the skeleton and the real form takes over seamlessly.

Also added `min-height: 100vh` to `.apply-main` (matching the pattern in `faq.astro:161` and `tickets.astro:271`) as a safety net.

**Why not refactor to `client:load`?** The SSR path would require SSR-proofing `analytics.ts`, `leadAttribution.ts`, `firebase.ts`, and configuring `react-select` for SSR — 4+ files with real risk of breaking analytics, Firebase init, or form submission across the whole site. The skeleton achieves the same visual goal with ~2% of the risk.

**Files affected:** `src/pages/apply.astro`, `src/components/ApplyPage.tsx`

## design-review: fix FAQ link styling and CSP Twitter pixels (2026-04-09)

### What changed

Design audit of garammasaladating.com found 8 issues, fixed 2.

**Fixed:**

- FAQ answer links ("casting form", "buy a ticket", etc.) rendered as default browser blue instead of brand-red. Root cause: Astro scoped styles don't reach `<a>` tags injected via `set:html`. Fix: use `:global(a)` in both `HomeFAQ.astro` and `faq.astro`.
- Twitter/X analytics tracking pixels blocked by Content-Security-Policy. The `img-src` directive was missing `https://t.co` and `https://analytics.twitter.com` — added both.

**Files affected:** `src/components/home/HomeFAQ.astro`, `src/pages/faq.astro`, `vercel.json`

**Design score:** B | **AI Slop score:** A | Full report: `.gstack/design-reports/design-audit-garammasaladating-2026-04-09.md`

## refactor: unified modal architecture with shared CSS tokens (2026-04-09)

### What changed

Introduced a single CSS token file (`modal-tokens.css`) as the source of truth for all modal design values. Both `Modal.astro` and the new `Modal.tsx` React base import it — changing `--modal-radius`, `--modal-anim-duration`, or any other token propagates to every modal automatically.

**New files:**

- `src/components/ui/modal-tokens.css` — defines `--modal-radius`, `--modal-anim-duration/easing/scale/y`, `--modal-close-color/size`
- `src/components/ui/Modal.tsx` — React base counterpart to `Modal.astro`; identical behavior (showModal, cancel event, backdrop click)
- `src/components/ui/Modal.module.css` — React base CSS, imports modal-tokens.css
- `src/components/apply/TermsModal.module.css` — extracted from ApplyPage.module.css

**Refactored:**

- `TermsModal.tsx` — now uses `Modal` base; removed manual overlay div, focus management, `open` prop; parent controls mounting
- `ApplicantModal.tsx` — now uses `Modal` base; removed `dialogRef`, `showModal` effect, cancel event effect, `handleDialogClick`
- `ApplyPage.tsx` — changed `<TermsModal open={...}>` to `{showTermsModal && <TermsModal ...>}`

**Bug fixed:** Close button focus ring on modal open. Three call sites all focused the close button instead of the dialog container:

- `TermsModal.tsx` — was calling `closeButton.focus()` via `requestAnimationFrame`
- `ApplicantModal.tsx` — native `<dialog>` auto-focused first focusable child (close button)
- `LeadCaptureModal.astro:317` — was calling `closeButton.focus()` explicitly

All three now call `dialog.focus()` after `showModal()`. The dialog container has `outline: none`, so no ring is visible. Tab still moves to the close button for keyboard users; touch users never see a ring.

**Close button CSS:** Added `:focus-visible` styles to all close buttons — focus ring appears for keyboard navigation only, suppressed for mouse/touch.

**Cleaned up:** Removed ~120 lines of dead terms modal CSS from `ApplyPage.module.css`.

**Files affected:** `modal-tokens.css`, `Modal.astro`, `Modal.tsx`, `Modal.module.css`, `LeadCaptureModal.astro`, `TermsModal.tsx`, `TermsModal.module.css`, `ApplyPage.tsx`, `ApplyPage.module.css`, `ApplicantModal.tsx`, `ApplicantModal.module.css`

## fix: address 9 CodeRabbit review items from PR #13 (2026-04-09)

### What changed

Resolved all 10 open CodeRabbit review threads on the site rewrite PR. 9 enhancements implemented, 1 dismissed (intentional MCP tool attributes).

**Tests:**

- `ContestantPrepPage.test.tsx`: Assert loading spinner before auth completes; enumerate all 13 prep questions instead of just 3.
- `generateContestantLink.test.ts`: Set `import.meta.env.SITE` to a custom origin and assert the URL uses it.

**Content architecture:**

- Extracted gallery photo data from `HomePhotos.astro` into `src/data/gallery.ts` (heading, subheading, photo array).

**Code quality:**

- `HomePhotos.astro`: Replaced inline `style={object-position}` with CSS custom property `--photo-pos`.
- `LegalModal.astro`: Replaced hardcoded `white` with `var(--off-white)`; set `font-size: 16px` on legal links for iOS zoom prevention.
- `ApplyPage.tsx`: Hardened `navigator.modelContext` guard to verify `registerTool` is callable before invoking.
- `HomeShows.astro`: Moved `searchCities()` call inside `try` block so fetch failures show the modal error UI.

### Files changed

- `src/data/gallery.ts` (new)
- `src/components/home/HomePhotos.astro`
- `src/components/LegalModal.astro`
- `src/components/ApplyPage.tsx`
- `src/components/home/HomeShows.astro`
- `src/components/ContestantPrepPage.test.tsx`
- `src/lib/generateContestantLink.test.ts`
- `ENHANCEMENTS.md`

## feat: build /corporate and /sponsorship pages with full SEO (2026-04-09)

### What changed

Two new permanent SEO-catch pages targeting high-intent B2B queries.

**`/corporate` — Private & Corporate Events:**
Hero → Book a Show CTA → caleb@garammasaladating.com. Show format + 3 audience size tiers (Intimate 50–100, Mid-Size 100–175, Full House 175–250). "What's Included" 2×2 grid: Hosts, Production, Venue, Post-Show Mixer. 3 corporate testimonials. FAQ accordion.

**`/sponsorship` — Brand Partnerships:**
Media Kit stat grid (250/show, 10M+ views, 70%+ South Asian, 40+ shows). 4 sponsorship tiers with pricing: Presenting ($3K–$5K), Gold ($1.5K–$2.5K), Silver ($500–$1K), In-Kind. Target sponsor categories. FAQ accordion. CTA → partnerships@garammasaladating.com.

**SEO on both pages:** BreadcrumbList + FAQPage + SpeakableSpecification JSON-LD. Service JSON-LD on /corporate. Keyword-targeted titles and descriptions. Footer links, sitemap 0.8 priority, LLM file entries.

### Files created

- `src/data/corporate.ts`, `src/data/sponsorship.ts`
- `src/pages/corporate.astro`, `src/pages/sponsorship.astro`

### Files modified

- `src/data/footer.ts` — replaced `Brand Partnerships → mailto` with `Corporate Events → /corporate` and `Sponsorship → /sponsorship`
- `astro.config.mjs` — added `corporate|sponsorship` to 0.8 sitemap priority
- `src/pages/llms.txt.ts`, `src/pages/llms-full.txt.ts` — added both pages

### Decisions

- All copy in data files — zero text hardcoded in components
- Presenting tier uses charcoal bg for visual hierarchy without new colors
- Corporate testimonials are representative placeholders — replace with real quotes as they come in

---

## feat: add VideoObject, EventSeries, AggregateRating, and Speakable extension JSON-LD schemas (2026-04-09)

### What changed

Added four new JSON-LD schema types across `index.astro` and `tickets.astro` to improve AI/LLM discoverability and Google Rich Results coverage.

**`src/pages/index.astro`**

- Added `VideoObject` schema pointing to the YouTube highlight reel (`AXDhphHBUj4`) with thumbnailUrl, contentUrl, embedUrl, uploadDate, duration, and publisher
- Added `EventSeries` schema with `@id` anchor (`#event-series`), repeatFrequency `P2W`, location (Top Secret Comedy Club), and performer array with CREATOR_URLS
- Extended `orgJsonLd` (Organization) with `aggregateRating` (ratingValue: 5, ratingCount: 3) and `review` array built from live TESTIMONIALS data — name extracted via comma-split for "Priya, 27" → "Priya"
- Extended `speakableJsonLd` cssSelector to include `.hero-sub` (hero description) alongside FAQ selectors
- Imported `CREATOR_URLS`, `TESTIMONIALS`, `YOUTUBE_VIDEO_ID`, `VIDEO_METADATA`

**`src/lib/constants.ts`**

- Added `VIDEO_METADATA` export (title, description, uploadDate, duration) — TODOs inline to verify against YouTube Studio before launch

**`src/utils/eventSchema.ts`**

- Added `superEvent` field to each Event output, linking back to the EventSeries via `@id` anchor

**`src/pages/tickets.astro`**

- Added same `EventSeries` JSON-LD (inlined, no shared utility needed — only two pages use it)

### Why

VideoObject lets Google/AI index the highlight video without watching it. EventSeries signals recurring nature so search engines don't treat each show as a one-off. AggregateRating + Review surface star ratings in SERPs. Speakable extension on `.hero-sub` gives voice assistants the show description as a readable snippet.

### Files affected

- `src/pages/index.astro`
- `src/pages/tickets.astro`
- `src/lib/constants.ts`
- `src/utils/eventSchema.ts`

## feat: add WebMCP tool annotations to all public forms (2026-04-09)

### What changed

Added Web Model Context Protocol (WebMCP) progressive enhancement to all public-facing forms. WebMCP (Chrome 145+, W3C incubation) lets AI agents discover and invoke HTML forms as tools. Zero impact on regular users — attributes are invisible on unsupported browsers.

**Declarative API (HTML/Astro forms)** — added `toolname`, `tooldescription`, and `toolparamdescription` attributes:

- `src/components/home/HomeSignup.astro` — `#nl-email-form` (`subscribe-to-spice-list`) + `#nl-phone-form` (`add-phone-to-spice-list`)
- `src/components/home/HomeShows.astro` — `#city-form` (`request-show-in-my-city`)
- `src/components/NotifyModal.astro` — `#notify-form` (`subscribe-to-ticket-drop-alerts`) + `#notify-phone-form` (`add-phone-to-ticket-alerts`)
- `src/pages/cities/[slug].astro` — `#waitlist-form` (`join-city-show-waitlist`), `#city-notify-email-form` (`subscribe-to-city-show-alerts`), `#city-notify-phone-form` (`add-phone-to-city-show-alerts`)
- `src/pages/index.astro` — `#popup-email-form` (`subscribe-via-homepage-popup`) + `#popup-phone-form` (`add-phone-via-homepage-popup`)

**Imperative API (React island):**

- `src/components/ApplyPage.tsx` — registers `submit-contestant-application` tool in a `useEffect` via `navigator.modelContext.registerTool()`. Full inputSchema covers applicationType, fullName, age, gender, sexualOrientation, city, instagram. Cleans up with `tool.unregister()` on unmount. Feature-detects `modelContext` in navigator — no-op on unsupported browsers.

**Skipped:** Admin login — internal-only, no AI agent exposure needed.

### Files modified

- `src/components/home/HomeSignup.astro`
- `src/components/home/HomeShows.astro`
- `src/components/NotifyModal.astro`
- `src/pages/cities/[slug].astro`
- `src/pages/index.astro`
- `src/components/ApplyPage.tsx`

### Decisions + trade-offs

- Declarative `toolname`/`tooldescription` on `<form>` elements lets the browser build JSON Schema automatically from input types and `required` constraints
- `toolparamdescription` on individual inputs gives AI agents context for what value to provide
- Imperative API used for the React apply form (client island, no traditional `form action`) — `useEffect` + feature detection is the correct pattern
- `NavWithMC` local type avoids `any` while typing the draft browser API that has no official TypeScript declarations

---

## fix: exclude .stryker-tmp from ESLint (2026-04-09)

### What changed

`eslint.config.js` — added `.stryker-tmp` to `globalIgnores`. Stryker mutation testing creates sandboxes in `.stryker-tmp/` that include auto-generated files with `@ts-nocheck`, `any` types, and `var` declarations. ESLint was picking these up and failing `npm run lint` with ~100 false-positive errors in test sandbox files that are already in `.gitignore`.

### Files modified

- `eslint.config.js`

### Decisions

- `.stryker-tmp` is already in `.gitignore` — it should have been in `globalIgnores` from the start. This is the correct fix rather than adding `// eslint-disable` to generated files we don't control.

---

## feat: AI/LLM discoverability — llms.txt, AEO schema, sitemap optimization (2026-04-09)

### What changed

Full AEO (Answer Engine Optimization) pass: gave AI crawlers, LLMs, and RAG systems everything they need to understand and cite Garam Masala Dating accurately.

**robots.txt — AI crawler permissions:**

- Added 6 missing AI crawlers: `OAI-SearchBot`, `Applebot-Extended`, `CCBot`, `Meta-ExternalAgent`, `cohere-ai` (all `Allow: /`), `Bytespider` (`Disallow: /` — low-quality scraper)
- Added `Sitemap: https://garammasaladating.com/sitemap-index.xml` and `Sitemap: https://garammasaladating.com/llms.txt` entries

**llms.txt and llms-full.txt — dynamic Astro endpoints:**

- `src/pages/llms.txt.ts` — concise AI index, generated at build time from data files. Includes upcoming shows (live from `events.ts`), active city pages, FAQ short answers (HTML-stripped), 20 most-recent journal titles, all tips post titles, and stats
- `src/pages/llms-full.txt.ts` — comprehensive content dump for large-context AI systems. Includes full FAQ long answers, complete host bios, all experience steps, upcoming + past shows with venue details, active city pages with body paragraphs, all 3 tips posts in full body text, 12 most-recent journal posts in full body text + FAQs, remaining journal posts as title + excerpt, press, and all socials
- Both files regenerate on every deploy from `src/data/` — no manual maintenance
- Static `public/llms.txt` and `public/llms-full.txt` removed (replaced by endpoints)

**Speakable JSON-LD — voice assistant targeting:**

- `src/pages/faq.astro` — added `WebPage` + `SpeakableSpecification` with `cssSelector: [".faq-answer-text"]`. Targets actual DOM class on FAQ answer paragraphs
- `src/pages/index.astro` — added `WebPage` + `SpeakableSpecification` with `cssSelector: [".faq-answer-summary", ".faq-answer-detail"]`. Targets HomeFAQ answer classes. Tells Google Assistant, Siri, Alexa which text to read when answering "what is Garam Masala Dating?"

**Sitemap priority + lastmod:**

- `astro.config.mjs` — added `serialize` callback to `@astrojs/sitemap` integration
- Priority: homepage `1.0` → tickets/apply/faq/hosts `0.8` → content indexes `0.7` → journal/tips posts `0.6` → default `0.5` → city pages `0.4`
- `lastmod`: journal posts use `dateModified` from post data; tips posts use `dateModified` from post data; all other pages use build timestamp
- Imports `journalPostsPublished` and `tipPosts` at config load time to build a URL→Date map

**Strategy documentation:**

- `seo-article-strategy.md` — added Category 9 (AEO) covering: how AI systems discover content, why `llms.txt` accelerates entity recognition, implementation status table, content requirements for `llms-full.txt`, the "garam masala" disambiguation problem, and an AEO query target table with 7 high-priority queries
- `ENHANCEMENTS.md` — marked `llms.txt` as done, added AEO context to the IMDb/Wikidata entity recognition items, explained the remaining gap (Wikidata = most important unfinished AEO item)

### Files created

- `src/pages/llms.txt.ts`
- `src/pages/llms-full.txt.ts`

### Files modified

- `public/robots.txt`
- `src/pages/faq.astro`
- `src/pages/index.astro`
- `astro.config.mjs`
- `seo-article-strategy.md`
- `ENHANCEMENTS.md`

### Files deleted

- `public/llms.txt` (replaced by endpoint)
- `public/llms-full.txt` (replaced by endpoint)

### Decisions + trade-offs

- Used real CSS class names for Speakable selectors (`.faq-answer-text`, `.faq-answer-summary`, `.faq-answer-detail`) instead of adding new wrapper classes — Speakable silently ignores selectors that match nothing, making wrong class names a silent failure
- `llms-full.txt` includes full body text for top 12 published journal posts and falls back to title + excerpt for the rest — balances comprehensiveness with the 100KB size target
- Importing TypeScript data files directly in `astro.config.mjs` works because Astro's config is processed through Vite, which handles TypeScript natively

---

## fix: address CodeRabbit PR #13 review comments (2026-04-09)

### What changed

Worked through all 16 unresolved CodeRabbit threads on the cleanup PR. 13 fixed, 2 dismissed (already handled or intentional), 1 dismissed with explanation.

**Security (generate-contestant-link.ts):**

- Wrapped `request.json()` in try/catch — returns 400 on malformed JSON instead of 500
- Replaced `Host` header URL construction with `import.meta.env.SITE` to prevent host-header spoofing

**Lead attribution (leadAttribution.ts):**

- Moved `GEO_FETCHED_KEY` write to after the successful geo API response — previously set before the fetch, which permanently blocked retries on network failures
- Note: `geoLatitude`/`geoLongitude` are intentionally kept (geo enrichment is a deliberate product feature)

**SSR safety (useApplyForm.ts):**

- Added `typeof window !== 'undefined'` guards before `window.history`, `window.location.search`, and `window.location.pathname` accesses to prevent ReferenceError during SSG pre-render

**Accessibility:**

- `aria-hidden="true"` added to all decorative SVG close icons (HomeShows, LegalModal, cities/[slug], index)
- `aria-hidden="true"` added to all decorative arrow SVGs in city CTA buttons
- `required` added to city name input in HomeShows request form
- `loading="lazy"` added to hero background image in cities/[slug].astro
- `aria-describedby` linked to existing error elements on waitlist and notify form inputs

**Config:**

- Separated ESLint and Prettier lint-staged patterns — ESLint only runs on TS/JS files (no Astro plugin configured), Prettier covers all source files including `.astro`

**Typo:**

- Fixed "Intructions for:" → "Instructions for:" in `ContestantPrepPage.tsx` and its test

### Files affected

- `src/pages/api/generate-contestant-link.ts`
- `src/lib/leadAttribution.ts` + `.test.ts`
- `src/components/apply/useApplyForm.ts`
- `src/components/home/HomeShows.astro`
- `src/components/LegalModal.astro`
- `src/pages/index.astro`
- `src/pages/cities/[slug].astro`
- `src/components/ContestantPrepPage.tsx` + `.test.tsx`
- `package.json`

### Decisions

- `geoLatitude`/`geoLongitude` kept: intentionally added for Firebase lead enrichment
- `client:load` on apply.astro kept: SSR guards added to the hook instead
- "Close" aria-label and "Last updated:" prefix not moved to data layer: generic UI chrome, not content

## fix: codebase audit — verifyToken env var, prerender flags, dead code cleanup (2026-04-09)

### What changed

Deep-dive codebase audit with targeted non-breaking fixes.

**Bug fix — generate-contestant-link was broken:**

- `src/lib/verifyToken.ts` used `process.env.VITE_FIREBASE_PROJECT_ID` which doesn't exist in `.env.local`. Changed to `import.meta.env.PUBLIC_FIREBASE_PROJECT_ID` to match the rest of the codebase. This was causing the admin contestant link endpoint to silently reject all requests.

**Missing prerender flags on API routes:**

- Added `export const prerender = false;` to `city-search.ts`, `contestant-prep-auth.ts`, `notify-application.ts`, `generate-contestant-link.ts`. Without this, the GET endpoint (`city-search`) was being prerendered as static JSON at build time.

**Dead code removal:**

- Deleted `src/lib/citySearchShared.ts` — identical duplicate of functions in `citySearch.ts`, only imported in tests. Updated test imports to use `citySearch.ts` and exported `normalize()`.
- Moved `src/pages/api/city-search.test.ts` to `test/` — Astro was treating it as a page route, breaking builds.

**Code quality:**

- Replaced `StylesConfig<any>` with proper `BaseStyles` type in `reactSelectStyles.ts`
- Added `console.error` to silent `.catch(() => {})` blocks in `useApplyForm.ts` and `leadAttribution.ts` for observability

**Logged for later:**

- 3 security issues added to BUGS.md (Firestore unauthenticated writes, no input validation on POST routes, leads phone update rule)
- 10 enhancement items added to ENHANCEMENTS.md (large components, hardcoded colors, media queries, !important, error tracking, eslint security plugin, etc.)

### Files affected

- `src/lib/verifyToken.ts` — env var fix
- `src/lib/verifyToken.test.ts` — updated test env var references
- `src/pages/api/city-search.ts` — prerender flag
- `src/pages/api/contestant-prep-auth.ts` — prerender flag
- `src/pages/api/notify-application.ts` — prerender flag
- `src/pages/api/generate-contestant-link.ts` — prerender flag
- `src/lib/citySearch.ts` — exported `normalize()`
- `src/lib/citySearchShared.ts` — deleted
- `src/lib/citySearchShared.test.ts` — updated imports
- `test/city-search.test.ts` — moved from `src/pages/api/`
- `src/utils/reactSelectStyles.ts` — removed `any` type
- `src/components/apply/useApplyForm.ts` — error logging
- `src/lib/leadAttribution.ts` — error logging
- `BUGS.md` — 3 new security entries
- `ENHANCEMENTS.md` — 10 new enhancement entries

### Decisions

- Only implemented non-breaking changes that won't affect UI or functionality
- Security issues (Firestore rules, input validation, CSP) logged in BUGS.md for separate review since they could affect form submission behavior
- Component refactoring logged in ENHANCEMENTS.md since it's larger-scope work

## feat: PostHog full free tier integration + Firebase geo metadata (2026-04-09)

### What changed

Enabled every free PostHog feature and added comprehensive click tracking across the site. Fixed missing geolocation metadata on all Firebase lead documents.

**PostHog features enabled:**

- Session replay (5K recordings/month) with PII masking on all email/phone inputs
- Heatmaps (click maps, scroll depth, rage click detection)
- Dead click detection (tappable-looking elements that aren't interactive)
- Pageleave tracking (time-on-page for every pageview)
- Web Vitals capture (LCP, CLS, FCP, INP)
- Autocapture with copied text detection
- Admin/contestant-prep pages excluded from tracking

**Click tracking added:**

- `cta_clicked` events on all CTAs (Get Tickets, Apply, Notify Me, Request City) with section context
- `nav_clicked` events on navigation pills (HomeNav + PageNav)
- `outbound_link_clicked` for all external links (Eventbrite, social, press) with domain classification
- `faq_opened` tracking which FAQ questions users expand
- `video_played` when YouTube facade is clicked
- `apply_form_started` for apply form funnel (started → submitted)
- Centralized via delegated `[data-ph-capture]` listener in BaseLayout (fires to both PostHog + GTM)

**Firebase geo metadata fix:**

- New `/api/geo` endpoint reads Vercel's IP geolocation headers
- `leadAttribution.ts` fetches + caches geo data in sessionStorage on page load
- All Firebase lead documents now automatically include `geoCity`, `geoRegion`, `geoCountry`, `geoLatitude`, `geoLongitude`, `geoTimezone`
- Zero changes needed in individual form handlers — attribution pipeline handles it

### Files changed

- `src/pages/api/geo.ts` — NEW (Vercel geo headers endpoint)
- `src/lib/leadAttribution.ts` — added geo fields, fetch + cache logic
- `src/components/posthog.astro` — full PostHog config with all free features
- `src/layouts/BaseLayout.astro` — delegated click + outbound link trackers
- `src/components/home/HomeHero.astro` — CTA tracking attributes
- `src/components/home/HomeNav.astro` — nav tracking attributes
- `src/components/layout/PageNav.astro` — nav tracking attributes
- `src/components/home/HomeExperience.astro` — CTA tracking attributes
- `src/components/home/HomeFAQ.astro` — CTA attributes + faq_opened tracking
- `src/components/home/HomeShows.astro` — show card tracking + ph-mask on city-email
- `src/components/home/HomeVideo.astro` — video_played tracking
- `src/pages/tickets.astro` — ticket card tracking attributes
- `src/pages/links.astro` — primary CTA tracking attribute
- `src/components/apply/useApplyForm.ts` — apply_form_started event
- `src/pages/index.astro` — ph-mask on popup inputs
- `src/components/home/HomeSignup.astro` — ph-mask on newsletter inputs
- `src/components/NotifyModal.astro` — ph-mask on notify inputs
- `src/pages/cities/[slug].astro` — ph-mask on waitlist/city inputs

### Decisions

- Used `data-ph-capture` data attributes + a single delegated listener instead of scattering `posthog.capture()` calls across every component. Centralized, maintainable, and fires to both PostHog AND GTM via existing `trackLeadEvent()`.
- `person_profiles: 'identified_only'` conserves event quota by only creating person profiles when `identifyLead()` is called (email submission), not for every anonymous visitor.
- Geo data fetched once per session via `/api/geo` (Vercel edge headers), cached in sessionStorage. Non-blocking fire-and-forget fetch so it doesn't delay page load.
- `.ph-mask` class on PII inputs ensures session replay masks email/phone values.

## test: kill surviving mutants + city-search API tests (2026-04-09)

### What changed

Added ~54 targeted tests to kill specific surviving Stryker mutants across 9 existing test files, plus a new 11-test suite for the `src/pages/api/city-search.ts` API endpoint (previously 0% coverage).

Key mutant-killing patterns:

- **Operator boundaries**: exact city (1000) vs label (950) score hierarchy, descending vs ascending sort assertions, `>=` vs `>` boundary tests
- **String literals**: exact offset values ("-04:00", "-05:00"), exact error messages, Content-Type headers
- **Conditional branches**: isSelected precedence over isFocused in react-select, shouldLoad=false blocks fetch, pathname fallback to "/"
- **Return values**: `null` vs `undefined` for type checks, empty string UTM skipping, number type exclusion for posthogDistinctId

### Files changed

- 9 existing test files edited with targeted additions
- `src/pages/api/city-search.test.ts` — NEW (11 tests)

## test: comprehensive mutation-resistant tests for lib/, utils/, hooks/ (2026-04-08)

### What changed

Added 12 new test files and extended 3 existing test files to dramatically improve mutation testing coverage. Total: ~160 new tests covering every exported function in src/lib/, src/utils/, and src/hooks/.

**New test files:**

- `src/lib/phone.test.ts` — 17 tests covering all 5 branches with boundary values
- `src/lib/constants.test.ts` — 3 tests for constant values
- `src/lib/citySearchShared.test.ts` — 23 tests for normalize, search, resolve, scoring
- `src/lib/analytics.test.ts` — 13 tests for trackLeadEvent + identifyLead with window mock
- `src/lib/leadAttribution.test.ts` — 19 tests for bootstrap + build with sessionStorage/UTM
- `src/lib/citySearch.test.ts` — 14 tests for loadCityOptions caching + search/resolve
- `src/utils/breadcrumbs.test.ts` — 8 tests for JSON-LD schema generation
- `src/utils/locationDisplay.test.ts` — 3 tests for formatLocation branches
- `src/utils/eventDate.test.ts` — 15 tests for isEventPast guards + year heuristic + msUntilMidnight
- `src/utils/timezone.test.ts` — 8 tests for nyOffset EDT/EST/DST boundaries
- `src/utils/eventSchema.test.ts` — 19 tests for buildEventSchemas filtering + defaults + conditionals
- `src/hooks/useCitySearch.test.ts` — 10 tests for debounce, fetch, error, retry

**Extended test files:**

- `src/lib/verifyToken.test.ts` — +2 tests for cache behavior + issuer/audience verification
- `src/hooks/useGeoData.test.ts` — +4 tests for shouldLoad=false, retry, failed state
- `src/utils/reactSelectStyles.test.ts` — +22 tests for option state branches, exact color/padding values

### Decisions

- Used real timers (not fake) for useCitySearch to avoid waitFor/fakeTimer deadlock
- Used vi.resetModules() + dynamic import for citySearch.test.ts to reset module-level cache
- Mocked country-state-city, @/data/cities, @/utils/timezone, window.posthog, sessionStorage
- Cast minimal objects as Application type rather than mocking firebase/firestore

## Production cleanup + revenue infrastructure (2026-04-08)

**PostHog distinct ID fix** — Apply form now calls `identifyLead()` with Instagram handle before `trackLeadEvent('apply_submitted')`. Previously applicants stayed permanently anonymous in PostHog. Also added GTM dataLayer identification.
**Image reorganization** — Restructured `public/images/` from 19 loose files into organized subfolders: `hero/`, `hosts/`, `promo/`, `journal/`. Deleted redundant `hosts.JPG` (315KB, already had webp+avif). Updated all 15 source files with new paths.
**Unified modal system** — Created `ui/Modal.astro` (shared dialog chrome) and `LeadCaptureModal.astro` (reusable email→phone→success flow with configurable copy via props). Supports multiple instances per page, city mode, `data-open-modal` triggers.
**Email capture on every page** — Added `SpiceListSection.astro` above footer on all pages via BaseLayout. Added "Get on the List" as primary CTA on links page, "Don't see your city?" section on tickets page, inline "See [host] live" CTAs on hosts page, mid-article CTA banner on journal pages.
**Schema upgrades** — Event→ComedyEvent with performer, doorTime, maximumAttendeeCapacity. FAQPage schema on homepage. alternateName on Organization for entity disambiguation.
**AI discoverability** — Created `/llms.txt`. Updated `robots.txt` with 8 missing AI crawlers (OAI-SearchBot, Claude-SearchBot, Applebot-Extended, DuckAssistBot, Amazonbot, cohere-ai, meta-externalagent, Bytespider). Added `<link rel="alternate">` for llms.txt.
**CSS cleanup** — Replaced 13 hardcoded hex colors in ApplyPage.module.css with CSS variables. Added `--apply-brown`, `--border-light`, `--hover-subtle` tokens.
**Housekeeping** — Created `.env.example`. Merged `ENHANCEMENT.md` into `ENHANCEMENTS.md`. Created 1,307-line `ROADMAP.md` with full growth plan, research, and actionable roadmap.

- `src/components/apply/useApplyForm.ts`, `src/lib/analytics.ts` — PostHog fix
- `public/images/` — reorganized into subfolders (21 files moved)
- `src/components/ui/Modal.astro`, `src/components/LeadCaptureModal.astro`, `src/components/SpiceListSection.astro` — new
- `src/layouts/BaseLayout.astro` — SpiceListSection, llms.txt link
- `src/pages/links.astro`, `tickets.astro`, `hosts.astro`, `journal/[slug].astro` — email capture CTAs
- `src/utils/eventSchema.ts` — ComedyEvent schema
- `src/pages/index.astro` — FAQPage schema, alternateName
- `public/llms.txt`, `public/robots.txt` — AI discoverability
- `src/index.css`, `src/components/ApplyPage.module.css` — CSS variables
- `.env.example`, `ROADMAP.md`, `ENHANCEMENTS.md` — docs

## fix: phone accepts international numbers, apply form analytics, code cleanup (2026-04-08)

### What changed

**Phone handling rewritten** — replaced `normalizeUsPhone` (US-only, rejected everything else) with `cleanPhone` in `src/lib/phone.ts`. US 10-digit numbers auto-format to `+1XXXXXXXXXX`. International numbers with `+` prefix are stored with digits cleaned. Anything with 7+ digits is accepted. Nobody gets blocked. Error message softened to "Please enter a valid phone number." Placeholder updated from `+1 (555) 123-4567` to `(555) 123-4567` and aria-label from "Phone number (include country code)" to "Phone number" across all 4 forms.

**Apply form analytics** — added `trackLeadEvent('apply_submitted')` with `applicationType`, `city`, `country`, and full lead attribution to `useApplyForm.ts`. This was the only form without any PostHog/GTM tracking.

**Bug fixes:**

- `src/pages/cities/[slug].astro` — fixed try/catch indentation where `try` was nested inside `if (submitBtn)` but `catch` was at a different scope level
- `src/components/home/HomeSignup.astro` — removed `console.error` left in catch block (violates project rule)

**ENHANCEMENT.md** — added "Later Later" section with note on international phone input with country selector (packages like `react-phone-number-input`) for when we actually have international texting services.

### Files changed

- `src/lib/phone.ts` — rewritten (`normalizeUsPhone` → `cleanPhone`)
- `src/components/NotifyModal.astro` — import, placeholder, aria-label, error message
- `src/components/home/HomeSignup.astro` — import, placeholder, aria-label, error message, removed console.error
- `src/pages/index.astro` — import, placeholder, aria-label, error message
- `src/pages/cities/[slug].astro` — import, placeholder, aria-label, error message, try/catch indent fix
- `src/components/apply/useApplyForm.ts` — added analytics tracking on submit
- `ENHANCEMENT.md` — added Later Later section

---

## feat: redesign all email forms — first name, phone step, proper error handling (2026-04-07)

### What changed

**All four sign-up/notify forms** now share a consistent two-step flow with proper error handling, CLS prevention, and international phone support.

**Files affected:** `src/components/home/HomeSignup.astro`, `src/pages/index.astro` (popup), `src/pages/cities/[slug].astro` (city notify), `src/components/NotifyModal.astro`

**What changed in each:**

- Added first name input to step 1 (all forms previously only asked for email)
- Step 1 writes `{ firstName, email, source, createdAt }` to Firestore and stores `DocumentReference`
- Step 2 is an optional phone number step — uses `updateDoc(docRef, { phone })` to update the same doc (fallback: `addDoc` with full data if ref lost)
- Success state is only shown **after confirmed Firestore resolve** — never optimistically
- Network errors show inline error messages; skip button remains available on phone step failure
- Phone validation: strip autocorrect noise first (`replace(/[\s\-().]/g, '')`), then validate `/^\+\d{7,15}$/`; E.164 format required (+1...)
- CLS fix: steps wrapped in container with `min-height` (220–260px) so step 1→2 swap doesn't shift content below

**ENHANCEMENT.md:** Added full-site CLS audit documenting 13 instances (7 HIGH, 4 MEDIUM, 2 LOW) with specific files, triggers, and recommended fixes.

---

## fix: restore custom cursor, revert CodeRabbit padding regressions, fix shader pink (2026-04-07)

### What changed

**BaseLayout.astro:** Restored custom cursor (desktop-only, `pointer: fine` guard, `prefers-reduced-motion` accessibility guard). CodeRabbit had removed it in commit 7d30c7e. Cursor divs, JS animation loop, dark-section detection, and hover scale all restored. Added dialog observer so cursor moves inside `<dialog>` when modal is open.

**shader-app.js:** Removed `fluid = mix(fluid, vec3(1.0), 0.3)` — this line was mixing 30% white into all fluid colors, turning the DC2626 red pink/washed out.

**Section padding reverted** (CodeRabbit had increased all of these):

- `HomeStats.astro` desktop: `120px 48px` → `100px 48px`
- `HomeShows.astro` desktop: `80px 36px` → `75px 36px`
- `HomeShows.astro` mobile: `56px 16px` → `55px 16px`
- `HomePress.astro` desktop: `56px 48px` → `48px 48px`
- `HomePress.astro` mobile: `40px 20px` → `36px 20px`

**HomeSignup.astro:** Fixed `.spicelist-form button:hover` to use `white` background (was incorrectly changed to `charcoal/black`).

**CLAUDE.md:** Added "Aesthetic choices — intentional, never revert" section documenting custom cursor, all padding/margin/gap values, color hex values, section backgrounds, font sizes/spacing, and the $2k WebGL shader. Rule: CodeRabbit comments on these must be dismissed with "intentional design choice".

### Files changed

- `src/layouts/BaseLayout.astro`
- `public/js/shader-app.js`
- `src/components/home/HomeStats.astro`
- `src/components/home/HomeShows.astro`
- `src/components/home/HomePress.astro`
- `src/components/home/HomeSignup.astro` (hover fix)
- `CLAUDE.md`

---

## fix: revert shader logo, fix Firebase Auth CSP, Instagram post-load (2026-04-07)

### What changed

**shader-app.js:** Reverted `img.src` from `/images/logo.svg` back to the blank 1×1 SVG data URI. The CodeRabbit commit (7d30c7e) had replaced the placeholder with the real logo, causing it to appear as a white watermark in the hero background and making the fluid animation look washed out/pink. The blank SVG restores the pure red/yellow fluid look. The `maskDirty` performance improvement (don't upload texture every RAF frame) is preserved.

**vercel.json:** Added `https://identitytoolkit.googleapis.com` and `https://securetoken.googleapis.com` to `connect-src`. These are required for `signInAnonymously()` (Firebase Auth). Missing them caused the apply form to fail silently in production — the form appeared to submit but no data reached Firestore.

**HomeVideo.astro:** Instagram `embed.js` now loads via `requestIdleCallback` after `window.load` instead of waiting for scroll intersection. This means embeds are populated before the user scrolls to the reels section. LCP is unaffected because the load is deferred until after `window.load`.

### Files changed

- `public/js/shader-app.js`
- `vercel.json`
- `src/components/home/HomeVideo.astro`

## fix: address all remaining CodeRabbit PR #11 review comments (2026-04-07)

### What changed

Resolved all 15 unresolved CodeRabbit review threads on PR #11 (13 fixed, 2 dismissed).

**Fixes:**

- **scripts/optimize-images.js:** Missing source images now fail the run with non-zero exit instead of silently succeeding under VERBOSE-only logging.
- **ApplicantModal.tsx:** Guarded `showModal()` against already-open dialogs and jsdom environments. Added `aria-labelledby` linking dialog to applicant name heading. Made photo preview keyboard-accessible with `role="button"`, `tabIndex`, and Enter/Space handling.
- **ApplicantModal.module.css:** Replaced hardcoded `32px` and `rgba(0,0,0,0.5)` with new `--dialog-gutter` and `--backdrop` CSS tokens in `:root`.
- **useApplyForm.ts:** Fixed age validation gap where non-numeric input (`"abc"`) passed validation because `NaN < 18` is `false`.
- **ApplyPage.module.css:** Renamed `@keyframes toastIn` to `toast-in` for stylelint kebab-case. Added 48px touch targets to `.termsLink` and `.toastDismiss`. Replaced undefined `var(--font-heading)` with `var(--font-playfair)`.
- **HomeVideo.astro:** Added unique `aria-label` per Instagram embed link. Added guard for missing `data-youtube-id`.
- **PageNav.astro:** Initialized scroll state on page load (previously only updated after first scroll event).
- **posthog.astro:** Removed invalid `defaults: '2026-01-30'` PostHog init option.
- **index.css:** Added `--dialog-gutter: 16px` and `--backdrop: rgba(0,0,0,0.5)` tokens to `:root`.

**Dismissed:**

- BaseLayout.astro custom cursor — already removed in commit 7d30c7e.
- organize-images.js `import.meta.dirname` — package.json already requires `>=20.11.0`.

**Files affected:** `scripts/optimize-images.js`, `src/index.css`, `src/components/admin/ApplicantModal.tsx`, `src/components/admin/ApplicantModal.module.css`, `src/components/apply/useApplyForm.ts`, `src/components/ApplyPage.module.css`, `src/components/home/HomeVideo.astro`, `src/components/layout/PageNav.astro`, `src/components/posthog.astro`

## perf: YouTube facade + lazy-load Instagram embed.js on scroll (2026-04-07)

### What changed

- **YouTube:** restored facade pattern (thumbnail → iframe on click). Uses the real YouTube play button SVG instead of a text ▶ character. iframe only loads when tapped/clicked — saves ~600KB on page load.
- **Instagram:** `embed.js` (200KB) now deferred via Intersection Observer — only injected into the DOM when the reels row scrolls within 200px of the viewport. On bounce/quick visits, it may never load at all.

**Files affected:** `src/components/home/HomeVideo.astro`

## fix: popup email error feedback + HomeVideo background distinction (2026-04-07)

### What changed

- `src/pages/index.astro`: popup email form catch block was silently swallowing all errors. Added `#popup-email-error` element to markup, wired it in the catch block, added `.popup-error` style.
- `src/components/home/HomeVideo.astro`: changed background from `var(--off-white)` to `white` so the "See What You're Missing" section is visually distinct from the Creators section above it (both were `#FFF8F0`).

## feat: real YouTube iframe + Instagram embeds with fallbacks (2026-04-07)

### What changed

Replaced facade/link pattern with real embeds throughout, with proper fallbacks.

**YouTube:** switched from click-to-load facade back to always-visible `<iframe>`. Fallback link (thumbnail + play icon) sits behind the iframe via `z-index`; visible only if the iframe fails to load.

**Instagram:** `blockquote.instagram-media` embeds with `embed.js`. The `<a>` inside each blockquote is the native Instagram fallback if the script doesn't execute.

**Files affected:** `src/components/home/HomeVideo.astro`

## feat: restore Instagram reel embeds + fix CSP for YouTube, Instagram, pixels (2026-04-07)

### What changed

Restored Instagram blockquote embeds (removed in previous session for perf) and fixed all CSP violations blocking video/embed content.

**HomeVideo.astro:** reverted Instagram reels from link buttons back to `blockquote.instagram-media` embeds with `embed.js` script. Removed dead `.reel-link` CSS, added `.reel-embed` centering styles.

**vercel.json CSP additions:**

- `script-src`: `https://www.instagram.com` (embed.js), TikTok, Twitter pixels
- `frame-src`: `https://www.instagram.com`, `https://www.youtube-nocookie.com`, `https://vercel.live`
- `img-src`: `https://i.ytimg.com`, `https://www.instagram.com`, `https://*.cdninstagram.com`, `https://*.fbcdn.net`
- `connect-src`: `https://us-assets.i.posthog.com`, TikTok, Instagram

**Files affected:** `src/components/home/HomeVideo.astro`, `vercel.json`

## fix(csp): allow YouTube thumbnails, YouTube player, TikTok, Twitter pixels (2026-04-07)

### What changed

Updated CSP in `vercel.json` to unblock previously broken features:

- `img-src` + `https://i.ytimg.com` — YouTube thumbnail was being blocked
- `frame-src` + `https://www.youtube-nocookie.com` — YouTube player iframe was blocked on click
- `frame-src` + `https://vercel.live` — Vercel dev toolbar was blocked
- `script-src` + `https://analytics.tiktok.com` + `https://static.ads-twitter.com` — GTM-injected pixels were blocked
- `connect-src` + `https://us-assets.i.posthog.com` + `https://analytics.tiktok.com` — PostHog source maps and TikTok network requests blocked

**Files affected:** `vercel.json`

## fix: CodeRabbit PR #11 review — a11y, error handling, touch targets, data (2026-04-07)

### What changed

Two atomic commits addressing all actionable CodeRabbit review comments on PR #11.

**Touch targets (48px minimum)**

- `index.astro` popup: close/dismiss/skip buttons from 4px → full 48px hit area
- `HomeNav.astro`: logo link gets `min-height: var(--touch-target)`
- `PageNav.astro`: added `:focus-visible` outline to pill links
- `HomeFooter.astro`: desktop social icons 32px → 48px
- `cities/index.astro`: region nav jump links min-height 48px
- `cities/[slug].astro`: modal close button and "Maybe later" skip button both 48px

**Contrast / ARIA**

- `HomeCreators.astro`: subtitle opacity 0.5 → 0.7; bio text 0.6 → 0.75 (WCAG AA)
- `404.astro`: canvas gets `aria-hidden="true"`; footer legal links get contrast override

**Error handling**

- `HomeSignup.astro`: email step shows inline error on Firestore failure; no longer silently advances
- `cities/[slug].astro`: waitlist modal only flips to success after Firestore write succeeds
- `HomeShows.astro`: Request City modal resets to form state before each open

**Data integrity**

- `index.astro`: popup email step stores `DocumentReference`; phone step calls `updateDoc` (no duplicate subscriber doc); localStorage key only set after successful write
- `events.ts`: TBA entries get `tagline: 'Coming soon'` to prevent false "On sale now" label

**Styling**

- `links.astro`: removed `white-space: nowrap` from `.primary-link`; social row wraps on mobile
- `index.css`: `"Nunito"` → `Nunito` (stylelint compliance)

**Files changed:** `src/pages/index.astro`, `src/components/home/HomeSignup.astro`, `src/components/home/HomeNav.astro`, `src/components/home/HomeCreators.astro`, `src/components/home/HomeFooter.astro`, `src/components/home/HomeShows.astro`, `src/components/layout/PageNav.astro`, `src/pages/cities/[slug].astro`, `src/pages/cities/index.astro`, `src/pages/links.astro`, `src/pages/404.astro`, `src/data/events.ts`, `src/index.css`

**Dismissed (already correct):** reveal effect (js-reveal scoping), ErrorBoundary (already CSS module + SOCIAL_URLS), NotifyModal (already has error display), AdminDashboard brand-red-rgb (already 220,38,38), cities/index.ts REGION_ORDER (South Asia present)

**Deferred:** custom cursor (design decision), cross-component subscriber dedup (architectural), tagline in tickets page (feature), shader performance (separate pass)

---

## fix: CodeRabbit PR review fixes — bugs, a11y, performance, code quality (2026-04-07)

### What changed

Four atomic commits addressing CodeRabbit review comments on PR #11.

**Bug fixes**

- `formatTime` in `HomeHero.astro`: midnight (h=0) now correctly formats as "12 AM" instead of "0 AM"
- `HomeShows.astro`: city-request modal success state only shows after `addDoc` resolves (not on error)
- `NotifyModal.astro`: keyboard focus moves to `#notify-success` on reveal so users aren't stranded on a hidden submit button
- `canada.ts`: fixed `city=London+ON` → `city=London&state=ON` and `city=St.+John%27s` → `city=St.+John%27s&state=NL` so apply form pre-selection matches the `country-state-city` library
- `useApplyForm.ts`: orphaned photo in Firebase Storage is now deleted if `addDoc` fails after upload succeeds

**Accessibility**

- Marketing consent radios wrapped in `<fieldset>`/`<legend>` — screen readers now announce the question before each Yes/No option
- Terms & Conditions button no longer accidentally toggles the checkbox (added `e.stopPropagation()`)
- Fixed `.consentSection[data-error]` border — `border-color` alone was invisible on a `border:none` base
- `termsAgreeButton` and `termsDismissButton` now have `min-height: var(--touch-target)` (48px)
- `PhotoUploadField`: replaced inline `style={{ display:'none' }}` with CSS class; preview `<img>` now has `loading="lazy"`, `width`, `height`
- `HomeCreators`: avatar images changed to `loading="lazy"` + `decoding="async"`; subtitle and bio contrast bumped to `rgba(26,26,26,0.87)` for WCAG AA

**Performance**

- Created `src/lib/constants.ts` for `YOUTUBE_VIDEO_ID` and `INSTAGRAM_REEL_URLS`
- YouTube video uses facade pattern (thumbnail + play button) — iframe only loads on click, saving ~600KB of blocking resources
- Instagram blockquote embeds + `embed.js` (~200KB) replaced with styled anchor links
- Video section background tokenized: `#fff` → `var(--off-white)`

**Code quality**

- Added `--off-white-rgb: 255, 248, 240` to `:root`; `HomeNav` scrolled background now uses token
- `HomeHero` `.line-accent` color: `#333` → `var(--charcoal)`
- `scripts/organize-images.js`: `console.log` → `console.debug` in verbose helper
- `package.json`: `engines.node` tightened to `>=20.11.0` (required for `import.meta.dirname`)
- `ErrorBoundary`: added `componentDidCatch` for production error logging
- `posthog.astro`: `window._phLoaded` → namespaced `window.__garamAnalytics.posthog`
- `AdminDashboard.test.tsx`: extracted `makeTimestamp()` helper, replaced 130-char inline mock
- `ApplicantModal`: inline `style={{ background, color }}` replaced with CSS custom property `--status-color` + `color-mix()`

### Files affected

`src/components/home/HomeHero.astro`, `src/components/home/HomeShows.astro`, `src/components/NotifyModal.astro`, `src/data/cities/canada.ts`, `src/components/apply/useApplyForm.ts`, `src/components/ApplyPage.tsx`, `src/components/ApplyPage.module.css`, `src/components/apply/PhotoUploadField.tsx`, `src/components/home/HomeCreators.astro`, `src/lib/constants.ts` (new), `src/components/home/HomeVideo.astro`, `src/index.css`, `src/components/home/HomeNav.astro`, `scripts/organize-images.js`, `package.json`, `src/components/ErrorBoundary.tsx`, `src/components/posthog.astro`, `src/components/admin/AdminDashboard.test.tsx`, `src/components/admin/ApplicantModal.tsx`, `src/components/admin/ApplicantModal.module.css`

---

## chore: remove unused shader export dir and gitignore it (2026-04-07)

### What changed

- Removed `surbhi-shader-export 4/` from git tracking — standalone dev artifact not referenced by any page, was deploying as dead weight to Vercel.
- Added `surbhi-shader-export*/` to `.gitignore` to prevent re-tracking.

### Files affected

`.gitignore`

---

## fix(qa): resolve all critical and warning issues from QA pass (2026-04-07)

### What changed

- **F1 — `@astrojs/check` installed**: Added `@astrojs/check` to `devDependencies`. `npm run check` was hanging on an interactive install prompt, breaking any CI pipeline.
- **F2 — `AdminDashboard.tsx` useRef type**: Changed `useRef<ReturnType<typeof setTimeout>>()` to `useRef<ReturnType<typeof setTimeout> | undefined>(undefined)` to satisfy React 19 strict types.
- **W1 — Nav touch targets**: Added `min-height: var(--touch-target)` to `.nav-pill` (HomeNav.astro) and `.page-nav-pill` (PageNav.astro). Both were ~32px on mobile, below the 48px WCAG 2.5.5 requirement.
- **W2 — Lazy-load country-state-city**: `useGeoData` now accepts `shouldLoad: boolean` (default `true`). `useApplyForm` defers loading until the user opens the country dropdown (`onMenuOpen`). The 8.3MB data chunk no longer loads on page mount.
- **W3 — surbhi.png converted to WebP**: 595KB PNG → 25KB WebP (96% reduction). Updated references in HomeCreators.astro, AuthorBio.astro, and hosts.astro.
- **W4 — Instagram embed fallback**: Added `<a href={url}>Watch on Instagram</a>` inside each `<blockquote>` embed so blocked/failed embeds show a working link instead of empty boxes.
- **W5 — Replace hardcoded hex values**: `.experience-left .lead color: #555` → `var(--text-secondary)` (exact match). `.exp-step p color: #777` → `var(--text-tertiary)` (exact match). `.next-show-venue color: #888` → `var(--muted)` (contrast bug fix: #888 was the failing-contrast old value).
- **W6 — Delete dead code**: Removed commented-out coverage configuration from `vitest.config.ts`.
- **Bonus — TypeScript check now 0 errors**: Added `src/env.d.ts` with `@testing-library/jest-dom/vitest` reference. Fixed `TermsModal.tsx` `querySelectorAll<HTMLButtonElement>`. Fixed `useGeoData.test.ts` spread argument pattern. Fixed `AdminDashboard.test.tsx` Timestamp mock.

### Files affected

`package.json`, `package-lock.json`, `src/env.d.ts`, `test/setup.ts`, `vitest.config.ts`, `src/components/admin/AdminDashboard.tsx`, `src/components/admin/AdminDashboard.test.tsx`, `src/components/apply/TermsModal.tsx`, `src/components/apply/useApplyForm.ts`, `src/components/ApplyPage.tsx`, `src/hooks/useGeoData.ts`, `src/hooks/useGeoData.test.ts`, `src/components/home/HomeNav.astro`, `src/components/layout/PageNav.astro`, `src/components/home/HomeCreators.astro`, `src/components/AuthorBio.astro`, `src/pages/hosts.astro`, `src/components/home/HomeVideo.astro`, `src/components/home/HomeExperience.astro`, `src/components/home/HomeHero.astro`, `public/images/surbhi.webp`

### Decisions

The TypeScript errors from `npx tsc --noEmit` were mostly test-infrastructure issues (CSS module types, jest-dom matchers not typed for Vitest) rather than production bugs. The real failures were the missing `@astrojs/check` dependency and the AdminDashboard `useRef` strict-type error. The lazy-load approach for `country-state-city` defers the 8.3MB data chunk until the user actually opens the country dropdown — zero behavior change on the happy path, significant improvement for users who never touch the location fields. The `#888` hex fix in HomeHero is a color change (not just rename) because `#888 on #FFF8F0` was a known failing contrast ratio.

---

## design: taste-review fixes — mobile ticket labels, spacing scale, backdrop, tokens (2026-04-07)

### What changed

- **HomeShows**: Ticket/notify labels now visible on mobile (were `display:none` — a conversion issue). Grid updated to 3-column at all viewports. `shows-proof` opacity 0.4→0.6 and font-size 14→15px. Padding normalized to 56px/80px.
- **HomeTestimonials**: Replaced inline `style` prop for `--quote-color` with `nth-child` CSS selectors (CLAUDE.md compliance). Card backdrop increased from 0.25→0.45 opacity with `backdrop-filter: blur(4px)` for legibility on light image areas.
- **HomeStats**: Removed `-webkit-text-stroke` from h2 and stat numbers (text-shadow already handles legibility; stroke caused jagged edges at large sizes). Desktop padding normalized to 120px.
- **HomePress**: Replaced hardcoded `#FFF0E2` with new `--cream-warm` design token. Padding normalized to 40px/56px.
- **HomeHero**: Replaced generic `bounce` keyframe with asymmetric `scrollHint` — a double-dip spring pattern that reads as intentional rather than template.
- **index.css**: Added `--cream-warm: #FFF0E2` to `:root`.

### Files affected

`src/index.css`, `src/components/home/HomeHero.astro`, `src/components/home/HomePress.astro`, `src/components/home/HomeShows.astro`, `src/components/home/HomeStats.astro`, `src/components/home/HomeTestimonials.astro`

### Decisions

Mobile ticket label was a silent conversion failure — users had no visual feedback distinguishing tap-to-buy from tap-to-notify. The `display:none` was likely left from an early mobile layout iteration. The inline style for `--quote-color` worked technically but violated project standards and made the Astro template harder to reason about. Spacing normalization targets 8px grid multiples (40, 56, 80, 120) to create visual rhythm across sections.

---

## fix: Instagram reels, YouTube embed, FAQ toggle size, hero spacing, section color separation (2026-04-07)

### What changed

- **HomeVideo — Instagram**: Replaced broken `embed/` iframes (Instagram blocked them, showed "photo or video may be broken") with 3 styled "Watch on Instagram" link cards using the Instagram gradient. No external JS, always works, links open the actual reels.
- **HomeVideo — YouTube**: Replaced click-to-load facade (unreliable on mobile, perceived as non-embedded) with a direct `<iframe>` embed. YouTube player renders immediately, user presses play.
- **HomeVideo — background**: Changed from `var(--off-white)` to `#fff` to create visual separation from the HomeCreators section above it (both were identical cream).
- **HomeFAQ — toggle circle**: Increased from 48px to 60px, font-size 18px → 24px. Circle was too small and the +/× looked cramped.
- **HomeHero — spacing**: Reduced hero top padding (80px → 64px mobile, 100px → 80px desktop), hero-content top padding (40px → 8px mobile, 60px → 32px desktop), and tightened margins between eyebrow/h1/sub/next-show. Reduces gap between the fixed nav and the pill badge, and brings the CTA buttons above the fold on mobile.

### Files changed

- `src/components/home/HomeVideo.astro`
- `src/components/home/HomeFAQ.astro`
- `src/components/home/HomeHero.astro`

## Code review fixes — a11y, data integrity, SEO (2026-04-07)

Post-audit code review pass. All findings were verified against current code before fixing.

### What changed

- **Data integrity**: Added `"South Asia"` to `REGION_ORDER` in `cities/index.ts` — cities with `region: "South Asia"` were silently dropped by `citiesByRegion()`. Removed `"lyon"` from Lausanne's `nearbyCities` (no Lyon entry exists).
- **Touch targets**: Standardized from 44px → 48px across `links.astro` (social icons, modal close), `ApplicantModal.module.css` (close button), `ApplyPage.module.css` (back button, type buttons, terms close). CLAUDE.md requires 48px; previous audit used WCAG 2.5.8 minimum of 44px.
- **BUGS.md corrections**: Fixed two contrast ratio errors (`#888` = 3.38:1 not 2.98:1; `#666` = 5.45:1 not 4.14:1 — the `#666` bug was a false positive, already passing AA). Updated touch target references to 48px.
- **NotifyModal**: Submit success now only shown in `try` block; `catch` shows an error message. Submit button disabled during async call. Added `role="dialog" aria-modal="true" aria-labelledby` to `<dialog>`. Added `id` to h2. Focus moves to close button on open; restored to opener on close via dialog `close` event. Success div gets `role="status" aria-live="polite"`. Error paragraph uses `aria-live="assertive"`. Close button touch target: 4px → min 48×48px.
- **ApplyPage — label/input association**: Country/State/City React Select fields now pass `inputId` matching `htmlFor` on the wrapping `FieldGroup`, so screen readers correctly associate labels with the Select's inner input. Removed now-redundant `aria-label` attributes.
- **ApplyPage — terms modal focus management**: Escape closes the modal. Tab/Shift+Tab cycles through the 3 action buttons. Focus moves to close button on open; restored to the Terms link on close.
- **seo-article-strategy.md**: Replaced doorway-page H1 template with guidance requiring unique city-specific H1s.

### Files affected

`src/data/cities/index.ts`, `src/data/cities/europe.ts`, `src/pages/links.astro`, `src/components/admin/ApplicantModal.module.css`, `src/components/ApplyPage.module.css`, `BUGS.md`, `src/components/NotifyModal.astro`, `src/components/ApplyPage.tsx`, `seo-article-strategy.md`

---

## Visual overhaul — CTAs, cursor, pages, photos, cleanup (2026-04-07)

Batch of visual fixes, page improvements, and code cleanup based on direct user feedback.

### What changed

- **Cursor**: turns white on dark/red sections (was invisible on HomeShows/HomeSignup)
- **Hero**: added "Next show" pill with date/city above CTA buttons
- **Experience/FAQ CTAs**: now side by side (flex-row) instead of stacked, Apply text bigger
- **HomeShows**: removed nested div for cleaner alignment, tightened proof line
- **HomeFAQ**: added border-top on first item as visual divider
- **Tickets page**: bumped h1 (32→36px), intro (17→19px), proof (12→14px) font sizes
- **FAQ page**: replaced 2-image hero with higgs-field.webp bg at 6% opacity, tightened padding, bigger question/answer fonts
- **Apply page**: bigger title (clamp 36-48px), removed white card panel (open layout on off-white), red labels, rounder inputs, bigger submit button
- **Hosts page**: moved action shot below bios (important content above fold)
- **Cities pages**: added object-position center 35% to bias toward faces, reduced max-height
- **Journal**: tightened padding across index and article pages, reduced AuthorBio whitespace
- **Images**: deleted hero.jpeg/hero-mobile.jpeg dupes (1.6MB saved), renamed /hf/ → /ai-art/, fixed HomePhotos gallery paths (removed nonexistent /gallery/ prefix), dropped missing dance-off entry
- **Class names**: .ph → .photo, .ph-span → .photo--wide, .mo → .month, .dy → .day

---

## redesign(contestant-prep): simplify layout and unify visual language (2026-04-07)

Complete visual overhaul of the `/contestant-prep` page — the private briefing guide sent to show contestants. The page had two core problems: a `max-width: 560px` container leaving excessive dead space at wider viewports, and six competing visual treatments (yellow text-stroked numbers, italic red numbers, red bullet dots, full card backgrounds, red-tinted callout cards, 40px yellow divider bars) all at the same visual weight making the content hard to scan quickly.

### What changed

- **Layout**: `max-width` 560→720px, desktop horizontal padding 48→64px. On a 1400px screen content fills ~720px instead of ~560px.
- **Section spacing**: Removed all `<Divider />` components (yellow 40px horizontal bars). Replaced with `margin-top: 48px` via a `.section` wrapper class — cleaner vertical rhythm.
- **Golden Rules**: Removed yellow text-stroke from numbers (replaced with plain bold red). Added yellow left-border accent to each rule card. Section header is now the primary/dominant heading (`clamp(22px, 5vw, 28px)` weight-900) to establish hierarchy.
- **Questions**: Body font bumped 15→16px, color lightened to `--charcoal` (was `--text-light`), row gap 10→14px for breathing room.
- **Come Prepared**: Replaced white card + red bullet dot pattern with simple ✓ checklist rows — less visual noise, same information.
- **Day Of**: Merged "What to Wear" and "Bring Friends" (two identical-looking single-paragraph sections) into one "Day Of" section with a dash-list. Eliminates a redundant section header.
- **Arrival times**: Added `border-top: 4px solid var(--electric-yellow)` accent to time cards.
- **Notes (Guys/Girls)**: Replaced red-tinted background callout cards with left-border note style (`border-left: 4px solid var(--brand-red)`, no background). Both notes share one `.section` wrapper.
- **Unused imports**: Removed `Clock`, `Users`, `Shirt` from Lucide import.

### Files changed

- `src/components/ContestantPrepPage.tsx`
- `src/components/ContestantPrepPage.module.css`

### Decisions

Chose wider column over tabs — contestants read this linearly before going on stage, not as reference during. Tabs would add interaction complexity for no real benefit. Unified visual language (one accent color per element type, one size treatment per hierarchy level) rather than adding more variety.

## Accessibility and security bug fixes (2026-04-07)

Resolved 9 open bugs from BUGS.md — all were accessibility or security issues that didn't require external services.

### What changed

- **`cors.json`**: Restricted Firebase Storage CORS from wildcard origin to `garammasaladating.com` only. Removed DELETE, POST, HEAD methods (was allowing all methods on all origins).
- **`src/index.css`**: Fixed WCAG AA color contrast failures. `--muted` updated from `#888` (2.98:1) to `#6b6b6b` (5.06:1). `--text-light` updated from `#666` (4.14:1) to `#595959` (6.65:1). Added global `:focus-visible` ring for keyboard navigation.
- **`src/components/ApplyPage.module.css`**, **`AdminLogin.module.css`**, **`ApplicantModal.module.css`**: Removed `outline: none` from 4 CSS rules that were suppressing keyboard focus indicators with no replacement.
- **`src/pages/links.astro`**: Social icons enlarged from 40×40px to 44×44px (WCAG 2.5.8). Modal close button padding increased to meet 44×44px minimum.
- **`src/components/admin/ApplicantModal.module.css`**: Close button `min-width/height: 44px` added. Converted overlay+modal div structure to native `<dialog>::backdrop` pattern.
- **`src/components/admin/ApplicantModal.tsx`**: Replaced custom `<div>` overlay with native `<dialog>` element using `.showModal()`. Provides built-in focus trap, `aria-modal` semantics, and scroll lock. Escape key now uses `cancel` event instead of window keydown listener.
- **`src/components/layout/PageNav.astro`**, **`src/components/home/HomeNav.astro`**: Added `aria-current="page"` on active nav links using `Astro.url.pathname`.
- **`src/components/home/HomeShows.astro`**: Replaced `<div role="button" tabindex="0">` with semantic `<button type="button">`. Added `width: 100%; font: inherit; text-align: left` to CSS reset.
- **`src/components/admin/AdminLogin.tsx`**, **`AdminLogin.module.css`**: Added visible `<label>` elements for Email and Password inputs. Removed redundant `aria-label` attributes now that visible labels exist.

### Not fixed (requires external services)

- Rate limiting on API endpoints (needs Upstash or Vercel Edge)
- CAPTCHA on apply form (needs Firebase App Check)
- Server-side file-type validation (needs Firebase Cloud Function)
- Admin pagination (low priority at current volume)

## Enhancements batch — CTAs, perf, SEO, conversion, security (2026-04-07)

Implemented 9 items from ENHANCEMENTS.md. Removed completed items from backlog.

### What changed

- **`src/layouts/BaseLayout.astro`**: Removed click-empty-space-to-go-home behavior (conversion risk). Removed unused hero.avif/hero-mobile.avif preloads (hero uses WebGL shader, not images). Cleaned up unused `isHome` variable.
- **`src/components/home/HomeExperience.astro`**: Changed h2 from "NYC's #1 Live South Asian Dating Show" to "How the Night Works" to reduce tagline repetition. Added Get Tickets + Apply CTA below description.
- **`src/components/home/HomeFAQ.astro`**: Converted from custom JS accordion to native `<details>/<summary>`. Fully indexable by Google when collapsed. Added Get Tickets + Apply CTA below FAQ list.
- **`src/components/home/HomeCreators.astro`**: Shortened bios to 2-sentence teasers. Changed name links from external social URLs to internal `/hosts` page. Added "Meet the Hosts" CTA. Removed unused CREATOR_URLS import.
- **`src/components/home/HomeShows.astro`**: Added social proof line ("40+ shows sold out · 2,000+ audience members · 13 couples matched").
- **`src/pages/tickets.astro`**: Added social proof line near ticket cards.
- **`src/components/gtm.astro`**: Deferred GTM loading via `requestIdleCallback` (3s timeout fallback).
- **`src/components/posthog.astro`**: Deferred PostHog loading via `requestIdleCallback`.
- **`src/components/meta-pixel.astro`**: Deferred Meta Pixel loading via `requestIdleCallback`.
- **`vercel.json`**: Tightened CSP from wildcard `*` to explicit allow-list for GTM, GA, Meta, PostHog, Firebase, Vercel, Eventbrite.
- **`src/components/ApplyPage.tsx`**: Fixed flaky test — replaced `setTimeout` with `requestAnimationFrame` for scroll-to-error.
- **`ENHANCEMENTS.md`**: Removed 13 completed items. Backlog now has items needing content assets or external action.

---

## Site audit remediation — SEO, FAQ, sold-out display, broken images (2026-04-07)

Reviewed the site audit against current codebase (~70 commits after the audit). Fixed remaining issues, deferred visual/home-page changes to ENHANCEMENTS.md.

### What changed

- **`src/pages/faq.astro`**: Fixed broken hero image (`gmd-37.webp` deleted, replaced with `on-stage.webp`). Changed footer email from `hello@` to `contact@` (matches Organization JSON-LD). Made FAQ answers linkable with `set:html` — added HTML links for /tickets, /apply, and press email. Added `stripHtml()` to keep JSON-LD text clean. Added `.faq-answer-text a` link styling.
- **`src/pages/index.astro`**: Removed `<meta name="keywords">` (ignored by Google since 2009). Removed duplicate FAQPage JSON-LD (the /faq page owns the canonical schema). Visual HomeFAQ component unaffected — it uses `copy.ts` data.
- **`astro.config.mjs`**: Added sitemap filter excluding `/admin` and `/contestant-prep` routes.
- **`src/layouts/BaseLayout.astro`**: Added `og:image:alt` meta tag for social sharing accessibility.
- **`src/pages/tickets.astro`**: Events with "Sold out" tagline now show muted "Sold Out" pill instead of active "Get Tickets" CTA. Link preserved for waitlist access.
- **`src/components/home/HomeShows.astro`**: Same sold-out display logic (defensive — past sold-out events are already filtered by `isEventPast()`).
- **`src/pages/journal/index.astro`**: Replaced hardcoded "First essays drop April 7" with evergreen fallback text and Instagram link.
- **`BUGS.md`**: Added fixed entry for broken FAQ image.
- **`ENHANCEMENTS.md`**: Added 7 deferred items: click-to-home removal, bio shortening, h2 variation, social proof near CTAs, hero preload cleanup, FAQ content unification.

### Deferred (added to ENHANCEMENTS.md)

- Remove "click empty space to go home" behavior (conversion risk)
- Shorten HomeCreators bios + add /hosts link
- Vary HomeExperience h2 to reduce tagline repetition
- Add social proof stats near ticket CTAs
- Clean up hero image preloads if unused
- Unify FAQ content between home and /faq

---

## Code review fixes — bugs, accessibility, mobile-first, and docs (2026-04-07)

Verified each finding against current code before applying. Skipped color token replacements where no exact token match exists (to avoid visual regressions) and the galleryImages path consolidation (requires moving image files on disk).

### What changed

- **`package.json`**: Lowered `engines.node` from `>=22` to `>=20` to match the `node-version: 20` used in `ci.yml` and `article-refresh.yml`. Eliminates engine check failures when running locally with Node 20.
- **`scripts/optimize-images.js`**: Fixed OG image filename mismatch — script was writing `og-image-new.jpg` but `BaseLayout.astro` defaults to `og-image.jpg`. Also gated all `console.log`/`console.error` calls behind a `VERBOSE=1` env flag; fatal catch remains ungated.
- **`src/components/ApplyPage.module.css`**: Added `min-height: 48px` to `.retryButton` (computed height was ~46px, below the 48px touch target minimum). Converted `.gridTwo`/`.gridThree` from desktop-first (`max-width: 600px`) to mobile-first (`min-width: 601px`). Replaced two `rgba(0,0,0,0.1)` border values with `var(--border)` and one hardcoded `rgba(220,38,38,0.3)` with `rgba(var(--brand-red-rgb),0.3)`.
- **`src/components/home/HomeCreators.astro`**: Removed unused `.host-avatar` CSS rule — template only uses `.host-avatar-img`, the emoji-avatar rule was dead code.
- **`CLAUDE.md`**: Added `plaintext` language specifier to the `src/` directory structure code fence. Rewrote the font-size "Never do" bullet to clearly express prohibition ("Do not use...").
- **`CHANGELOG.md`**: Added blank line between `### Photo mapping` heading and the table below it for correct markdown rendering.

### Skipped (with rationale)

- `background: white` on `.panel` → `--off-white` is `#FFF8F0`, not `#fff`; replacement would change appearance
- `rgba(0,0,0,0.08)` box-shadow → no shadow token in `:root`
- HomeCreators hardcoded colors → no exact token matches; `--charcoal-rgb` doesn't exist
- `galleryImages` path inconsistency → requires moving actual image files

---

## CodeRabbit review fixes — bugs and code quality (2026-04-07)

Applied the valid subset of CodeRabbit suggestions after verifying each against current code. Skipped suggestions that don't apply (no stylelint in project, shader files are a different project, intentional design decisions).

### What changed

- **`.github/workflows/article-refresh.yml`**: Added `permissions: contents: write` so the monthly article refresh workflow can push commits. Without it the git push step fails with 403 when GITHUB_TOKEN defaults to read-only.
- **`src/data/journal/bollywood.ts`**: Fixed factual error — Deepika Padukone plays Veronica in Cocktail (2012), not Meera. Diana Penty plays Meera. First paragraph had the characters swapped.
- **`src/components/home/HomeMarquee.astro`**: Fixed invisible dot separators — `.dot` was `color: var(--brand-red)` on a red background. Changed to `white`.
- **`src/data/events.ts`**: Changed `url: '#'` to `url: ''` for TBA cities — `'#'` was a sentinel hack.
- **`src/components/home/HomeShows.astro`**: Simplified `isLive` check from `url && url !== '#'` to `Boolean(url)` now that the sentinel is gone.
- **`src/components/ContestantPrepPage.module.css`**: Renamed keyframes from camelCase (`prepSpin`, `fadeIn`) to kebab-case (`prep-spin`, `fade-in`) per CSS convention. Updated all `animation` references.
- **`src/data/cities/types.ts`**: Added `"South Asia"` to `CityRegion` union.
- **`src/data/cities/southeast-asia.ts`**: Updated Colombo and Kandy `region` from `"Southeast Asia"` to `"South Asia"` (Sri Lanka is South Asia). Removed undefined city slugs `singapore` and `kuala-lumpur` from all nearbyCities arrays in the file.
- **`src/data/cities/east-asia.ts`**: Removed undefined `singapore` from Seoul and Hong Kong nearbyCities.
- **`src/data/cities/europe.ts`**: Removed undefined slugs `lyon` (Geneva), `strasbourg` (Basel), `venice` (Ljubljana), `belgrade` (Zagreb) from nearbyCities.
- **`src/data/cities/uk.ts`**: Removed undefined `dundee` from Aberdeen nearbyCities.
- **`src/components/ErrorBoundary.tsx`**: Extracted all inline `style={}` props into `ErrorBoundary.module.css` using CSS vars. Replaced hardcoded Instagram URL with `SOCIAL_URLS.instagram`.
- **`src/components/ApplyPage.tsx`**: Replaced two hardcoded Instagram URLs with `SOCIAL_URLS.instagram` from `@/data/socials`.

### Decisions

- Did not add stylelint config — project has no stylelint dependency.
- Did not fix popup localStorage order — intentional design to suppress re-show even on Firestore failure.
- Did not change bollywood.ts "10 movies" title — content decision for the author.

## Rework photo integration based on feedback (2026-04-07)

Reverted experience step photos (too small, not impactful). Fixed testimonials to show the crowd photo clearly (0% background overlay, glass on cards). Swapped hosts page to sitting-down photo. Changed photo breaks from single full-bleed to two photos side by side. Added Event 2 photos throughout.

### What changed

- **`HomeExperience.astro`**: Reverted to original yellow numbers, no photos.
- **`HomeTestimonials.astro`**: Removed dark background overlay — crowd photo now fully visible. Glass-morphism moved to individual quote cards (dark translucent + backdrop blur). Changed accent color on heading em to yellow for contrast on photo.
- **`hosts.astro`**: Swapped action shot from standing (#1) to sitting-down posed photo (#117).
- **`HomePhotoBreak.astro`**: Now takes `left` and `right` photo props instead of single `src`. Two photos side by side with 4px gap (mobile) / 6px gap (desktop). 3:2 mobile, 16:9 desktop.
- **`index.astro`**: Updated photo break props with Event 2 photos (on-stage, journal-featured, the-match, dance-off, tickets-hero, pure-chaos).
- **`src/data/copy.ts`**: Removed image/alt/pos fields from EXPERIENCE_STEPS.

---

## Fix CodeRabbit code review comments (2026-04-07)

Resolved actionable CodeRabbit review comments on PR #11.

### What changed

- **`src/components/home/HomeCreators.astro`**: Added `image` field to each host data object; render uses `host.image` instead of `host.name === 'Surbhi'` ternary. Added `:focus-visible` outline on host name links for keyboard accessibility.
- **`src/components/home/HomeHero.astro`**: Added `aria-hidden="true"` to the decorative WebGL canvas. Added `:focus-visible` styles for `.btn-hot` and `.btn-outline` so keyboard users get a visible focus ring.
- **`src/pages/index.astro`**: Guarded `[data-reveal]` IntersectionObserver behind `'IntersectionObserver' in window` check and `prefers-reduced-motion` media query — content is immediately revealed when JS is unavailable or reduced motion is preferred. Added `<noscript>` CSS fallback and `@media (prefers-reduced-motion)` rule to ensure content is never hidden.
- **`src/pages/south-asian-dating-tips/[slug].astro`**: Replaced inline `style={i === 0 ? "margin-top: 0" : "margin-top: 12px"}` with a `.tip-post-h3--spaced` CSS class toggled via `class:list`.
- **`src/components/admin/ApplicantModal.module.css`**: Bumped `statusSelect` and `notesTextarea` from `font-size: 14px` to `16px` to prevent iOS auto-zoom on form inputs.

### Decisions

- `HomePress.astro` press items are already `<a>` tags — that review comment was stale, no change needed.
- `tickets.astro` `opacity: 0.5` on TBA card was already removed in a prior commit — no change needed.

---

## Organic event photography across site (2026-04-07)

Removed the dedicated photo gallery section. Integrated event photos organically into existing sections where they naturally belong.

### What changed

- **Killed `HomePhotos` gallery** from homepage — photos belong in context, not a portfolio grid.
- **`HomeExperience.astro`**: Each of the 4 steps now shows a rounded photo thumbnail (72px mobile, 88px desktop) with the step number overlaid. Photos match the step content.
- **`HomeTestimonials.astro`**: Dark cinematic treatment — crowd photo behind at ~85% dark overlay. Quote cards are now glass-morphism (translucent with backdrop blur). White text on dark.
- **`HomePhotoBreak.astro`** (new): Full-bleed photo separator component. 3 placed between homepage sections (280px mobile, 420px desktop).
- **`hosts.astro`**: Wide action shot of hosts on stage between intro and bios. Rounded corners, 3:2 aspect ratio.
- **`src/data/copy.ts`**: Added `image`, `alt`, `pos` fields to `EXPERIENCE_STEPS`.

### Photo mapping

| Placement         | Photo                                |
| ----------------- | ------------------------------------ |
| Experience Step 1 | after-party (crowd)                  |
| Experience Step 2 | on-stage (blindfolded round)         |
| Experience Step 3 | testimonial-reaction (audience gasp) |
| Experience Step 4 | pure-chaos (lifting moment)          |
| Testimonials BG   | the-crowd (audience laughing)        |
| Photo break 1     | the-match (couple reveal)            |
| Photo break 2     | dance-off (final lineup)             |
| Photo break 3     | magic-moment (intimate)              |
| Hosts page        | links-hero (both hosts on stage)     |

---

## Add optimized event photos and image pipeline (2026-04-07)

17 source photos from two Top Secret Comedy Club events optimized via sharp. DSLR files (12-27MB) compressed to 40-80KB AVIF. Created reusable optimization script.

---

## Code Review Fixes — PR #11 (2026-04-07)

Resolved 5 of 6 issues flagged in automated code review of the ui-v3-seo-rewrite PR. The `console.log` in `scripts/refresh-articles.js` was intentionally kept as it provides useful progress output for GitHub Actions runs.

### What changed

- **`firestore.rules`**: Added `city` to `validSubscriber()` `hasOnly` allowlist + optional city field validation. City-page subscriber writes were being silently rejected because `cities/[slug].astro` writes a `city` field that was not in the validator's allowlist (critical functional bug).
- **`src/index.css`**: Corrected `--brand-red-rgb` from `233, 30, 118` (old pink `#E91E76`) to `220, 38, 38` (correct for `--brand-red: #DC2626`). Affected 62+ `rgba()` usages rendering magenta instead of red.
- **`src/index.css`**: Removed `--font-jetbrains: "Nunito"` backward-compat alias; replaced all 19 usages with `var(--font-body)`. Added `--text-secondary: #555` and `--text-tertiary: #777` design tokens.
- **13 files**: Replaced scattered hardcoded hex grays (`#555`, `#666`, `#777`, `#888`, `#999`, `#b91c1c`, `#FFC400`) with CSS custom properties in all new/modified components and pages.
- **`src/components/NotifyModal.astro`** (new): Extracted the notify modal HTML, script, and CSS that was duplicated in `HomeShows.astro` and `tickets.astro` into a shared component. Accepts optional `source` prop.

### Files affected

`firestore.rules`, `src/index.css`, `src/components/NotifyModal.astro` (new), `src/components/home/HomeShows.astro`, `src/pages/tickets.astro`, `src/components/home/HomeExperience.astro`, `src/components/home/HomeFAQ.astro`, `src/components/home/HomePress.astro`, `src/components/ContestantPrepPage.module.css`, `src/components/ApplyPage.module.css`, `src/components/AuthorBio.astro`, `src/pages/cities/[slug].astro`, `src/pages/cities/index.astro`, `src/pages/faq.astro`, `src/pages/privacy.astro`, `src/pages/terms.astro`

---

## 120 SEO Articles + Staggered Publishing System (2026-04-06)

Major content expansion: 120 journal articles across 14 categories, publishing every 2 days from April 7 through December 2026 via automated daily rebuild.

### What changed

- **Refactored `src/data/journal.ts`** into `src/data/journal/` directory (16 files) mirroring the cities/ pattern
- **Re-dated 10 existing articles** from fake backdates to honest future dates (Apr 7-25)
- **Wrote 110 new SEO articles** targeting keywords with 500K+ monthly addressable search volume
- **Added `relatedSlugs` field** to JournalPost for cross-linking ("You might also like" section)
- **Added prev/next navigation** to article pages
- **Enabled inline HTML** in article body text for natural cross-links between articles
- **Removed Kampala** city page (not in Africa keep list)
- **Added daily rebuild cron** (.github/workflows/daily-rebuild.yml) for scheduled article publishing
- **Added monthly refresh cron** (.github/workflows/article-refresh.yml + scripts/refresh-articles.js) for dateModified freshness signals

### Article categories (110 new)

1. App Fatigue & Alternatives (8) — Dil Mil, Hinge, Muzz, Bumble reviews
2. Dating Culture & Advice (15) — telling parents, red flags, rishta culture, ABCD/FOB
3. Identity & Demographics (8) — third culture kids, NRI, LGBTQ, tech bros, divorce
4. Comedy & Entertainment (5) — NYC comedy guide, Indian Love Is Blind
5. Events & IRL Dating (5) — speed dating, meeting singles, date ideas
6. Seasonal (5) — shaadi season, cuffing season, Diwali, Holi, Valentine's
7. Matrimony Platforms (8) — Shaadi.com, BharatMatrimony, Jeevansathi, Betterhalf
8. Community Singles (4) — Sikh, Gujarati, Punjabi, Jain events
9. Bollywood & Dating (10) — gaslighting movies, breakup films, toxic heroes
10. Cross-Cultural Intros (10) — introducing partners to Indian/Punjabi/Gujarati/Tamil/Bengali parents
11. Toxic Dating Patterns (8) — gaslighting, breadcrumbing, love bombing, ghosting
12. Caste, Class & Financial (8) — dating across castes, money dynamics, career pressure
13. Arranged Marriage Deep Dives (8) — timelines, red flags, biodata, NRI complications
14. Community Deep Dives (8) — South Indian, Bengali, Pakistani, Muslim, Hindu, Bangladeshi

### Key decisions

- Every 2 days publishing schedule (not backdated) with daily Vercel deploy hook
- Articles only appear when their datePublished date arrives (SSG date filter)
- Monthly cron refreshes dateModified on articles older than 60 days for Google freshness
- Each article has 12-20 body blocks, 3-5 FAQs for JSON-LD, 2-3 inline cross-links, 2-3 relatedSlugs

---

## Add 8 SEO journal articles: Community Deep Dives

Wrote full content for all 8 articles in `src/data/journal/community-deep-dives.ts`, replacing the empty array placeholder. Articles cover the "Community Deep Dives" category — South Indian, Marathi, Bengali, Pakistani, South Asian Muslim, Hindu, Bangladeshi, and vegetarian desi dating — with Surbhi's direct and culturally specific voice.

### Articles added (slugs)

1. `south-indian-dating-culture` — Nov 17 — Tamil/Telugu/Kannada/Malayalam perspectives, sambandhi culture, thali traditions
2. `marathi-dating-practical-expectations` — Nov 19 — Maharashtrian pragmatism, Maharashtra Mandal, family dynamics
3. `bengali-dating-culture` — Nov 21 — Adda culture, food as love language, progressive norms, West Bengali vs Bangladeshi split
4. `pakistani-dating-america` — Nov 23 — Dual-world navigation, religion nuance, community judgment, hybrid app/rishta approach
5. `muslim-dating-south-asian` — Nov 25 — Halal dating, Muzz/Salams landscape, wali question, interfaith stakes
6. `hindu-dating-expectations` — Nov 27 — Caste dynamics, vegetarianism as religious practice, festival infrastructure, kundali matching
7. `bangladeshi-dating-diaspora` — Nov 29 — Tight-knit community dynamics, Bangladeshi identity distinct from Bengali/Pakistani, Liberation War context
8. `vegetarian-dating-desi` — Dec 1 — Jain vs Hindu vegetarianism, the 'will they eat my mom's food' test, non-vegetarian partner compatibility

### Structure per article

- 12–18 PostBlock items (h2/h3/p mix, always opens with p)
- 3–5 FAQs for JSON-LD schema
- metaDescription under 160 chars with primary keyword
- 2–3 natural inline cross-links to related articles
- CTA paragraph pointing to tickets page in final section
- 2–3 relatedSlugs

### Files affected

- `src/data/journal/community-deep-dives.ts` — full content written from empty array

---

## Add 8 SEO journal articles: Toxic Dating Patterns in Desi Culture

Wrote full content for all 8 articles in `src/data/journal/toxic-patterns.ts`, replacing the empty array placeholder. Articles cover the full "Toxic Dating Patterns in Desi Culture" category with Surbhi's voice, culturally specific analysis, and SEO-optimized structure.

### Articles added (slugs)

1. `gaslighting-desi-relationships` — Sep 30
2. `breadcrumbing-desi-dating` — Oct 2
3. `love-bombing-desi-culture` — Oct 4
4. `desi-situationship-trap` — Oct 6
5. `emotional-unavailability-desi-men` — Oct 8
6. `ghosting-desi-dating` — Oct 10
7. `weaponized-compatibility-family-pressure` — Oct 12
8. `comparison-culture-toxic-desi-dating` — Oct 14

### Structure per article

- 12–18 PostBlock items (h2/h3/p mix, always opens with p)
- 3–5 FAQs for JSON-LD schema
- metaDescription under 160 chars with primary keyword
- 2–3 natural inline cross-links to related articles
- CTA to Garam Masala Dating at the close
- 2–3 relatedSlugs for cross-linking

### Files affected

- `src/data/journal/toxic-patterns.ts` — full rewrite with all 8 articles

---

## Rewrite all US city H1s and titleTags to be unique (anti-doorway-page fix)

Google treats templated city pages with identical "[City]'s Desi Dating Night Is Coming" H1s and "South Asian Singles Events [City] | Garam Masala Dating" titleTags as doorway pages. Rewrote every h1 and titleTag across 6 US city data files (75 cities total) so that no two cities share the same structure.

### What changed

- **active.ts (7 cities):** Replaced 5 templated H1s and all 7 templated titleTags. Preserved the 2 already-unique H1s (Salt Lake City, Denver).
- **us-northeast.ts (15 cities):** All H1s and titleTags rewritten with unique, city-specific copy.
- **us-southeast.ts (16 cities):** All H1s and titleTags rewritten.
- **us-midwest.ts (18 cities):** All H1s and titleTags rewritten.
- **us-south-texas.ts (7 cities):** All H1s and titleTags rewritten. Includes cultural references (Hillcroft, Aggies, Keep Austin Weird).
- **us-west.ts (12 cities):** All H1s and titleTags rewritten.

### H1 format variety includes

- Questions: "Where Do Desi Singles Go in Chicago?"
- Statements: "Boston Finally Gets a Live Dating Show Worth Showing Up For"
- Cultural references: "Oak Tree Road Deserves a Dating Show" (Edison), "Green Street Has Enough Bars" (Champaign)
- Direct/playful: "Troy, Michigan Has More Desi Singles Than Your Group Chat"
- Imperative: "Stop Swiping, Seattle. Come Meet Someone in Person."
- Data-driven: "130,000 South Asians in DFW and the Dating Scene Is Still Broken"

### titleTag format variety includes

- "[City] Desi Dating Show | Garam Masala Dating"
- "[City] Indian Singles Mixer | Garam Masala Dating"
- "Live Desi Dating Night [City] | Garam Masala Dating"
- "[City] [State] Desi Singles Event | Garam Masala Dating"
- "[University] Desi Dating Night | Garam Masala Dating"

### Rules followed

- No em dashes, no double dashes
- Every H1 is unique across the entire site
- Title tags kept under 60 characters where possible
- No other fields changed (bodyParagraphs, ctas, slug, etc.)

### Files affected

- `src/data/cities/active.ts`
- `src/data/cities/us-northeast.ts`
- `src/data/cities/us-southeast.ts`
- `src/data/cities/us-midwest.ts`
- `src/data/cities/us-south-texas.ts`
- `src/data/cities/us-west.ts`

## Expand Europe cities and rewrite international-other.ts

### europe.ts: added 47 new cities (73 total)

New cities by country:

- **Netherlands (4):** Eindhoven, Delft, Groningen, Leiden
- **Germany (7):** Aachen, Stuttgart, Nuremberg, Darmstadt, Dresden, Cologne, Dusseldorf
- **Belgium (2):** Leuven, Ghent
- **Switzerland (2):** Lausanne, Basel
- **Ireland (2):** Cork, Galway
- **Portugal (2):** Porto, Braga
- **Spain (2):** Valencia, Seville
- **Italy (5):** Bologna, Turin, Padua, Naples, Florence
- **Sweden (3):** Gothenburg, Uppsala, Lund
- **Finland (2):** Tampere, Oulu
- **Norway (1):** Trondheim
- **Poland (2):** Krakow, Wroclaw
- **Czech Republic (1):** Brno
- **Hungary (1):** Budapest
- **Romania (2):** Bucharest, Cluj-Napoca
- **Bulgaria (1):** Sofia
- **Lithuania (1):** Vilnius
- **Latvia (1):** Riga
- **Slovenia (1):** Ljubljana
- **Croatia (1):** Zagreb
- **Greece (2):** Athens, Thessaloniki
- **Cyprus (2):** Nicosia, Limassol

All 26 existing cities preserved unchanged.

### international-other.ts: restructured and expanded (22 cities)

**Removed (10 cities):**

- Middle East (cut for legal/content): Dubai, Abu Dhabi, Doha, Muscat
- Moved to separate files: Singapore, KL, Bangkok, Tokyo, Seoul, Hong Kong

**Region updates:**

- NZ cities (Auckland, Wellington, Christchurch): "Asia-Pacific" to "Pacific Islands"
- Fiji/Suva: "Asia-Pacific" to "Pacific Islands"
- Caribbean cities: "Caribbean & South America" to "Caribbean"
- Africa cities: kept "Africa" (no change)

**Added (7 cities):**

- Pacific Islands: Nadi (FJ), Lautoka (FJ)
- Africa: Mombasa (KE)
- Caribbean: San Fernando (TT), Chaguanas (TT), New Amsterdam (GY), San Juan (PR)

**Files modified:**

- `src/data/cities/europe.ts`
- `src/data/cities/international-other.ts`

**Notes:**

- All regions match valid CityRegion type values
- No em dashes, double dashes, or AI slop in copy
- TypeScript and ESLint pass clean
- nearbyCities updated to reference new slugs where appropriate
- Panama City nearbyCities updated to use new Caribbean slugs instead of old Middle East refs

## Add city data for India, Southeast Asia, and East Asia

Added three new TypeScript city data files for international expansion pages.

### india.ts (46 cities)

- **Tier 1 (9):** Mumbai, Delhi, Gurgaon, Noida, Bangalore, Hyderabad, Chennai, Pune, Kolkata
- **Tier 2 (14):** Ahmedabad, Chandigarh, Jaipur, Lucknow, Kochi, Goa, Indore, Thiruvananthapuram, Coimbatore, Nagpur, Vadodara, Surat, Visakhapatnam, Bhopal
- **Tier 3 (23):** Mysore, Dehradun, Mangalore, Manipal, Amritsar, Ludhiana, Patna, Ranchi, Bhubaneswar, Raipur, Guwahati, Shillong, Pondicherry, Jamshedpur, Trichy, Vellore, Warangal, Kanpur, Allahabad, Varanasi, Jodhpur, Udaipur, Kota
- All cities: status "coming-soon", addressCountry "IN", region "India"
- CTAs: waitlist + apply with city param only (no state)

### southeast-asia.ts (6 cities)

- Bangkok (TH), Chiang Mai (TH), Ho Chi Minh City (VN), Manila (PH), Colombo (LK), Kandy (LK)
- Sri Lanka cities use "desi" framing, not "Indian"

### east-asia.ts (7 cities)

- Tokyo (JP), Osaka (JP), Nagoya (JP), Seoul (KR), Taipei (TW), Hsinchu (TW), Hong Kong (HK)
- Each has unique, location-specific body copy (~400 words, 4-5 paragraphs)

**Files created:**

- `src/data/cities/india.ts`
- `src/data/cities/southeast-asia.ts`
- `src/data/cities/east-asia.ts`

**Notes:**

- index.ts already imported these files (wired up in a previous commit)
- No em dashes, double dashes, or AI-sounding copy
- TypeScript and ESLint pass clean

## Audit implementation: SEO, conversion, mobile, resilience

### SEO meta fixes

- Fix logo URL in JSON-LD: `logo.png` (didn't exist) → `images/logo.svg`
- Add `og:site_name="Garam Masala Dating"` to all pages
- Add `twitter:site` and `twitter:creator` tags
- Add `ogType` prop to BaseLayout (default "website", blog posts pass "article")
- Blog posts get `article:published_time` and `article:modified_time` meta tags

### Conversion: direct Eventbrite links

- Show cards on homepage now link directly to each event's Eventbrite URL (was /tickets)
- "Tickets" label → "Get Tickets" with `target="_blank"`
- Removes one click from the purchase funnel

### Mobile: iOS auto-zoom prevention

- Hero `.btn`: 14px → 16px
- HomeNav `.nav-pill`: 11px → 16px
- PageNav `.page-nav-pill`: 11px → 16px
- All interactive elements now ≥16px to prevent iOS Safari auto-zoom on focus

### Resilience

- New `ErrorBoundary.tsx` wraps ApplyPage — catches React crashes and shows friendly fallback with refresh button and Instagram DM link instead of white screen

### Auto-generated sitemap

- Install `@astrojs/sitemap` integration — sitemap auto-generated at build time
- Delete stale `public/sitemap.xml` that was missing 5+ pages and had old dates

### Backlog additions

- Placeholder photo gallery, video section, section CTAs, press logos, testimonial badges, scarcity indicators, discount code preview logged in ENHANCEMENTS.md

## WCAG accessibility audit — non-visual fixes

Comprehensive accessibility pass across the entire site. Only changes that have zero visual impact on current layouts/responsiveness were applied. Visual-impact issues logged in BUGS.md.

### Landmarks & navigation

- `<main id="main-content">` added to all 15 pages (was only on index.astro)
- Skip-to-content link in BaseLayout (sr-only, visible on keyboard focus)
- `aria-label="Main navigation"` on HomeNav and PageNav

### Apply page form (ApplyPage.tsx)

- FieldGroup now links labels via `htmlFor` to matching input `id`s
- Error messages get `role="alert"` and are linked to inputs via `aria-describedby`
- Inputs get `aria-invalid` when in error state
- Required fields get HTML `required` attribute
- react-select components get `aria-label` (Country, State, City)
- Toggle buttons ("For myself" / "For a friend") get `aria-pressed`
- Success panel gets `role="status"` + `aria-live="polite"`
- Toast notification gets `role="alert"` + `aria-live="assertive"`
- Name/referrer inputs get `autocomplete="name"`
- Instagram `@` prefix gets `aria-hidden="true"`

### Admin components

- Filter selects get `aria-label` ("Filter by gender", "Filter by city")
- Deleted toggle button gets `aria-expanded` + `aria-controls`
- Loading state gets `role="status"` + `aria-live="polite"`
- Toast gets `role="alert"` + `aria-live="assertive"`
- ApplicantCard: `tabindex=0`, `role="button"`, keyboard handler (Enter/Space)
- AdminLogin: `aria-label` on inputs, `required`, `aria-invalid`, error `role="alert"`

### Misc

- Decorative SVGs in links page get `aria-hidden="true"`
- Newsletter signup step-2 and success get `aria-live="polite"`

### Logged in BUGS.md (visual-impact, deferred)

- Color contrast: `#888` and `#666` on `#FFF8F0`
- `outline:none` without focus replacement
- Social icon / modal close button touch targets below 44px
- ApplicantModal missing focus trap
- HomeShows div-as-button
- Missing `aria-current="page"` on nav
- AdminLogin missing visible labels

## Multi-page updates: apply form, tickets notify, journal/FAQ width, city signup

### Apply form

- Income ranges refined: split $100k–$200k into $100k–$150k and $150k–$200k
- Community and income fields are now optional (no longer required for submission)
- Added hint under Instagram handle: "Follow @garammasaladating and DM us for a faster response"

### Tickets page

- TBA event cards are no longer grayed out / disabled
- TBA cards now show "Notify Me" button that opens a modal to collect email
- Saves to Firebase `notifications` collection with source `tickets-notify`

### Journal + FAQ pages

- Journal card gap increased from 2px to 12px (sections were visually touching)
- Both journal and FAQ containers widened from 560px to 680px to reduce empty side margins

### City pages

- Active city pages (with upcoming events) now show a two-step email + phone signup section after the CTAs
- Pattern matches home page "Spice List" flow: email → phone → success
- Saves to Firebase `subscribers` collection with city tracking

**Files:** `src/types/application.ts`, `src/components/ApplyPage.tsx`, `src/components/ApplyPage.module.css`, `src/pages/tickets.astro`, `src/pages/journal/index.astro`, `src/pages/faq.astro`, `src/pages/cities/[slug].astro`, `test/application.test.ts`

## Fix apply page hydration errors + country selector stuck on loading

- **Hydration fix:** Changed `ApplyPage` from `client:load` to `client:only="react"` — the form uses browser APIs (`window.history`, `window.location`) that cause SSR/client mismatches. No SEO value in server-rendering a form, so skip SSR entirely.
- **Country selector timeout:** Added 5-second timeout to `useGeoData` dynamic import. Previously, if the `country-state-city` chunk hung, the selector stayed disabled with "Loading..." forever.
- **Retry on failure:** When geo data fails to load (timeout or network error), the country field now shows a "tap to retry" button instead of a permanently disabled dropdown.

**Files:** `src/pages/apply.astro`, `src/hooks/useGeoData.ts`, `src/components/ApplyPage.tsx`, `src/components/ApplyPage.module.css`

## Fix article authors, apply page polish, remove chili emoji

- All article authors changed from "Garam Masala Dating" → "Surbhi" (journal.ts: 5 posts, tips.ts: 3 posts, AuthorBio component)
- Submit button: removed chili emoji (invisible on red background), added white-space: nowrap, reduced padding
- Country field: removed "Type your country" fallback placeholder, now always shows "Select..." like other dropdowns
- Cleaned up unused `geoFailed` destructuring

## Fix nav overflow on mobile: shrink logo + tighten pills

Both navs (HomeNav, PageNav) overflowed on 320px because 160px logo + two pills + padding exceeded viewport. Shrunk mobile logo from 36px/160px to 28px/120px, pills from 13px/18px to 11px/14px padding, letter-spacing 1.5→1px. Desktop restored to full sizes via 768px breakpoint.

## Fix nav pill overflow: revert to 13px, add nowrap, tighten padding

Nav pills ("Apply" / "Get Tickets") were bumped to 16px in the mobile audit, but these are `<a>` links not form controls — iOS zoom only triggers on `<input>`/`<button>`, not anchors. Reverted to 13px, reduced horizontal padding from 22px to 18px, added `white-space: nowrap` to prevent "Get Tickets" wrapping to two lines on mobile.

**Files:** HomeNav.astro, PageNav.astro

## Mobile audit: add modal scroll support on small viewports

Added `max-height: 80vh; overflow-y: auto` to all modal inner containers so forms are scrollable on small phones (especially with keyboard open).

**Files:** index.astro (`.popup-inner`), links.astro (`.modal-inner` — consolidated from scrollable modifier), cities/[slug].astro (`.modal-inner`), HomeShows.astro (`.modal-inner` — notify + request city modals)

## Mobile audit: fix overflow, iOS zoom, touch targets, and grid layouts

Deep mobile audit fixing critical usability issues across the site (98% mobile traffic).

**P0 — Overflow fix:**

- `HomeStats.astro`: Changed stats grid from `flex-wrap: nowrap` (5 items crammed into one row) to `flex-wrap: wrap` with `flex: 0 1 33.33%` — stats now flow as 3+2 rows on mobile, single row on desktop
- Desktop breakpoint corrected from orphaned `grid-template-columns` to `flex-wrap: nowrap; flex: 1`

**P1 — iOS auto-zoom prevention (font-size < 16px on interactive elements):**

- `HomeHero.astro`: CTA `.btn` 14px → 16px
- `HomeNav.astro`: `.nav-pill` 12px → 16px
- `PageNav.astro`: `.page-nav-pill` 12px → 16px
- `HomeShows.astro`: `.ticket-label` 13px → 16px, `.modal-submit` 14px → 16px
- `HomeSignup.astro`: `.spicelist-form button` 14px → 16px
- `AdminLogin.module.css`: `.input` 15px → 16px

**P2 — Touch target fixes:**

- `HomeFAQ.astro`: `.faq-toggle` 32×32px → 48×48px (meets minimum touch target)
- `HomeShows.astro`: Added `min-height: 48px` to `.request-city button`

**P3 — Layout fixes:**

- `ApplyPage.module.css`: Added `@media (max-width: 600px)` breakpoint — `.gridTwo` and `.gridThree` collapse to single column (was 107px per column on 320px, unusable)
- `AdminDashboard.module.css`: Added mobile breakpoint — filter items go full width, header/main padding reduced, filter row wraps

**Files changed:** HomeStats, HomeHero, HomeNav, PageNav, HomeShows, HomeSignup, HomeFAQ, ApplyPage.module.css, AdminDashboard.module.css, AdminLogin.module.css

## Fix mobile horizontal overflow + update sitemap

**Mobile right-side white border fixed:**

- Added `overflow-x: hidden` to `html` selector in `src/index.css` — `body` alone doesn't prevent the root scroll container from overflowing
- Changed `max-width: 100vw` → `max-width: 100%` on all modal dialog elements (HomeShows, index.astro popup, links.astro, cities/[slug].astro) — `100vw` includes scrollbar width and can push content past viewport edge on mobile

**Sitemap updated (`public/sitemap.xml`):**

- Added `/cities/san-francisco`, `/hosts`, `/privacy`, `/terms` (all missing since addition)

## v3 UI rewrite — full design pass, new features, infrastructure cleanup

Comprehensive UI overhaul across the entire site based on iterative design feedback.

**Navigation & branding:**

- Hot-pink logo nav (PageNav) added to every page linking back to home
- Landing page nav transitions to white background with pink logo only after hero ends (pixel-perfect scroll threshold using marquee position)
- Favicon replaced with actual logo SVG in hot pink, theme-color meta tag added
- Custom cursor (hot-pink dot + trailing ring) on desktop, hidden on mobile. Enlarges on hover. Works inside dialog modals via MutationObserver. All default cursors killed site-wide with `cursor: none !important`

**Social media:**

- Added Threads, X (Twitter), Facebook URLs and SVG icons
- All 6 social platforms show in footer icons and links page social row
- JSON-LD sameAs includes all profiles for SEO

**Shows & tickets:**

- All "Get Tickets" buttons (nav, hero, show cards) link to /tickets instead of Eventbrite
- TBA events auto-generated from coming-soon cities in cities.ts (single source of truth)
- Notify Me buttons open email collection modal (Firestore)
- "Don't see your city? Request it" opens city request modal (Firestore)
- City page waitlist CTAs open email modal instead of linking to /links

**Signup & conversion:**

- Renamed HomeNewsletter to HomeSignup (not a newsletter, it's for ticket discounts)
- Two-step email-then-phone flow with Firestore on the Spice List section
- 30-second timed popup: shows every visit until email is submitted (localStorage only set after email, not on dismiss)
- Newsletter copy updated to focus on discount codes, not "subscribers"

**Pages:**

- /hosts rewritten as standalone page with unique expanded bios (not a copy of landing page section)
- Click empty background space navigates back to home (only when came from home, excluded on admin/contestant-prep)
- Admin and contestant-prep pages hide nav and footer via hideFooter prop
- Links page: removed duplicate logo, reordered links (Short form content - Instagram, Full episodes - YouTube), removed redundant social buttons

**Design polish:**

- FAQ: Cormorant Garamond font, all accordions start closed, cream callout box removed, grid transition, reduced padding
- Creators: Cormorant names, wider cards on mobile (edge-to-edge), off-white background
- Footer: increased text opacity for readability, SVG social icons
- As Seen In: real press data from press.ts, charcoal text (not grey)
- Marquee: removed "Apply Now"
- Founding year fixed from 2023 to 2022 across bio, footer, JSON-LD
- Spice List section: hot-pink background, yellow/charcoal button default, trust text spacing fixed

**Firestore:**

- New collections: notifications, city_requests, subscribers
- Firestore rules updated for all three

**Files changed:** 30+ files across components, pages, data, layouts, and public assets

## Homepage feedback fixes — 13 changes across UX, copy, and conversion

Addressed 13 pieces of user feedback from a homepage review session.

**Copy & data fixes:**

- Removed "Apply Now" from the marquee ticker
- Fixed founding year from 2023 to 2022 across bio, footer, and JSON-LD schema
- Replaced 5 fake press outlets (Time Out, Vulture, etc.) with 2 real press sources from press.ts
- Ticket buttons now link to /tickets instead of Eventbrite

**Footer improvements:**

- Replaced text social labels (IG, TT, YT) with actual SVG icons
- Increased all text opacity values for better readability on dark background
- "Meet the Hosts" now links to /hosts page instead of #about anchor
- Created shared SVG icon module (src/data/icons.ts) to deduplicate between footer and links page

**New modals:**

- Notify Me: collects email when tickets aren't yet available, auto-fills city from event card
- Request City: replaces /cities link, collects city name + email
- 30-second popup: two-step flow (email then phone), emphasizes discount codes, respects localStorage dismissal
- All three write to new Firestore collections (notifications, city_requests, subscribers)

**FAQ accordion cleanup:**

- Removed cream background callout box and pink left-border from answers
- Replaced max-height animation hack with CSS grid row transition for smoother expand/collapse

**Newsletter redesign:**

- Switched background from charcoal to hot-pink for visual separation from Creators section
- Updated copy to emphasize exclusive discount codes as main value prop
- Simplified form to email-only (popup handles phone collection)
- Inverted CTA: white button with pink text, yellow on hover

**New pages:**

- /hosts — standalone hosts page reusing HomeCreators component

**Files changed:**

- `src/components/home/HomeMarquee.astro` — removed Apply Now
- `src/components/home/HomeCreators.astro` — year fix
- `src/components/home/HomeFooter.astro` — year, readability, SVG icons, hosts link
- `src/components/home/HomePress.astro` — real press data with links
- `src/components/home/HomeShows.astro` — /tickets links, notify + city request modals
- `src/components/home/HomeFAQ.astro` — clean accordion styles
- `src/components/home/HomeNewsletter.astro` — hot-pink bg, discount copy
- `src/pages/index.astro` — founding year, 30s popup dialog
- `src/pages/links.astro` — import icons from shared module
- `src/pages/hosts.astro` — new hosts page
- `src/data/icons.ts` — shared SVG icon module
- `firestore.rules` — 3 new collections

## fix: site copy — add SF city page, update SD/LA, position as NYC's #1

Fixed nonsensical copy across the site: wrong cities in the hero eyebrow, inconsistent audience numbers, stale event references, and weak positioning.

**Copy changes:**

- Positioned the show as "NYC's #1 Live Dating Show" across hero eyebrow, experience section, FAQ, and marquee ticker
- Replaced hard-coded audience numbers (150) with generic language ("a packed house", "a live audience") since capacity varies by venue — 250 stays only in NYC-specific city page copy
- Hero eyebrow: "Season 2026 · NYC · Chicago · Edinburgh" → "NYC's #1 Live Dating Show · Now Expanding Nationwide"
- Surbhi's credits: removed Edinburgh Fringe, added "NYC · LA · SF"

**City pages:**

- Added San Francisco as a new coming-soon city (`/cities/san-francisco`)
- Updated San Diego from "past" → "coming-soon" with forward-looking copy (acknowledges sold-out March show)
- Removed stale Netflix Is a Joke Fest reference from LA page, fixed `includeEventSchema` to `false`
- Updated `citiesIndex` to include SF and SD

**Footer & tickets:**

- Replaced dead Edinburgh Fringe link with LA, SF, SD city page links
- Updated tickets page meta description to mention expansion cities

**Files changed:**

- `src/data/cities.ts` — SD status/copy, LA copy fix, new SF entry, updated index
- `src/data/cities.test.ts` — added SF to expected cities
- `src/components/home/HomeHero.astro` — eyebrow text
- `src/components/home/HomeExperience.astro` — h2, audience numbers, tone
- `src/components/home/HomeFAQ.astro` — audience numbers, positioning
- `src/components/home/HomeFooter.astro` — shows links
- `src/components/home/HomeCreators.astro` — Surbhi credits
- `src/components/home/HomeMarquee.astro` — first ticker phrase
- `src/pages/tickets.astro` — meta description

---

## feat: redesign contestant-prep page to match v3 visual language

Ported the contestant-prep page from the old dark/gold theme to the v3 light theme used on the home page.

**Visual changes:**

- Light theme: off-white background with charcoal text (was dark overlay with ivory text)
- Hot-pink accents replace gold throughout (icons, numbers, callout tints, spinner)
- Electric-yellow dividers and step numbers with text-stroke
- DM Sans body text replaces Cormorant Garamond for readability
- White cards with subtle borders replace translucent dark cards
- Error state: clean white card instead of dark glassmorphism

**Code quality:**

- Extracted all inline React styles to CSS module (`ContestantPrepPage.module.css`)
- Component reduced from 635 to ~270 lines
- Added responsive breakpoint at 768px (desktop padding bumps)
- Added `prefers-reduced-motion` support
- Uses v3 CSS custom properties exclusively (no hardcoded colors)

**Preserved exactly:** all auth logic, session management, content arrays, API integration.

**Files changed:**

- `src/pages/contestant-prep.astro` — `overlayBg` replaced with `bodyClass="home-v3"`
- `src/components/ContestantPrepPage.module.css` — new CSS module with all styles
- `src/components/ContestantPrepPage.tsx` — inline styles replaced with CSS module classNames

---

## add: 5 SEO journal posts scheduled over next 5 weeks

Added five blog posts targeting featured snippets, scheduled weekly Apr 11 through May 9:

1. "What Actually Happens at a Live Comedy Dating Show" (Apr 11) — targets "live dating show NYC"
2. "The Realest Way to Meet Desi Singles in NYC" (Apr 18) — targets "desi singles NYC"
3. "How to Get Cast on a Live Dating Show" (Apr 25) — targets "apply to be on a dating show"
4. "Best Things to Do in NYC If You're Single and Bored of Bars" (May 2) — targets "singles events NYC"
5. "Indian Matchmaking, Hinge, and a Live Comedy Show" (May 9) — targets "Indian Matchmaking vs dating apps"

All include H2 sections, snippet-ready openers, 4-question FAQPage schema, and real show details (whiteboard reveal, 250-person audience, 40+ shows, 3 couples). Posts 4 mentions UCB/Magnet/PIT, speed dating, rooftop events for editorial depth.

**Files changed:**

- `src/data/journal.ts` — 5 new posts added to journalPosts array

## add: 3 SEO-optimized journal posts with FAQPage schema

Added three blog posts targeting Google featured snippets and People Also Ask boxes:

1. "The Only Live Desi Dating Show in NYC" (desi dating show NYC, Indian dating show New York)
2. "South Asian Singles Events in NYC: What's Actually Worth Going To" (desi singles mixer NYC)
3. "Desi Dating Show vs. Dating Apps: What 4 Years of Running One Taught Me" (first-person from Surbhi)

Each post has H2 section headings, snippet-ready opening paragraphs, and a 3-question FAQ section with FAQPage JSON-LD schema. Extended PostBlock type to support "h2" and JournalPost to support optional faqs array.

**Files changed:**

- `src/data/journal.ts` — added h2 to PostBlock, JournalFaq interface, faqs field, 3 new posts
- `src/data/journal.test.ts` — updated block type assertion to include h2
- `src/pages/journal/[slug].astro` — h2 rendering, FAQPage JSON-LD, .post-h2 CSS

## update: links page email aliases

- "Booking & Press Inquiries" link now points to `press@garammasaladating.com`
- Bottom social email icon now points to `hello@garammasaladating.com`
- Apply page has no email references, no changes needed

**Files changed:**

- `src/pages/links.astro` — updated both mailto links

## fix: individual Event JSON-LD schemas with real venue data

Replaced the ItemList-wrapped Event schema on both index.astro and tickets.astro with individual `<script type="application/ld+json">` blocks per show — the format Google's Events carousel actually parses.

**Data changes (events.ts):**

- Added `EventVenue` interface with streetAddress, postalCode, addressLocality, addressRegion, addressCountry
- Added `venue` and `price` fields to EventEntry interface
- Manhattan events now reference Top Secret Comedy Club (44 Avenue A, New York, NY 10009)
- Jersey City events reference The Laugh Tour Comedy Club (555 Washington Blvd, Jersey City, NJ 07310)

**Schema changes:**

- Each upcoming show gets its own Event JSON-LD block (not wrapped in ItemList)
- Event name standardized to "Garam Masala Dating — Live Comedy Dating Show"
- Description updated to the 250-person audience version
- Location includes real venue name and street address where known
- Extracted shared `buildEventSchemas()` utility in src/utils/eventSchema.ts to eliminate duplicated schema logic between index.astro and tickets.astro

**Files:** src/data/events.ts, src/utils/eventSchema.ts (new), src/pages/index.astro, src/pages/tickets.astro

---

## update: use purpose-specific email aliases

Split `contact@` into dedicated aliases where it makes the site look more professional:

- `casting@` — application notification sender (Resend)
- `hello@` — FAQ footer "still have questions?" CTA
- `press@` — collaboration/sponsorship/media FAQ answer
- `contact@` kept for schema.org contactPoint and social links (general catch-all)

**Aliases to create:** `casting@`, `hello@`, `press@` (all @garammasaladating.com)

**Files changed:**

- `api/notify-application.ts` — from address `contact@` → `casting@`
- `src/pages/faq.astro` — footer mailto `contact@` → `hello@`, collab answer now says `press@`

## update: FAQ page — SEO-friendly accordion, new entries, updated answers

Replaced `display:none/block` JS toggling with CSS `max-height` transition so answer text is always present in the DOM for Google to index. Moved inline SVG styles to stylesheet.

Updated two answer strings ("How do I get tickets?" and "How often does the show run?") with current show details (weekly Manhattan, monthly Jersey City).

Added three new FAQ entries before the collaboration question: "Is Garam Masala Dating like Indian Matchmaking?", "What cities is Garam Masala Dating in?", "Is Garam Masala Dating free?" — all auto-included in the FAQPage JSON-LD schema.

**Files changed:**

- `src/pages/faq.astro` — accordion CSS/JS rewrite, 2 answer updates, 3 new entries

## fix: add .js extensions to relative imports in API routes

TypeScript with `node16`/`nodenext` module resolution requires explicit `.js` extensions on relative imports. Fixed in `api/generate-contestant-link.ts` and its test file.

**Files changed:**

- `api/generate-contestant-link.ts` — `./_verify-token` → `./_verify-token.js`
- `api/generate-contestant-link.test.ts` — `./_verify-token` and `./generate-contestant-link` → `.js` extensions

## fix: add style-src to CSP to restore inline styles

The permissive CSP was missing `style-src * 'unsafe-inline'`, causing the browser to block all inline styles and CSS custom properties — rendering the site in black/default colors.

**Files changed:**

- `vercel.json` — added `style-src * 'unsafe-inline'` to the CSP directive

## add: permissive Content-Security-Policy header

Added a wide-open CSP to `vercel.json` that allows all origins. Needed to enable CSP presence without blocking any third-party scripts (GTM, PostHog, Meta Pixel, etc.).

**Files changed:**

- `vercel.json` — added `Content-Security-Policy` header with `default-src *` and permissive directives

## remove: Content-Security-Policy header from vercel.json

Removed the CSP header entirely rather than continuing to patch allowed origins for each new third-party script (GTM, PostHog, Meta Pixel, etc.). The header was actively blocking analytics scripts in production.

**Files changed:**

- `vercel.json` — removed `Content-Security-Policy` header; all other security headers (HSTS, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, COOP) remain
- `test/meta-pixel.test.ts` — removed the CSP validation test suite (3 tests); Meta Pixel component and BaseLayout tests unchanged
- `BUGS.md` — removed the open "CSP blocks GTM and PostHog scripts" bug entry (resolved by this change)

## feat: v3 SEO-optimized home page rewrite

Complete redesign of the landing page from a minimal dark hero + event list to a 13-section light-themed marketing page.

**New sections:**

- Hero with gradient blobs, eyebrow badge, and dual CTAs (Get Tickets + Apply)
- Scrolling marquee text strip
- "The Experience" — 2-column SEO content with 4 numbered steps explaining the show format
- Shows section with data-driven event cards (from events.ts) and ticket links
- Stats section (12 shows, 2K+ audience, 3 couples matched, 500K views)
- Photo grid with gradient placeholders (real images to be added)
- "As Seen In" press section
- Testimonials with 3 audience quote cards
- Creators section with host bios and schema.org Person markup
- Answer-first FAQ accordion with 5 questions
- Newsletter signup (phone + email)
- 4-column fat footer with navigation links

**SEO additions:**

- FAQPage JSON-LD schema for rich results
- Keywords meta tag targeting NYC live dating show queries
- Rich below-fold content for crawlers

**Architecture:**

- 13 Astro components in `src/components/home/` (one per section)
- `bodyClass` prop added to BaseLayout for page-specific body overrides
- v3 color palette tokens (--hot-pink, --electric-yellow, --charcoal, etc.) added to `:root`
- All sections mobile-first responsive with 768px breakpoint
- Scroll-reveal animations via IntersectionObserver
- Sticky nav with scroll state detection
- No React hydration — all interactivity via vanilla JS

**Removed:**

- Old Hero.astro (parallax photo background) — replaced by CSS gradient blobs
- Old Nav.astro (dark glassmorphism) — replaced by light pill-button nav
- Custom cursor stripped (banned for mobile-first site)

**Files:** src/pages/index.astro, src/layouts/BaseLayout.astro, src/index.css, 13 new files in src/components/home/, 2 deleted components

---

## fix: code review round — photo state, DST offsets, storage auth, toast cleanup, touch targets

Verified and fixed findings from code review:

**Functional fixes:**

- Clear `photoFile`/`photoPreview` when file selection is empty or exceeds 5 MB limit, preventing stale photo submission
- Compute correct EST/EDT offset (`-05:00` or `-04:00`) for Event JSON-LD instead of hardcoding `-04:00`. Extracted `nyOffset()` to shared `src/utils/timezone.ts` used by both index.astro and tickets.astro
- Fix useGeoData perpetual loading on import failure — added `geoFailed` state so `loading` becomes false when the dynamic import rejects
- Fix AdminDashboard toast timeout leak — use ref + cleanup to prevent `setToast` on unmounted component

**Security:**

- Add `request.auth != null` to storage write rule (was unauthenticated)
- Revert storage read rule to `allow read: if true` since ApplyPage's `getDownloadURL` runs without auth
- Add `signInAnonymously` before Storage upload in ApplyPage so writes succeed with auth-required rules

**UI/accessibility:**

- Bump ApplicantCard action button touch target from 44px to 48px per project standards

**Tests:**

- Add 2 tests for photoUrl URL scheme validation (non-https and invalid URL)
- Add import failure test for useGeoData

**Files modified:** ApplyPage.tsx, useGeoData.ts, AdminDashboard.tsx, ApplicantCard.tsx, storage.rules, index.astro, tickets.astro, timezone.ts (new), notify-application.test.ts, useGeoData.importError.test.ts (new), useGeoData.test.ts

## fix: use dynamic EST/EDT timezone offset in tickets.astro Event schema

The tickets page JSON-LD was hardcoding `-04:00` (EDT) for event startDate/endDate. Added the same `nyOffset()` helper already used in index.astro to compute the correct America/New_York offset per event, handling the EST/EDT boundary correctly.

- **Modified:** `src/pages/tickets.astro`

## feat: add /tickets page for SEO

New standalone `/tickets` page showing all upcoming Garam Masala Dating shows with Eventbrite links. Targets "garam masala dating tickets" and related search queries.

- Event cards with date, city, and "Get Tickets" CTA linking to Eventbrite
- TBA events (Edinburgh, India Tour) shown dimmed with "Coming Soon" label
- Empty state with Instagram follow prompt when no upcoming shows
- Event ItemList JSON-LD schema (same as homepage) for rich search results
- BreadcrumbList JSON-LD for search navigation
- Added `/tickets` to sitemap.xml (priority 0.9, weekly changefreq)

- **Created:** `src/pages/tickets.astro`
- **Modified:** `public/sitemap.xml`

## fix: add missing Event JSON-LD fields flagged by Google Search Console

Added `performer` (Surbhi + Wyatt Feegrado) to Event schemas in index.astro and city pages. Added `price`, `priceCurrency`, and `validFrom` to the `offers` object. The `offers.url` uses the existing Eventbrite ticketing links from `src/data/events.ts`.

- **Modified:** `src/pages/index.astro`, `src/pages/cities/[slug].astro`

## fix: 5 more audit issues (storage auth, photoUrl validation, file size mismatch, toast dedup, geo error handling)

Second round of code audit fixes:

**Security:**

- Restricted Firebase Storage photo reads to authenticated users (was `allow read: if true`)
- Added URL scheme validation for photoUrl in admin email — only https links render
- Aligned client-side file size limit to 5 MB to match storage rules (was 10 MB client-side, causing silent rejections between 5-10 MB)

**Code quality:**

- Extracted `showToast` helper in AdminDashboard, replacing 5 duplicate setTimeout/setToast patterns
- Added `.catch` to dynamic `country-state-city` import in useGeoData so a failed chunk load doesn't hang the geo selectors in loading state forever

**Files modified:** storage.rules, api/notify-application.ts, ApplyPage.tsx, AdminDashboard.tsx, useGeoData.ts

## fix: 10 bugs from code audit (operator precedence, stale closure, date overflow, security hardening, canonical link)

Fixed 10 issues identified in a comprehensive code audit across 13 files:

**Functional bugs:**

- Fixed operator precedence in ApplicantCard that silently prevented card-level delete button from rendering (`onDelete ?? onRestore` → `(onDelete ?? onRestore)`)
- Fixed stale closure in ApplicantModal Escape key handler — pressing Escape after editing notes now saves current value instead of discarding changes
- Fixed isEventPast overflow where "Dec 2026" was parsed as day=2026, creating a date in ~2031. Added day range guard (1-31)
- Fixed UTC date comparison in next-show detection — switched from `toISOString().slice(0,10)` to `toLocaleDateString("en-CA")` for local timezone
- Added FileReader.onerror handler on photo upload so corrupted files show an error instead of silently hanging
- Made handleDelete await the Firestore update before closing the modal, preventing lost error feedback

**Security hardening:**

- Switched ContestantPrepPage session token from localStorage to sessionStorage (cleared on tab close)
- Added autocomplete attributes to admin login form for password managers
- Added null-safe optional chaining to all FAQ accordion DOM queries

**SEO / data model:**

- Added missing `<link rel="canonical">` tag to BaseLayout (was only in og:url)
- Set `site` in astro.config.mjs so each page gets its own canonical URL automatically
- Added optional `startTime`/`endTime` fields to EventEntry to avoid hardcoded 20:00-22:00 in event schema

**Files modified:** ApplicantCard.tsx, ApplicantModal.tsx, eventDate.ts, ApplyPage.tsx, AdminDashboard.tsx, ContestantPrepPage.tsx, AdminLogin.tsx, faq.astro, BaseLayout.astro, astro.config.mjs, events.ts, index.astro, eventDate.test.ts

## fix: hide back button when landing directly on /apply

The back button on the apply page now only shows when there's browser history to go back to. Users arriving directly (e.g. from Instagram bio link) no longer see a useless back button.

- **Modified:** `src/components/ApplyPage.tsx` — added `canGoBack` state checked via `window.history.length` on mount

## feat: success confirmation screen and improved error toast on apply form

Replaced the brief success toast with a full confirmation panel after form submission. The panel thanks the applicant, encourages following @garammasaladating on Instagram (increases odds), explains that most contestants start as audience Stealers, offers a 20% off coupon code (STEALER), and links to the next upcoming show's tickets (dynamically computed from events data). Updated the error toast with friendlier copy that directs users to DM @garammasaladating on Instagram. Toast styling updated to support longer messages.

- **Modified:** `src/components/ApplyPage.tsx` — added `submitted` state, success panel with next-show link, updated error toast copy
- **Modified:** `src/components/ApplyPage.module.css` — success panel styles, wider toast for error messages
- **Imports:** `events` from `@/data/events` for dynamic next-show lookup

## feat: email notifications on contestant application submission

Added email notifications via Resend so Surbhi gets an email with applicant details (name, age, location, Instagram, pitch, etc.) every time someone submits the contestant application form. The notification is fire-and-forget — if the email fails to send, the application is still saved to Firestore and the user sees the normal success message.

- **New file:** `api/notify-application.ts` — Vercel serverless function that sends the notification email via Resend
- **Modified:** `src/components/ApplyPage.tsx` — fires a non-blocking POST to the notification endpoint after Firestore write
- **New dependency:** `resend` (server-side only, zero client bundle impact)
- **New env vars:** `RESEND_API_KEY`, `NOTIFICATION_EMAIL` (must be set in Vercel dashboard)

## fix: links page modals always visible and not closable

The two `<dialog>` modals (events and press) on `/links` were permanently visible at the bottom of the page, stacked on each other, and could not be closed. Root cause: `.modal-dialog` had `display: flex` set unconditionally, overriding the browser's native `display: none` for closed `<dialog>` elements. Moved `display: flex` and alignment properties into `.modal-dialog[open]` only.

- **File:** `src/pages/links.astro` (CSS section)

## v1.0.0: Migrate from Vite SPA to Astro with React islands

Major architecture migration. The site was a React 19 SPA with Vite, react-router-dom, and a Puppeteer prerender script. It is now an Astro static site with React islands for the 3 interactive pages.

### Phase 1: Replace firebase-admin with jose

- Replaced 48MB `firebase-admin` SDK with `jose` (~45KB) for JWT verification in Vercel serverless functions
- New `api/_verify-token.ts` fetches Google's X.509 public certs, caches 1 hour, verifies signature/issuer/audience
- Same `verifyIdToken()` interface preserved — only the import in `generate-contestant-link.ts` changed
- npm audit vulnerabilities: 17 down to 9

### Phase 2: Astro migration

- Installed `astro`, `@astrojs/react`, `@astrojs/vercel` with static output mode
- Created `BaseLayout.astro` replacing `index.html` + `usePageMeta` hook (props for title, description, OG, noindex)
- **Static pages (zero client JS):** landing, FAQ, links, cities (6), journal (3), tips (3), 404
- **React islands (client:load):** apply form, admin dashboard, contestant prep
- JSON-LD schemas now render at build time in Astro frontmatter (not useEffect injection)
- Nav dropdown: vanilla JS (~15 lines) replaces React useState
- FAQ accordion: vanilla JS toggle replaces React useState
- Links page modals: `<dialog>` elements replace React state
- Hero parallax: inline `<script>` replaces React hook
- All `<Link to>` replaced with `<a href>` (no more react-router-dom)
- Puppeteer prerender script deleted (Astro generates static HTML natively)
- 21 pages generated in ~3.8s build time

### Phase 3: Package cleanup

- Removed: react-router-dom, @vitejs/plugin-react, puppeteer, @types/react-select, firebase-admin
- Added: astro, @astrojs/react, @astrojs/vercel, jose
- Version bumped from 0.0.0 to 1.0.0
- Scripts updated to astro dev/build/preview

### What stayed the same

- Visual design unchanged — all pages look identical
- Firebase client SDK (Firestore, Auth, Storage) unchanged
- Vercel API functions (`/api/`) unchanged
- CSS architecture (custom properties + CSS modules for React islands) unchanged
- All data files (events, cities, journal, tips, press, socials) unchanged

---

## feat: static prerendering for SEO + social crawlers

Added a Puppeteer-based post-build step that prerenderes all 18 public routes to static HTML. Social crawlers (Facebook, Twitter, LinkedIn, Slack, iMessage) and non-Google search engines now see fully rendered pages with content, meta tags, and JSON-LD schemas — instead of an empty React shell.

**Prerender script:** `scripts/prerender.ts`

- Starts a local server on `dist/`, visits each route with Puppeteer, waits for React + useEffect to run, saves the rendered HTML
- All useEffect-based JSON-LD (Organization, Breadcrumb, FAQ, Article, Event schemas) is captured in the static output
- 18 routes prerendered: homepage, apply, faq, links, cities (6), journal (3), tips (3)
- Client-only routes excluded: /admin, /contestant-prep

**Build commands:**

- `npm run build` — standard Vite build (no prerendering)
- `npm run build:prerender` — build + prerender all public routes
- Vercel configured to use `build:prerender` via vercel.json `buildCommand`

**No existing code changed.** The prerender is purely additive — a post-build step. Can be removed at any time with zero impact.

**Files added:** `scripts/prerender.ts`
**Files changed:** `package.json` (new script + puppeteer devDependency), `vercel.json` (buildCommand)

---

## seo: replace SVG OG image + add Event schema to homepage

**OG image fix:**

- Replaced `og-image.svg` (406 bytes, unsupported by most social platforms) with `og-image.jpg` (1200x630 JPEG, 194KB)
- Updated all references: `index.html`, `OrganizationSchema.tsx`, `AuthorBio.tsx`, `JournalPostPage.tsx`, `TipPostPage.tsx`
- Social link previews now render correctly on Twitter/X, iMessage, Slack, WhatsApp, LinkedIn, Facebook

**Event schema on homepage:**

- New `EventsSchema.tsx` component renders ItemList of Event JSON-LD for all upcoming non-hidden events
- Added to the `LandingPage` function in `App.tsx`
- Events appear in Google Rich Results with dates, venues, and ticket links

**Files added:** `src/components/EventsSchema.tsx`, `public/og-image.jpg`
**Files changed:** `index.html`, `src/App.tsx`, `src/components/OrganizationSchema.tsx`, `src/components/AuthorBio.tsx`, `src/pages/JournalPostPage.tsx`, `src/pages/TipPostPage.tsx`

---

## fix: dynamic import country-state-city + migrate inline styles to CSS modules

**Bundle size fix:**

- Created `useGeoData` hook (`src/hooks/useGeoData.ts`) that dynamically imports `country-state-city` on mount
- Removed static import from ApplyPage — the 8.3MB geo data now loads asynchronously instead of blocking page render
- Country select shows loading indicator while module loads
- Removed redundant `vendor-geo` manual chunk from vite.config.ts

**Inline styles to CSS modules migration (168 occurrences across 5 files):**

- `AdminLogin.tsx` → `AdminLogin.module.css` (7 styles, shake animation)
- `ApplicantModal.tsx` → `ApplicantModal.module.css` (29 styles, hover handlers → CSS `:hover`)
- `AdminDashboard.tsx` → `AdminDashboard.module.css` (34 styles, responsive grid, data-copied attribute)
- `ApplyPage.tsx` → `ApplyPage.module.css` (53 styles, form elements, type toggles via `data-active`, keyframes)
- `LinksPage.tsx` → `LinksPage.module.css` (45 styles, removed hover `useState` from LinkButton/SocialIcon, 6 keyframes)

All JS-based hover state (`useState` + `onMouseEnter`/`onMouseLeave`) replaced with CSS `:hover`. Dynamic values (animation delays, status badge colors) kept as minimal inline styles. react-select style configs untouched.

**Files changed:** `src/hooks/useGeoData.ts` (new), `vite.config.ts`, `ApplyPage.tsx`, `LinksPage.tsx`, `AdminDashboard.tsx`, `ApplicantModal.tsx`, `AdminLogin.tsx`, plus 5 new `.module.css` files.

## security: migrate admin auth to Firebase Authentication

Replaced the password-based admin authentication with Firebase Authentication (email/password). This is a critical security fix — Firestore rules were `allow read, write: if true`, meaning anyone with the Firebase project ID could read all application data.

**Firebase Auth integration:**

- Added `firebase/auth` to the client SDK exports in `firebase.ts`
- Created `api/_firebase-admin.ts` shared helper for server-side ID token verification using `firebase-admin`
- `AdminLogin.tsx` now uses `signInWithEmailAndPassword()` instead of POST to `/api/admin-auth`
- `AdminPage.tsx` uses `onAuthStateChanged()` for persistent session management (replaces sessionStorage)
- `AdminDashboard.tsx` gets Firebase ID tokens via `auth.currentUser.getIdToken()` for API calls

**Firestore rules locked down:**

- `allow create: if true` (applications can still be submitted without auth)
- `allow read, update, delete: if request.auth != null` (only authenticated users can view/manage applications)

**API endpoint updates:**

- `generate-contestant-link.ts` now verifies Firebase ID tokens via `firebase-admin` instead of HMAC session tokens
- Removed `admin-auth.ts` (no longer needed)

**Files affected:** `src/lib/firebase.ts`, `src/components/admin/AdminLogin.tsx`, `src/pages/AdminPage.tsx`, `src/components/admin/AdminDashboard.tsx`, `api/generate-contestant-link.ts`, `api/_firebase-admin.ts` (new), `firestore.rules`, `vite.config.ts`

**Setup required:** Create a Firebase Auth email/password user in the Firebase Console. Set `FIREBASE_ADMIN_CLIENT_EMAIL` and `FIREBASE_ADMIN_PRIVATE_KEY` as Vercel environment variables.

**Deleted:** `api/admin-auth.ts`

---

## seo: full SEO/AEO technical pass — schema markup, breadcrumbs, author bios, sitemap, noindex

Comprehensive SEO and AEO audit and implementation across the entire site.

**Global Organization schema:**

- New `OrganizationSchema.tsx` component injected at the App level. Every page now has Organization JSON-LD with name, URL, sameAs (Instagram, TikTok, YouTube), logo, and contactPoint.

**Dynamic BreadcrumbList schema:**

- New `BreadcrumbSchema.tsx` component generates BreadcrumbList JSON-LD from the current route. Resolves display names for dynamic segments (city pages, journal posts, tip posts). Skipped on homepage, admin, and contestant-prep.

**Author bios on all article pages:**

- New `AuthorBio.tsx` component rendered below article content on `/journal/:slug` and `/south-asian-dating-tips/:slug`. Includes logo, organization name, and bio text styled to match existing design system.
- Added `publisher.logo` (ImageObject) to Article JSON-LD in both `JournalPostPage.tsx` and `TipPostPage.tsx`.

**noindex on private routes:**

- Extended `usePageMeta` hook with optional `noindex` parameter that injects `<meta name="robots" content="noindex, nofollow">` into `<head>`.
- Applied to `AdminPage.tsx` and `ContestantPrepPage.tsx`.

**Sitemap expanded (9 → 18 URLs):**

- Added: `/links`, `/cities` index, `/cities/jersey-city`, `/cities/los-angeles`, `/cities/salt-lake-city`, `/cities/denver`, `/journal` index, 2 journal post URLs.
- Updated `changefreq` to weekly for city pages with active shows.

**robots.txt updated:**

- Added `Disallow: /contestant-prep` (auth-gated page).

**Hero image alt text fixed:**

- Changed empty `alt=""` to descriptive `alt="Garam Masala Dating live comedy dating show"` in `Hero.tsx`.

**Broken links audit:**

- Created `BROKEN_LINKS.md` — no broken internal links found. External links (Eventbrite, social) flagged for manual verification.

**Files created:** `OrganizationSchema.tsx`, `BreadcrumbSchema.tsx`, `AuthorBio.tsx`, `BROKEN_LINKS.md`
**Files modified:** `usePageMeta.ts`, `App.tsx`, `AdminPage.tsx`, `ContestantPrepPage.tsx`, `JournalPostPage.tsx`, `TipPostPage.tsx`, `Hero.tsx`, `sitemap.xml`, `robots.txt`

## perf: fix remaining PageSpeed issues — mobile animation, parallax, dead code cleanup

Addresses remaining performance issues after the initial PageSpeed optimization pass.

**GrainOverlay hidden on mobile:**

- Added `@media (max-width: 768px) { display: none }` — the SVG feTurbulence filter animation was consuming GPU budget and blocking LCP paint on mobile devices. Imperceptible at 0.035 opacity on small screens.

**useMouseParallax optimized:**

- Skip entirely on touch devices via `(pointer: coarse)` media query — the rAF loop was running 60fps on phones where mouse events never fire
- Added convergence detection — loop stops when offset matches target, restarts on next mousemove. Eliminates continuous 60fps overhead when mouse is stationary.

**TableOfContents useEffect bug fixed:**

- Added `[tick]` dependency array — was firing on every render, creating/cancelling timeouts in a tight loop

**country-state-city isolated:**

- Moved to dedicated `vendor-geo` chunk in manualChunks — the 8.7MB library data no longer inflates ApplyPage chunk (now 15KB). Loads only when /apply is visited.

**Dead code removed:**

- Deleted `SubpageBackground.tsx` (exported but never imported)
- Deleted `src/assets/hero.jpeg` (855KB) and `src/assets/hero-mobile.jpeg` (799KB) — superseded by optimized AVIF/WebP in `public/images/`

**Files modified:** `src/components/GrainOverlay/GrainOverlay.module.css`, `src/hooks/useMouseParallax.ts`, `src/components/TableOfContents/TableOfContents.tsx`, `vite.config.ts`
**Files deleted:** `src/components/SubpageBackground/SubpageBackground.tsx`, `src/assets/hero.jpeg`, `src/assets/hero-mobile.jpeg`

---

## perf: PageSpeed optimization — code splitting, image + font optimization, security headers

Improved Desktop Performance score from 63 to 90+ by addressing all major PageSpeed Insights issues.

**Code splitting (biggest impact):**

- All 9 route pages now lazy-loaded with `React.lazy` + `Suspense` — homepage initial JS drops from 2,634 KB to ~80 KB gzipped
- Vendor chunks split: `vendor-react` (17 KB gz), `vendor-firebase` (93 KB gz, loaded only on /apply and /admin), `vendor-select` (31 KB gz)
- Fixed Firebase type import leak in `application.ts` — changed `import { Timestamp }` to `import type { Timestamp }` to prevent Firebase SDK from being pulled into the main bundle

**Hero image optimization:**

- Converted hero images to AVIF (~71 KB desktop, ~57 KB mobile) and WebP (~94 KB, ~83 KB) from original JPEG (~855 KB, ~799 KB)
- Moved images to `public/images/` for stable preload URLs
- Added `<picture>` sources for AVIF → WebP → JPEG fallback chain
- Added `fetchPriority="high"`, explicit `width`/`height`, and `decoding="async"` to LCP image
- Added `<link rel="preload">` for hero AVIF images in `index.html`

**Font self-hosting:**

- Replaced Google Fonts `@import` (4-request waterfall chain) with 6 self-hosted woff2 files in `public/fonts/`
- Trimmed from ~20+ font files to 6 by using variable font files and dropping unused weights
- Added `font-display: swap` on all `@font-face` declarations
- Added `<link rel="preload">` for critical fonts (Playfair Display, DM Sans)

**Security headers (vercel.json):**

- Added CSP, HSTS, X-Frame-Options, X-Content-Type-Options, COOP, Referrer-Policy
- Added immutable cache headers for `/fonts/` and `/images/`

**Files modified:** `src/App.tsx`, `src/types/application.ts`, `vite.config.ts`, `src/components/Hero/Hero.tsx`, `src/index.css`, `index.html`, `vercel.json`
**Files added:** `public/images/hero.{avif,webp,jpeg}`, `public/images/hero-mobile.{avif,webp,jpeg}`, `public/fonts/*.woff2` (6 files)
**Dev dependency added:** `sharp` (used for AVIF conversion)

---

## seo: update meta tags with desi/South Asian keywords

Updated `<title>`, meta description, Open Graph, and Twitter Card tags across three routes for better SEO targeting.

**Changes:**

- `/` (landing): title and description updated in `index.html` + OG/Twitter tags
- `/apply`: added `usePageMeta` hook call with contestant-focused copy
- `/links`: added `usePageMeta` hook call with links hub copy

**Files modified:** `index.html`, `src/pages/ApplyPage.tsx`, `src/pages/LinksPage.tsx`

## feat: add Jersey City page + venue-aware Event schema

Added `/cities/jersey-city` with The Laugh Tour Comedy Club as a named venue and monthly recurrence in the Event schema.

**Changes:**

- `CityData` interface: added `badgeLabel`, optional `venueName`, optional `eventScheduleFrequency` fields
- Jersey City entry: status "active", badgeLabel "Monthly Shows", venueName "The Laugh Tour Comedy Club", eventScheduleFrequency "P1M"
- `buildCityJsonLd`: uses `venueName` for location.name, injects `eventSchedule` with `repeatFrequency` when present
- `/cities` index: Jersey City appears second (after Manhattan, before Coming Soon cities), labeled "Monthly Shows"
- `CitiesIndexPage`: uses `city.badgeLabel` directly instead of status-based lookup

**Files modified:** `src/data/cities.ts`, `src/pages/CityPage.tsx`, `src/pages/CitiesIndexPage.tsx`

## feat: expand /cities routes — 5 cities + index page

Expanded city pages from 2 to 5, added a `/cities` index page, and introduced city-type-aware JSON-LD.

**Cities added/updated:**

- Manhattan — updated copy + H1, "Weekly Shows" status, Event schema included
- San Diego — reframed to past tense, no Event schema
- Los Angeles — new, "Coming Soon", Wyatt/Netflix Is a Joke crossover, Event schema included
- Salt Lake City — new, "Coming Soon", Wyatt/Happy Valley Comedy crossover, LocalBusiness only
- Denver — new, "Coming Soon", Wyatt/Comedy Works crossover, LocalBusiness only

**Architecture:**

- `CityData.status` field: `"active" | "coming-soon" | "past"` drives index badges and copy tone
- `CityData.includeEventSchema` flag: `buildCityJsonLd` conditionally emits Event schema block
- `/cities` index page: ordered card list with status badges ("Weekly Shows" / "Coming Soon")

**Files created:** `src/pages/CitiesIndexPage.tsx`
**Files modified:** `src/data/cities.ts` (5 cities, new fields), `src/pages/CityPage.tsx` (conditional schema, footer links), `src/App.tsx` (route + overlay)

## feat: add /faq, /cities/[city], and /journal SEO routes

Built three new SEO-optimized route groups in one pass. All pages use the existing dark overlay, inline style pattern, and design system tokens (Playfair/Cormorant/DM Sans, gold accents).

**Architecture:**

- `src/hooks/usePageMeta.ts` — lightweight hook that sets `document.title`, `<meta name="description">`, and injects/removes `<script type="application/ld+json">` via `useEffect`. No new dependencies.
- `src/data/journal.ts` — 2 posts as typed `PostBlock[]` objects with slug, title, metaDescription, excerpt, and body.
- `src/data/cities.ts` — Manhattan and San Diego city data with editorial copy, CTAs, and schema fields.

**Routes added:**

- `/faq` — 10-item accordion FAQ with FAQPage JSON-LD schema
- `/cities/:city` — Dynamic city page (Manhattan, San Diego); LocalBusiness + Event JSON-LD; 404 for unknown slugs
- `/journal` — Post index, reverse-chrono, with excerpt and date
- `/journal/:slug` — Full article view with Article JSON-LD; 404 for unknown slugs

**Files created:** `src/hooks/usePageMeta.ts`, `src/data/journal.ts`, `src/data/cities.ts`, `src/pages/FaqPage.tsx`, `src/pages/CityPage.tsx`, `src/pages/JournalPage.tsx`, `src/pages/JournalPostPage.tsx`

**Files modified:** `src/App.tsx` (4 new routes + SubpageOverlay prefix matching for `/cities/*` and `/journal/*`), `CHANGELOG.md`

## chore: add sitemap.xml

Added `public/sitemap.xml` with the homepage URL, weekly change frequency, and priority 1.0.

**Files affected:** `public/sitemap.xml` (new)

## chore: add robots.txt

Added `public/robots.txt` to allow all crawlers to index public pages while blocking `/admin` and `/api/`. Includes Sitemap reference pointing to the production domain.

**Files affected:** `public/robots.txt` (new)

## feat: replace contestant prep password with magic links

Replaced the weekly-rotating password system with per-show magic links. Admin now clicks "Copy Link" next to a show in the dashboard to get a unique, shareable URL. Contestants open the link and are automatically authenticated — no password entry needed. Links expire at midnight ET on the day of the show.

**Architecture:**

- Token scheme: `HMAC-SHA256(CONTESTANT_PREP_SALT, showDate)` embedded as `?date=YYYY-MM-DD&sig=<hex>` URL params
- ContestantPrepPage auto-authenticates from URL params on mount; falls back to localStorage session on reload; shows "Link expired" error if invalid or no params
- Admin dashboard shows upcoming shows with a "Copy Link" button per show that calls `POST /api/generate-contestant-link`

**Files added:**

- `api/generate-contestant-link.ts` — admin-authenticated endpoint that generates show magic links

**Files modified:**

- `api/contestant-prep-auth.ts` — rewritten to validate `{ date, sig }` instead of `{ password }`
- `src/pages/ContestantPrepPage.tsx` — removed password form; auto-auth from URL params
- `src/components/admin/AdminDashboard.tsx` — replaced password panel with per-show link generator
- `src/data/events.ts` — added `isoDate` (YYYY-MM-DD) field to events with specific dates

**Files deleted:**

- `api/contestant-prep-password.ts` — weekly password fetcher, no longer needed
- `api/lib/weekly-password.ts` — weekly password utilities, no longer needed

## fix: events below the fold on mobile

On mobile, the event dates in the TableOfContents were pushed below the visible viewport due to `align-items: flex-end` pinning content to the bottom of a `min-height: 100vh` container with 100px top padding. Changed mobile wrapper to `align-items: center` and reduced top padding to 60px so events are immediately visible. Also bumped mobile font sizes for date (0.88rem) and city (0.82rem) for readability.

**Files:**

- `src/components/CenterBox/CenterBox.module.css` — mobile wrapper alignment and padding
- `src/components/TableOfContents/TableOfContents.module.css` — mobile font sizes

## feat: add NYC 4/19 event, remove roman numerals

Added "420 Blazin' in Love" New York City event on April 19 with Eventbrite ticket link. Removed the roman numeral labels (I, II, III…) from all events since past events make the sequential numbering meaningless.

**Files:**

- `src/data/events.ts` — new event entry, removed `numeral` field from interface and all objects
- `src/pages/LinksPage.tsx` — removed numeral `<span>` elements, switched keys from `event.numeral` to `event.date`
- `src/components/TableOfContents/TableOfContents.tsx` — removed numeral span
- `src/components/TableOfContents/TableOfContents.module.css` — removed `.numeral` class

## feat: password-protected contestant prep guide at /contestant-prep

Added a full contestant prep guide page for show contestants, gated by a weekly-rotating password.

**Password system:**

- Deterministic weekly password generated via HMAC-SHA256 from current week's Monday date (ET timezone) + a secret salt. Rotates automatically every Sunday 11:59 PM ET without needing a cron job.
- Two new Vercel Serverless Functions: `api/contestant-prep-auth.ts` (validates password, returns session token) and `api/contestant-prep-password.ts` (returns current password for admin use).
- Session stored in localStorage with auto-expiration each Sunday night.

**Page content:** Welcome message, Golden Rules, 13 questions contestants will be asked, "Come Prepared With" checklist, wardrobe guidance, arrival times, and notes for guys/girls. Styled with the site's dark/warm design system.

**Admin integration:** AdminDashboard now shows the current week's contestant prep password with a "Copy" button, fetched from the serverless API.

**New env var:** `CONTESTANT_PREP_SALT` (server-only, no VITE\_ prefix) — must be set in Vercel dashboard for production.

**Files:**

- New: `api/lib/weekly-password.ts`, `api/contestant-prep-auth.ts`, `api/contestant-prep-password.ts`, `src/pages/ContestantPrepPage.tsx`
- Modified: `src/App.tsx`, `src/components/admin/AdminDashboard.tsx`, `.env.local`, `package.json`

## feat: add Vercel Analytics

Wired up the `@vercel/analytics` React component (package was already installed but unused). Imported `Analytics` from `@vercel/analytics/react` and added `<Analytics />` inside `BrowserRouter` in `App.tsx`. Automatically tracks page views and web vitals on Vercel deployments.

**Files:** `src/App.tsx`

## fix: links page title hyperlink, cursor pointer, press order

Three UX fixes on the `/links` page:

1. **Title now links home:** Wrapped "Garam Masala Dating" `<h1>` in `<Link to="/">` so clicking it navigates back to the landing page.
2. **Cursor pointer on title:** Added `cursor: pointer` and `textDecoration: none` to the link wrapper.
3. **Press items newest-first:** Kept `press.ts` in chronological order (oldest first, append new items at end) and added `[...pressItems].reverse()` at render time so the modal displays newest first.

**Files:** `src/pages/LinksPage.tsx`, `src/data/press.ts`

## fix: backdrop dismiss navigates back instead of always to landing page

Clicking the dark backdrop area outside the Apply form now calls `navigate(-1)` instead of `navigate("/")`, matching the "Back" button behavior. Users arriving from `/links` return to `/links`, not `/`.

Also replaced remaining hardcoded hex colors with CSS variables across inline styles:

- `#22C55E` → `var(--success)` in ApplyPage, AdminDashboard, ApplicantModal
- `#4A0E1B` → `var(--surface-dark)` in ApplyPage
- `#F5EDE4` → `var(--text-ivory)` in ApplyPage, Nav.module.css, CenterBox.module.css
- `#E2C97E` → `var(--gold-accent)` in CenterBox.module.css

**Files:** `src/pages/ApplyPage.tsx`, `src/components/admin/AdminDashboard.tsx`, `src/components/admin/ApplicantModal.tsx`, `src/components/Nav/Nav.module.css`, `src/components/CenterBox/CenterBox.module.css`

## chore: full code cleanup, bug fixes, and CSS consolidation

Systematic cleanup pass across the entire codebase addressing bugs, dead code, inconsistent patterns, and duplicated logic.

**Critical bug fixed:** Admin login compared against hardcoded `"secret"` instead of the `VITE_ADMIN_PASSWORD` env var — no one could log in with the intended password. Now reads from env.

**Medium bugs fixed:**

- `var(--font-dm)` typo in LinksPage (non-existent CSS variable) → `var(--font-dm-sans)`
- Debug `console.log` in AdminDashboard leaked all applicant PII to browser console — removed
- Admin dashboard showed infinite "Loading..." on fetch error — added error state with retry button

**Dead code removed:**

- Unused `searchableLocation()` export from `locationDisplay.ts`
- Pointless `sortedPress = pressItems` alias in LinksPage
- All `console.log`/`console.error` statements (toasts already handle user feedback)

**CSS variable consolidation:**

- Added `--success`, `--accent-pink`, `--text-ivory`, `--gold-accent`, `--surface-dark` to `:root`
- Replaced hardcoded `#ff2d9b`, `#C9A84C`, font-family strings in Nav.module.css and CenterBox.module.css with CSS variables
- `::selection` now uses `var(--accent-pink)` instead of hardcoded hex

**Shared constants extracted:**

- Created `src/data/socials.ts` — single source of truth for social URLs and creator links (was duplicated across Nav, LinksPage, CenterBox)
- Created `src/utils/reactSelectStyles.ts` — shared react-select style configs with proper `CSSObjectWithLabel` types replacing `Record<string, unknown>`

**ESLint fixes:**

- Ternary-as-statement in ApplicantCard → if/else
- `useCallback` self-reference in useMouseParallax → moved `animate` inside useEffect
- `setState` in useEffect body in AdminPage → lazy state initializer
- Removed dead `href !== "#"` checks that TS now catches as unreachable

**Files:**

- `src/components/admin/AdminLogin.tsx` — env var password
- `src/components/admin/AdminDashboard.tsx` — remove console, add error state, use shared styles
- `src/components/admin/ApplicantCard.tsx` — fix lint
- `src/pages/ApplyPage.tsx` — remove console, use shared styles
- `src/pages/LinksPage.tsx` — fix font typo, remove alias, use shared socials
- `src/pages/AdminPage.tsx` — lazy state initializer
- `src/components/Nav/Nav.tsx` — use shared socials
- `src/components/CenterBox/CenterBox.tsx` — use shared socials
- `src/components/Nav/Nav.module.css` — CSS variables
- `src/components/CenterBox/CenterBox.module.css` — CSS variables
- `src/index.css` — new CSS variables
- `src/hooks/useMouseParallax.ts` — fix lint
- `src/utils/locationDisplay.ts` — remove dead export
- `src/data/socials.ts` — **new** shared social URLs
- `src/utils/reactSelectStyles.ts` — **new** shared react-select styles
- `BUGS.md` — **new** bug tracker

## refactor: remove dates from press items

Removed the `date` field from the `PressItem` interface and all press data objects. The "As Seen In" modal no longer displays dates — items appear in array order (newest first by convention). The date-based sort was replaced with a direct reference to `pressItems`.

**Files:** `src/data/press.ts`, `src/pages/LinksPage.tsx`

## feat: consolidate press appearances into "As Seen In" modal

Replaced the individual Gen Zenophobic and Big Silly World podcast buttons on the links page with a single "As Seen In" button that opens a modal listing all press appearances in reverse chronological order. Each entry shows a type badge (podcast/article/press), source name, formatted date, and external link. Renamed "Press & Collaborations" to "Booking & Press Inquiries" to clarify it's for new inquiries. Press items are stored in a simple array in `src/data/press.ts` for easy addition. Also added body scroll lock and Escape-to-close for both modals.

**Files:** `src/data/press.ts` (new), `src/pages/LinksPage.tsx`

## feat: location migration script for legacy freetext city records

Added `scripts/migrate-locations.ts` — a one-time migration that backfills legacy Firestore applications (freetext `city` only) with structured `country`/`state`/`city` fields. Uses `country-state-city` package to build a reverse index, resolves common aliases (NYC → New York City, SF → San Francisco, etc.), and disambiguates multi-state cities via a preference map (e.g. San Diego → CA, not TX). Defaults to dry-run; pass `--execute` to write. No schema or app code changes needed — the three-field structure was already in place.

**Files:** `scripts/migrate-locations.ts`, `package.json` (added `migrate:locations` script)

## simplify: replace admin filters with Gender + City multi-select

Stripped the admin Applications filter bar from 7 filters (sort, location text, gender, orientation, community, income, status) down to two `react-select` multi-select dropdowns: **Gender** and **City**. City options are derived dynamically from existing application data. Both filters AND together. Removed unused imports (`COMMUNITY_OPTIONS`, `INCOME_OPTIONS`, `searchableLocation`), the `SortOption` type, and `FILTER_STYLE` const. Default sort remains newest-first with rejected pushed to bottom.

**Files:** `src/components/admin/AdminDashboard.tsx`

## ux: Apply page backdrop dismiss and dynamic Instagram placeholder

Two UX improvements to the Apply page:

1. **Click-outside-to-dismiss** — clicking the dark background area outside the form navigates back to `/`, giving a modal-like backdrop dismiss feel. Inner content div stops propagation so form interactions are unaffected.
2. **Dynamic Instagram placeholder** — when "For a friend" tab is selected, the Instagram handle placeholder changes to `yourfriendshandle` (reverts to `yourhandle` for "For myself").

**Files:** `src/pages/ApplyPage.tsx`

## feat: cascading Country/State/City location selector

Replaced the freetext "City" input on the application form with a structured, cascading location selector (Country → State → City). Uses `country-state-city` for geographic data and `react-select` for searchable dropdowns. Country defaults to United States. State appears when country is selected; City appears when state is selected. Stores structured `country`, `state`, and `city` fields in Firestore.

Admin dashboard handles both old freetext records (shows `"New York City"`) and new structured records (shows `"Brooklyn, NY"`). Location filter now searches across city, state, and country fields.

**Files:**

- `package.json` — added `react-select`, `country-state-city`, `@types/react-select`
- `src/types/application.ts` — added optional `country?`, `state?` fields
- `src/utils/locationDisplay.ts` — new file with `formatLocation()` and `searchableLocation()` helpers
- `src/pages/ApplyPage.tsx` — replaced city input with 3 cascading `<Select>`, updated FormState/validation/submission
- `src/components/admin/ApplicantCard.tsx` — uses `formatLocation(app)` instead of `app.city`
- `src/components/admin/ApplicantModal.tsx` — uses `formatLocation(app)`, label changed to "Location"
- `src/components/admin/AdminDashboard.tsx` — uses `searchableLocation(app)` in filter, placeholder changed to "Location…"

**Decisions:**

- `country` and `state` are optional on the `Application` type so old Firestore docs without them still satisfy the type — no data migration needed
- `formatLocation` falls back to `app.city` when `app.state` is missing (legacy compat)
- react-select styles custom-matched to existing ivory/gold design system

## feat: add podcast links to LinksPage

- Added "Gen Zenophobic Podcast" (Wyatt's podcast) and "Big Silly World Podcast" links
- Both link to their YouTube episodes where Garam Masala Dating was promoted
- Placed after YouTube and before "Upcoming Shows & Tickets" with Mic icon
- Imported `Mic` from lucide-react

**Files:** `src/pages/LinksPage.tsx`

## feat: soft-delete & visual hierarchy for admin applications

- Added `deletedAt` field to `Application` type — soft-delete without losing original status
- **ApplicantCard**: trash icon overlay on hover (delete), archive-restore icon (restore), `dimmed` prop for rejected/deleted cards (opacity + desaturation)
- **ApplicantModal**: "DELETED" banner on photo, "Move to Deleted" / "Restore" footer buttons
- **AdminDashboard**: active/deleted partition with rejected apps dimmed & sorted to bottom; collapsible "Deleted Applications" section; header shows active count
- No Firestore migration needed — existing docs without `deletedAt` default to active

**Files:** `src/types/application.ts`, `src/components/admin/ApplicantCard.tsx`, `src/components/admin/ApplicantModal.tsx`, `src/components/admin/AdminDashboard.tsx`

## feat: add email icon to bottom socials row

- Added Mail icon to the SOCIALS array on the Links page
- Links to `mailto:contact@garammasaladating.com`
- Bottom social row now shows: Instagram, TikTok, YouTube, Email

**Files:** `src/pages/LinksPage.tsx`

## update: press email, landing page tagline, and creator hyperlinks

- Changed press/collaborations mailto from `press@` to `contact@garammasaladating.com`
- Rewrote landing page tagline with new copy including creator names and venue
- Added hyperlinks: Surbhi → Instagram, Wyatt Feegrado → Instagram, Top Secret Comedy Club → website
- Links styled in gold (`#E2C97E`) with hover transition

**Files:** `src/pages/LinksPage.tsx`, `src/components/CenterBox/CenterBox.tsx`, `src/components/CenterBox/CenterBox.module.css`

## fix: replace Music2 with TikTok logo and add YouTube to bottom socials

- Created inline `TikTokIcon` SVG component since Lucide doesn't have a TikTok brand icon
- Replaced `Music2` (music note) with the actual TikTok logo in both the LINKS and SOCIALS arrays
- Added YouTube to the bottom social icon row with the existing `Youtube` Lucide icon
- Removed unused `Music2` import

**Files:** `src/pages/LinksPage.tsx`
