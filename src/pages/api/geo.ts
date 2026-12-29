import type { APIRoute } from "astro";
import { events } from "@/data/events";
import { classifyVisitor } from "@/lib/visitorMarket.server";

export const prerender = false;

function decodeCity(city: string | null): string | undefined {
  if (!city) return undefined;
  try {
    return decodeURIComponent(city);
  } catch (error) {
    // Malformed optional location data must not break the signup form.
    if (error instanceof URIError) return undefined;
    throw error;
  }
}

export const GET: APIRoute = ({ request }) => {
  const headers = request.headers;

  // Vercel IP headers are absent in local dev — return a plausible stub so
  // attribution flows can be tested without a live deployment.
  if (import.meta.env.DEV) {
    return new Response(
      JSON.stringify({
        city: "New York",
        region: "NY",
        country: "US",
        latitude: "40.7128",
        longitude: "-74.0060",
        timezone: "America/New_York",
        visitor: classifyVisitor(
          { city: "New York", region: "NY", country: "US" },
          events,
        ),
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      },
    );
  }

  const geo = {
    city: decodeCity(headers.get("x-vercel-ip-city")),
    region: headers.get("x-vercel-ip-country-region") ?? undefined,
    country: headers.get("x-vercel-ip-country") ?? undefined,
    timezone: headers.get("x-vercel-ip-timezone") ?? undefined,
  };

  return new Response(
    JSON.stringify({ ...geo, visitor: classifyVisitor(geo, events) }),
    {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "private, max-age=3600",
      },
    },
  );
};
