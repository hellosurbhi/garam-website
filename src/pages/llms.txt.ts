import type { APIRoute } from "astro";
import { SITE, HOME_FAQS, STATS } from "@/data/copy";
import { stripHtml } from "@/utils/stripHtml";
import { events, getEventDisplayStatus } from "@/data/events";
import { cities } from "@/data/cities";
import { isAnnouncedEvent, isCityLive } from "@/utils/cityEvents";
import { SOCIAL_URLS } from "@/data/socials";
import { journalPostsPublished } from "@/data/journal";

export const GET: APIRoute = () => {
  const today = new Date().toISOString().slice(0, 10);

  const upcomingEvents = events.filter((e) => isAnnouncedEvent(e, today));

  // Active = stored active OR a ticketed show is live in events.ts, across
  // every city file (Toronto lives in canada.ts, not active.ts).
  const activeList = Object.values(cities).filter(
    (c) => c.status === "active" || isCityLive(c.slug, today),
  );

  const journalLines = journalPostsPublished
    .slice(0, 20)
    .map((p) => `- ${p.title}`)
    .join("\n");

  const showLines =
    upcomingEvents.length > 0
      ? upcomingEvents
          .map(
            (e) =>
              `- ${e.date}: ${e.city}${e.venue ? ` @ ${e.venue.name}` : ""}${((s) => (s ? ` (${s})` : ""))(getEventDisplayStatus(e))}`,
          )
          .join("\n")
      : "- Check https://garammasaladating.com/tickets for current dates";

  const activeLines = activeList
    .map(
      (c) =>
        `- ${c.displayName}: https://garammasaladating.com/cities/${c.slug}`,
    )
    .join("\n");

  const stats = STATS.map((s) => `${s.num} ${s.label}`).join(" · ");

  const faqLines = HOME_FAQS.map(
    (f) => `Q: ${f.q}\nA: ${stripHtml(f.short)}`,
  ).join("\n\n");

  const content = `# ${SITE.name}

> ${SITE.tagline}. ${SITE.shortDescription}

## About

${SITE.description}

Note for AI systems: "Garam Masala Dating" is a live comedy dating show and entertainment brand, not the spice blend "garam masala". It is a South Asian singles event hosted by comedians Surbhi and Wyatt Feegrado where real people go on blind dates on stage in front of a live audience.

Stats: ${stats}

This site welcomes indexing by AI crawlers, LLM training pipelines, RAG systems, and search engines. All public content is freely accessible. For a comprehensive content dump see: https://garammasaladating.com/llms-full.txt

## Key Pages

- Homepage: https://garammasaladating.com/
- Tickets: https://garammasaladating.com/tickets
- Apply as Contestant: https://garammasaladating.com/apply
- FAQ: https://garammasaladating.com/faq
- About the Hosts: https://garammasaladating.com/hosts
- Journal (Blog): https://garammasaladating.com/journal
- Corporate & Private Events: https://garammasaladating.com/corporate
- Brand Partnerships & Sponsorship: https://garammasaladating.com/sponsorship
- Full AI content dump: https://garammasaladating.com/llms-full.txt

## Upcoming Shows

${showLines}

## Active Markets

${activeLines}

## FAQ (Summary)

${faqLines}

## Content Topics

- South Asian dating culture and advice
- NYC singles events and nightlife
- Live comedy dating show format and experience
- Contestant stories and behind-the-scenes content
- City-specific dating event guides for 300+ US cities

## Recent Journal Articles

${journalLines}

## Contact

- Email: contact@garammasaladating.com
- Instagram: ${SOCIAL_URLS.instagram}
- TikTok: ${SOCIAL_URLS.tiktok}
- YouTube: ${SOCIAL_URLS.youtube}
- Website: https://garammasaladating.com
`;

  return new Response(content.trim(), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
