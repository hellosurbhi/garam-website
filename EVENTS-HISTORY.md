# Show history log

Permanent record of every show change: cancellations, date moves, time moves, roster changes and removals. Newest first. Shows are NEVER deleted from `src/data/events.ts`; a canceled show keeps its entry with `status: "canceled"`. This file exists because deletions used to erase history that the owner wants kept.

## Log

- 2026-12-29: Added Dallas Apr 11 2027 (Dallas Comedy Club, 5 PM to 7 PM Central) and Vancouver Apr 18 2027 (Little Mountain Gallery, 8 PM to 10 PM Pacific) with no ticket link yet.
- 2026-12-28: Philadelphia moved from Jan 31 to Jan 17 2027, still 6:30 PM to 8 PM at Next In Line Comedy, same Eventbrite listing.
- 2026-12-25: Los Angeles Dec 27 (Lyric Hyperion Theater) taken off the site: `status: "canceled"`, entry kept. The Los Angeles city page body now asks for waitlist signups instead of pointing at a show.

- 2026-12-24: Added Toronto Apr 3 2027 at Comedy Bar Danforth (Main Stage, 2800 Danforth Avenue), 5 PM to 7 PM Eastern, tickets on the venue's own page, $35.75 CAD general admission.
- 2026-12-14: Boston Jan 16 2027 ticket link added (City Winery Boston, start moved from 7 PM to 7:30 PM, 9:30 PM end). Added Philadelphia Jan 31 2027 at Next In Line Comedy, 6:30 PM to 8 PM, Eventbrite.

- 2026-12-01: Added Boston Jan 16 2027 (City Winery Boston) and Manhattan Jan 29 2027 (The Loft at City Winery NYC) with no ticket link yet. Both show as Notify Me cards until `url` is set. Venue, 7 PM start, 9 PM end and the Boston street address are confirmed; only the ticket link is pending.
- 2026-11-11: Chicago December 4 and San Diego December 24 scheduled shows withdrawn. Both records retained as canceled. Both cities remain eligible for the ranked Notify Me list; no market exclusion was added.

- 2026-11-11: Open December 27 Los Angeles ticket sales through Lyric Hyperion Eventbrite, 7:30 PM to 9:30 PM Pacific at Lyric Hyperion Theater & Cafe. Correct December 26 San Francisco from 5 PM to 7 PM to 6 PM to 8 PM Pacific at The Faight Collective. Preserve both original slugs and date history.

- 2026-11-05: Mark Austin November 19, Houston November 20, San Antonio November 21 and Dallas November 22 placeholders canceled using the shared event status. Keep their historical entries and allow the cities to appear as undated waitlists according to demand.

- 2026-11-05: Add Chicago December 4, 2026 with Notify Me and no ticket link. On the tickets page, replace the fixed undated roster with the top ten unique city waitlists excluding cities with upcoming listed shows. Texas placeholder dates remain excluded from this page.

- 2026-11-03: Added the City Winery ticket link for the November 13 Manhattan show, with a 7:30 PM start, 9:30 PM end and $36 listed price. Removed the ticket placeholder status.

