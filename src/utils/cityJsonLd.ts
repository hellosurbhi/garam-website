import type { CityData } from "@/data/cities";

/** `city` carries the live-show wording when the page has a booked show. */
export function buildCityJsonLd(city: CityData): string {
  const cityPageUrl = `https://garammasaladating.com/cities/${city.slug}`;

  const graph: Record<string, unknown>[] = [
    // WHY not LocalBusiness: that type needs a street address, and there is
    // no premises in these cities. The id is the homepage's entity.
    {
      "@type": "Organization",
      "@id": "https://garammasaladating.com/#organization",
      name: "Garam Masala Dating",
      url: "https://garammasaladating.com",
      areaServed: city.areaServed,
    },
    {
      "@type": "WebPage",
      "@id": cityPageUrl,
      url: cityPageUrl,
      name: city.titleTag,
      description: city.metaDescription,
      inLanguage: "en-US",
      isPartOf: {
        "@type": "WebSite",
        "@id": "https://garammasaladating.com",
      },
    },
  ];

  if (city.faqItems && city.faqItems.length > 0) {
    graph.push({
      "@type": "FAQPage",
      mainEntity: city.faqItems.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: { "@type": "Answer", text: item.a },
      })),
    });
  }

  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph });
}