- 2026-10-24: Tour reshuffle. Manhattan placeholder moved from Dec 12 to Nov 13, San Diego from Nov 15 to Dec 24, San Francisco from Nov 14 to Dec 26 (same Eventbrite link and 5 PM to 7 PM time), Los Angeles from Nov 13 to Dec 27. Placeholders added with email capture only, no tickets yet: Austin Nov 19, Houston Nov 20, San Antonio Nov 21, Dallas Nov 22.
- 2026-10-22: San Francisco Nov 14 added (5 PM to 7 PM, The Faight Collective, Cuffing Season Coming edition). Placeholder dates added with email capture only, no tickets yet: Los Angeles Nov 13, San Diego Nov 15 and Manhattan Dec 12 at The Loft at City Winery NYC.
- 2026-10-11: Philadelphia announced for Dec 6 at 6:30 PM at Next In Line Comedy, BYOB, tickets on the venue's Eventbrite.
- 2026-09-28: Philadelphia moved from Sep 27 to Oct 4, still 7:30 PM at Next In Line Comedy. Chicago announced for Oct 24 at 6 PM at The Lincoln Lodge.
- 2026-08-26: Aug 30 Washington DC show start time moved from 8 PM to 6 PM (end time moved from 10 PM to 8 PM accordingly), date unchanged, still DC Comedy Loft.
- 2026-08-26: Manhattan regular show venue changed from Top Secret Comedy Club to City Winery NYC (The Loft at City Winery NYC, 25 11th Ave), future/general copy only (homepage, tickets page, Manhattan city page, journal articles, llms-full feed). Past show entries and the VENUE_TOP_SECRET constant are untouched; the Oct 11 All Stars show already used City Winery NYC before this change.
- 2026-08-14: Notify-me roster changed to the standing three: Los Angeles, San Francisco and New York (Manhattan). Chicago and Houston removed from the roster. Edison's TBA card taken off the site (`hidden: true`, entry kept).
- 2026-08-14: Aug 16 Manhattan "Cuffing Season" at Top Secret canceled. Entry restored with `status: "canceled"` after briefly being deleted the same day (commit 9ff0b67, reverted by this change).
- 2026-08-03: Boston show moved from Aug 2 to Aug 13, start moved from 6 PM to 7 PM, still Elephant & Castle (commit f4b006f).
- 2026-07-10: Philadelphia rescheduled from TBA to Aug 28 at Next In Line Comedy, start moved from 7:30 PM to 7 PM (commit c632e66).
- 2026-07-07: Jul 11 Edison date canceled, entry moved to TBA (commit 1b80acf, which deleted the date outright; date recorded here).
- 2026-07-07: Jul 12 Philadelphia date canceled, entry moved to TBA (commit 1b80acf, same deletion pattern; date recorded here).
- 2026-06-17: NYC "Cuffing Season" moved from Aug 2 to Aug 16 (commit cc577f5).
- 2026-05-20: Notify-me roster changed from Los Angeles, San Diego to Los Angeles, Chicago, Houston (commit efe3f5c).
- 2026-04-29: NYC Pride moved from Jun 14 to Jun 21 (commit 165df6b).
- 2026-04-29: Notify-me roster: San Francisco dropped after its May 10 show was confirmed (commit 165df6b).
- 2026-04-21: Jersey City moved from Apr 26 to May 3 (commit e14b755).
- 2026-04-08: Edinburgh TBA and India Tour Dec 2026 removed from the site data; the site never had a live ticket link for either (commit e0af623).
- 2026-04-04: Apr 19 NYC and Apr 26 Jersey City start times set to 6 PM (commit 8c25bee).
- 2026-03-27: Apr 4 Chicago hidden from the site without deleting the entry, reason unrecorded (commit f5124be).
- 2026-02-17: Early season lineup replaced (commit 4e3817a). Feb 28 NYC moved to Feb 22. Mar 14 NYC St Patrick's moved to Mar 15. Apr 11 NYC, May 9 Los Angeles, Jun 6 London and Jul 4 NYC removed from the site data; the site never had a live ticket link for any of them.

## How to change a show (for future sessions)

- Cancel: set `status: "canceled"` on the entry, add a `note`, add a line here. Never delete the entry.
- Move a date: update `isoDate` and `date`, set `previousDate` to the old date, add a `note`, add a line here.
- Time or venue change: update the fields, add a line here.
- Notify Me roster: homepage and tickets share five markets ranked from unique explicit-location emails across leads and applications. Update metro aliases in `src/data/waitlistMarkets.ts` when needed and record intentional policy changes here.
- Venue constants are permanent too: never delete one, even if no event references it anymore.
- Deleting an event entry is never correct, no matter how the request is phrased.
