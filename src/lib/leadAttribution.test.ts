import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import {
  getVisitor,
  watchVisitor,
  bootstrapLeadAttribution,
  buildLeadAttribution,
  getGeoCity,
} from "./leadAttribution";

describe("bootstrapLeadAttribution", () => {
  beforeEach(() => {
    sessionStorage.clear();
    // Set up default window.location
    Object.defineProperty(window, "location", {
      value: {
        pathname: "/apply",
        search: "",
      },
      writable: true,
      configurable: true,
    });
    Object.defineProperty(document, "referrer", {
      value: "",
      writable: true,
      configurable: true,
    });
  });

  afterEach(() => {
    sessionStorage.clear();
    delete (window as unknown as Record<string, unknown>).posthog;
  });

  it("stores landing page in sessionStorage", () => {
    bootstrapLeadAttribution();
    expect(sessionStorage.getItem("gmd-landing-page")).toBe("/apply");
  });

  it("does not overwrite landing page on subsequent call", () => {
    bootstrapLeadAttribution();
    Object.defineProperty(window, "location", {
      value: { pathname: "/tickets", search: "" },
      writable: true,
      configurable: true,
    });
    bootstrapLeadAttribution();
    expect(sessionStorage.getItem("gmd-landing-page")).toBe("/apply");
  });

  it("stores referrer host from document.referrer", () => {
    Object.defineProperty(document, "referrer", {
      value: "https://www.google.com/search?q=dating",
      writable: true,
      configurable: true,
    });
    bootstrapLeadAttribution();
    expect(sessionStorage.getItem("gmd-referrer-host")).toBe("www.google.com");
  });

  it("skips referrer when document.referrer is empty", () => {
    Object.defineProperty(document, "referrer", {
      value: "",
      writable: true,
      configurable: true,
    });
    bootstrapLeadAttribution();
    expect(sessionStorage.getItem("gmd-referrer-host")).toBeNull();
  });

  it("stores UTM parameters from URL", () => {
    Object.defineProperty(window, "location", {
      value: {
        pathname: "/apply",
        search:
          "?utm_source=instagram&utm_medium=social&utm_campaign=spring2026&utm_content=bio&utm_term=dating",
      },
      writable: true,
      configurable: true,
    });
    bootstrapLeadAttribution();
    expect(sessionStorage.getItem("gmd-utm-source")).toBe("instagram");
    expect(sessionStorage.getItem("gmd-utm-medium")).toBe("social");
    expect(sessionStorage.getItem("gmd-utm-campaign")).toBe("spring2026");
    expect(sessionStorage.getItem("gmd-utm-content")).toBe("bio");
    expect(sessionStorage.getItem("gmd-utm-term")).toBe("dating");
  });

  it("stores paid click ids from URL", () => {
    Object.defineProperty(window, "location", {
      value: {
        pathname: "/apply",
        search: "?fbclid=fb-click-id&gclid=g-click-id",
      },
      writable: true,
      configurable: true,
    });
    bootstrapLeadAttribution();
    expect(sessionStorage.getItem("gmd-fbclid")).toBe("fb-click-id");
    expect(sessionStorage.getItem("gmd-gclid")).toBe("g-click-id");
  });

  it("skips UTM parameters that are not present", () => {
    Object.defineProperty(window, "location", {
      value: { pathname: "/apply", search: "?utm_source=ig" },
      writable: true,
      configurable: true,
    });
    bootstrapLeadAttribution();
    expect(sessionStorage.getItem("gmd-utm-source")).toBe("ig");
    expect(sessionStorage.getItem("gmd-utm-medium")).toBeNull();
    expect(sessionStorage.getItem("gmd-utm-campaign")).toBeNull();
  });

  it("handles malformed referrer URL gracefully", () => {
    Object.defineProperty(document, "referrer", {
      value: "not-a-valid-url",
      writable: true,
      configurable: true,
    });
    bootstrapLeadAttribution();
    expect(sessionStorage.getItem("gmd-referrer-host")).toBeNull();
  });

  it("falls back to / when pathname is empty", () => {
    Object.defineProperty(window, "location", {
      value: { pathname: "", search: "" },
      writable: true,
      configurable: true,
    });
    bootstrapLeadAttribution();
    expect(sessionStorage.getItem("gmd-landing-page")).toBe("/");
  });

  it("does not store empty string UTM values", () => {
    Object.defineProperty(window, "location", {
      value: { pathname: "/apply", search: "?utm_source=" },
      writable: true,
      configurable: true,
    });
    bootstrapLeadAttribution();
    // utm_source="" is falsy, should not be stored
    expect(sessionStorage.getItem("gmd-utm-source")).toBeNull();
  });

  it("does not overwrite UTM values on second bootstrap call", () => {
    Object.defineProperty(window, "location", {
      value: {
        pathname: "/apply",
        search: "?utm_source=first&utm_medium=first",
      },
      writable: true,
      configurable: true,
    });
    bootstrapLeadAttribution();
    Object.defineProperty(window, "location", {
      value: {
        pathname: "/apply",
        search: "?utm_source=second&utm_medium=second",
      },
      writable: true,
      configurable: true,
    });
    bootstrapLeadAttribution();
    expect(sessionStorage.getItem("gmd-utm-source")).toBe("first");
    expect(sessionStorage.getItem("gmd-utm-medium")).toBe("first");
  });

  it("does not store referrer with empty hostname", () => {
    Object.defineProperty(document, "referrer", {
      value: "https://",
      writable: true,
      configurable: true,
    });
    bootstrapLeadAttribution();
    expect(sessionStorage.getItem("gmd-referrer-host")).toBeNull();
  });
});

describe("buildLeadAttribution", () => {
  beforeEach(() => {
    sessionStorage.clear();
    Object.defineProperty(window, "location", {
      value: { pathname: "/apply", search: "" },
      writable: true,
      configurable: true,
    });
    Object.defineProperty(document, "referrer", {
      value: "",
      writable: true,
      configurable: true,
    });
    delete (window as unknown as Record<string, unknown>).posthog;
    // Resolve geo fetch immediately with empty data so tests don't hang or
    // wait for the 1500ms race timeout.
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response("{}", { status: 200 }),
    );
  });

  afterEach(() => {
    sessionStorage.clear();
    delete (window as unknown as Record<string, unknown>).posthog;
    vi.restoreAllMocks();
  });

  it("returns required fields: source, sourcePage, landingPage", async () => {
    const result = await buildLeadAttribution({ source: "apply-page" });
    expect(result.source).toBe("apply-page");
    expect(result.sourcePage).toBe("/apply");
    expect(result.landingPage).toBe("/apply");
  });

  it("uses sessionStorage landing page when available", async () => {
    sessionStorage.setItem("gmd-landing-page", "/tickets");
    const result = await buildLeadAttribution({ source: "apply-page" });
    expect(result.landingPage).toBe("/tickets");
  });

  it("falls back to current pathname when landing page not in sessionStorage", async () => {
    const result = await buildLeadAttribution({ source: "apply-page" });
    expect(result.landingPage).toBe("/apply");
  });

  it("includes referrerHost when present in sessionStorage", async () => {
    sessionStorage.setItem("gmd-referrer-host", "www.google.com");
    const result = await buildLeadAttribution({ source: "apply-page" });
    expect(result.referrerHost).toBe("www.google.com");
  });

  it("omits referrerHost when not in sessionStorage", async () => {
    const result = await buildLeadAttribution({ source: "apply-page" });
    expect(result).not.toHaveProperty("referrerHost");
  });

  it("includes UTM fields when present in sessionStorage", async () => {
    sessionStorage.setItem("gmd-utm-source", "instagram");
    sessionStorage.setItem("gmd-utm-medium", "social");
    sessionStorage.setItem("gmd-utm-campaign", "spring");
    sessionStorage.setItem("gmd-utm-content", "bio");
    sessionStorage.setItem("gmd-utm-term", "dating");
    const result = await buildLeadAttribution({ source: "apply-page" });
    expect(result.utmSource).toBe("instagram");
    expect(result.utmMedium).toBe("social");
    expect(result.utmCampaign).toBe("spring");
    expect(result.utmContent).toBe("bio");
    expect(result.utmTerm).toBe("dating");
  });

  it("includes paid click ids when present in sessionStorage", async () => {
    sessionStorage.setItem("gmd-fbclid", "fb-click-id");
    sessionStorage.setItem("gmd-gclid", "g-click-id");
    const result = await buildLeadAttribution({ source: "apply-page" });
    expect(result.fbclid).toBe("fb-click-id");
    expect(result.gclid).toBe("g-click-id");
  });

  it("omits UTM fields when not in sessionStorage", async () => {
    const result = await buildLeadAttribution({ source: "apply-page" });
    expect(result).not.toHaveProperty("utmSource");
    expect(result).not.toHaveProperty("utmMedium");
    expect(result).not.toHaveProperty("utmCampaign");
    expect(result).not.toHaveProperty("utmContent");
    expect(result).not.toHaveProperty("utmTerm");
  });

  it("includes posthogDistinctId when posthog returns non-empty string", async () => {
    (window as unknown as Record<string, unknown>).posthog = {
      get_distinct_id: () => "ph-user-123",
    };
    const result = await buildLeadAttribution({ source: "apply-page" });
    expect(result.posthogDistinctId).toBe("ph-user-123");
  });

  it("excludes posthogDistinctId when it is whitespace-only", async () => {
    (window as unknown as Record<string, unknown>).posthog = {
      get_distinct_id: () => "   ",
    };
    const result = await buildLeadAttribution({ source: "apply-page" });
    expect(result).not.toHaveProperty("posthogDistinctId");
  });

  it("excludes posthogDistinctId when posthog is undefined", async () => {
    const result = await buildLeadAttribution({ source: "apply-page" });
    expect(result).not.toHaveProperty("posthogDistinctId");
  });

  it("includes sourceCitySlug when provided", async () => {
    const result = await buildLeadAttribution({
      source: "city-page",
      sourceCitySlug: "manhattan",
    });
    expect(result.sourceCitySlug).toBe("manhattan");
  });

  it("excludes sourceCitySlug when not provided", async () => {
    const result = await buildLeadAttribution({ source: "apply-page" });
    expect(result).not.toHaveProperty("sourceCitySlug");
  });

  it("excludes posthogDistinctId when posthog returns a number", async () => {
    (window as unknown as Record<string, unknown>).posthog = {
      get_distinct_id: () => 12345,
    };
    const result = await buildLeadAttribution({ source: "apply-page" });
    expect(result).not.toHaveProperty("posthogDistinctId");
  });

  it("excludes posthogDistinctId when posthog returns empty string", async () => {
    (window as unknown as Record<string, unknown>).posthog = {
      get_distinct_id: () => "",
    };
    const result = await buildLeadAttribution({ source: "apply-page" });
    expect(result).not.toHaveProperty("posthogDistinctId");
  });

  /* ── Geo data in build ──────────────────────────────── */

  it("includes geoCity when present in sessionStorage", async () => {
    sessionStorage.setItem("gmd-geo-fetched", "3");
    sessionStorage.setItem("gmd-geo-city", "New York");
    const result = await buildLeadAttribution({ source: "apply" });
    expect(result.geoCity).toBe("New York");
  });

  it("includes geoRegion when present in sessionStorage", async () => {
    sessionStorage.setItem("gmd-geo-fetched", "3");
    sessionStorage.setItem("gmd-geo-region", "NY");
    const result = await buildLeadAttribution({ source: "apply" });
    expect(result.geoRegion).toBe("NY");
  });

  it("includes geoCountry when present in sessionStorage", async () => {
    sessionStorage.setItem("gmd-geo-fetched", "3");
    sessionStorage.setItem("gmd-geo-country", "US");
    const result = await buildLeadAttribution({ source: "apply" });
    expect(result.geoCountry).toBe("US");
  });

  it("includes geoTimezone when present in sessionStorage", async () => {
    sessionStorage.setItem("gmd-geo-fetched", "3");
    sessionStorage.setItem("gmd-geo-timezone", "America/New_York");
    const result = await buildLeadAttribution({ source: "apply" });
    expect(result.geoTimezone).toBe("America/New_York");
  });

  it("omits geo fields when not in sessionStorage", async () => {
    const result = await buildLeadAttribution({ source: "apply" });
    expect(result).not.toHaveProperty("geoCity");
    expect(result).not.toHaveProperty("geoRegion");
    expect(result).not.toHaveProperty("geoCountry");
    expect(result).not.toHaveProperty("geoTimezone");
  });

  it("includes all geo fields when all present", async () => {
    sessionStorage.setItem("gmd-geo-fetched", "3");
    sessionStorage.setItem("gmd-geo-city", "Boston");
    sessionStorage.setItem("gmd-geo-region", "MA");
    sessionStorage.setItem("gmd-geo-country", "US");
    sessionStorage.setItem("gmd-geo-timezone", "America/New_York");
    const result = await buildLeadAttribution({ source: "apply" });
    expect(result.geoCity).toBe("Boston");
    expect(result.geoRegion).toBe("MA");
    expect(result.geoCountry).toBe("US");
    expect(result.geoTimezone).toBe("America/New_York");
  });

  /* ── posthog edge cases ─────────────────────────────── */

  it("excludes posthogDistinctId when posthog has no get_distinct_id method", async () => {
    (window as unknown as Record<string, unknown>).posthog = {};
    const result = await buildLeadAttribution({ source: "apply" });
    expect(result).not.toHaveProperty("posthogDistinctId");
  });

  it("includes posthogDistinctId with non-empty trimmed string", async () => {
    (window as unknown as Record<string, unknown>).posthog = {
      get_distinct_id: () => "  user-abc  ",
    };
    const result = await buildLeadAttribution({ source: "apply" });
    expect(result.posthogDistinctId).toBe("  user-abc  ");
  });

  /* ── Individual UTM field inclusion ─────────────────── */

  it("includes only utmSource when only that UTM is in storage", async () => {
    sessionStorage.setItem("gmd-utm-source", "ig");
    const result = await buildLeadAttribution({ source: "apply" });
    expect(result.utmSource).toBe("ig");
    expect(result).not.toHaveProperty("utmMedium");
    expect(result).not.toHaveProperty("utmCampaign");
  });

  it("includes only utmMedium when only that UTM is in storage", async () => {
    sessionStorage.setItem("gmd-utm-medium", "social");
    const result = await buildLeadAttribution({ source: "apply" });
    expect(result.utmMedium).toBe("social");
    expect(result).not.toHaveProperty("utmSource");
  });

  it("includes only utmCampaign when only that UTM is in storage", async () => {
    sessionStorage.setItem("gmd-utm-campaign", "spring");
    const result = await buildLeadAttribution({ source: "apply" });
    expect(result.utmCampaign).toBe("spring");
    expect(result).not.toHaveProperty("utmSource");
  });

  it("includes only utmContent when only that UTM is in storage", async () => {
    sessionStorage.setItem("gmd-utm-content", "header");
    const result = await buildLeadAttribution({ source: "apply" });
    expect(result.utmContent).toBe("header");
  });

  it("includes only utmTerm when only that UTM is in storage", async () => {
    sessionStorage.setItem("gmd-utm-term", "dating");
    const result = await buildLeadAttribution({ source: "apply" });
    expect(result.utmTerm).toBe("dating");
  });

  /* ── source field ───────────────────────────────────── */

  it("source field matches the provided source parameter", async () => {
    const result = await buildLeadAttribution({ source: "tickets-page" });
    expect(result.source).toBe("tickets-page");
  });

  it("sourcePage reflects current pathname", async () => {
    Object.defineProperty(window, "location", {
      value: { pathname: "/tickets", search: "" },
      writable: true,
      configurable: true,
    });
    const result = await buildLeadAttribution({ source: "apply" });
    expect(result.sourcePage).toBe("/tickets");
  });

  it("excludes posthogDistinctId when get_distinct_id returns null", async () => {
    (window as unknown as Record<string, unknown>).posthog = {
      get_distinct_id: () => null,
    };
    const result = await buildLeadAttribution({ source: "apply" });
    expect(result).not.toHaveProperty("posthogDistinctId");
  });

  it("excludes posthogDistinctId when get_distinct_id returns undefined", async () => {
    (window as unknown as Record<string, unknown>).posthog = {
      get_distinct_id: () => undefined,
    };
    const result = await buildLeadAttribution({ source: "apply" });
    expect(result).not.toHaveProperty("posthogDistinctId");
  });

  it("excludes posthogDistinctId when get_distinct_id returns boolean true", async () => {
    (window as unknown as Record<string, unknown>).posthog = {
      get_distinct_id: () => true,
    };
    const result = await buildLeadAttribution({ source: "apply" });
    expect(result).not.toHaveProperty("posthogDistinctId");
  });

  it("does not include sourceCitySlug when it is empty string", async () => {
    const result = await buildLeadAttribution({
      source: "apply",
      sourceCitySlug: "",
    });
    expect(result).not.toHaveProperty("sourceCitySlug");
  });

  it("landingPage falls back to getPathname when sessionStorage has no landing page", async () => {
    // Do not pre-set gmd-landing-page; buildLeadAttribution calls bootstrap first,
    // which sets it, then reads it. Confirm it reads the stored value.
    const result = await buildLeadAttribution({ source: "apply" });
    expect(result.landingPage).toBe("/apply");
    expect(typeof result.landingPage).toBe("string");
  });

  it("referrerHost is undefined type when not in sessionStorage", async () => {
    const result = await buildLeadAttribution({ source: "apply" });
    expect(result.referrerHost).toBeUndefined();
  });

  it("utmSource is undefined type when not in sessionStorage", async () => {
    const result = await buildLeadAttribution({ source: "apply" });
    expect(result.utmSource).toBeUndefined();
  });

  it("geoCity is undefined type when not in sessionStorage", async () => {
    const result = await buildLeadAttribution({ source: "apply" });
    expect(result.geoCity).toBeUndefined();
  });
});

/* ── bootstrapGeoData ─────────────────────────────────── */

describe("bootstrapLeadAttribution — geo data", () => {
  beforeEach(() => {
    sessionStorage.clear();
    Object.defineProperty(window, "location", {
      value: { pathname: "/", search: "" },
      writable: true,
      configurable: true,
    });
    Object.defineProperty(document, "referrer", {
      value: "",
      writable: true,
      configurable: true,
    });
    delete (window as unknown as Record<string, unknown>).posthog;
  });

  afterEach(() => {
    sessionStorage.clear();
    vi.restoreAllMocks();
  });

  it("keeps a version 2 location when the refresh fails", async () => {
    sessionStorage.setItem("gmd-geo-fetched", "2");
    sessionStorage.setItem("gmd-geo-city", "Chicago");
    const fetchMock = vi.fn().mockRejectedValue(new Error("offline"));
    vi.stubGlobal("fetch", fetchMock);

    bootstrapLeadAttribution();
    await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledOnce());
    await Promise.resolve();

    expect(getGeoCity()).toBe("Chicago");
  });

  it("fetches geo data from /api/geo on first bootstrap", () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(new Response(JSON.stringify({}), { status: 200 }));
    bootstrapLeadAttribution();
    expect(fetchSpy).toHaveBeenCalledWith("/api/geo", { cache: "no-store" });
  });

  it("does not fetch geo data on second bootstrap", () => {
    sessionStorage.setItem("gmd-geo-fetched", "3");
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(new Response("{}", { status: 200 }));
    bootstrapLeadAttribution();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it.each([
    ["Chicago", "Chicago"],
    ["New%20York%20City", "New York City"],
    ["S%C3%A3o%20Paulo", "São Paulo"],
    ["City%2520Name", "City%20Name"],
    ["%E0%A4%A", null],
    ["", null],
  ])(
    "migrates %s once without a network dependency",
    async (stored, expected) => {
      sessionStorage.setItem("gmd-geo-fetched", "1");
      sessionStorage.setItem("gmd-geo-city", stored);
      sessionStorage.setItem("gmd-geo-region", "NY");
      sessionStorage.setItem("gmd-geo-country", "US");
      sessionStorage.setItem("gmd-geo-timezone", "America/New_York");
      const fetchSpy = vi
        .spyOn(globalThis, "fetch")
        .mockRejectedValue(new Error("offline"));
      expect(getGeoCity()).toBe(expected);
      expect(getGeoCity()).toBe(expected);
      const result = await buildLeadAttribution({ source: "test" });
      expect(result.geoCity).toBe(expected || undefined);
      expect(result.geoRegion).toBe("NY");
      expect(result.geoCountry).toBe("US");
      expect(result.geoTimezone).toBe("America/New_York");
      expect(sessionStorage.getItem("gmd-geo-fetched")).toBe("3");
      expect(fetchSpy).toHaveBeenCalledOnce();
    },
  );

  it("migrates a legacy record on immediate submission without prefill", async () => {
    sessionStorage.setItem("gmd-geo-fetched", "1");
    sessionStorage.setItem("gmd-geo-city", "New%20York%20City");
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockRejectedValue(new Error("offline"));
    const result = await buildLeadAttribution({ source: "test" });
    expect(result.geoCity).toBe("New York City");
    expect(fetchSpy).toHaveBeenCalledOnce();
  });

  it("keeps a failed lookup distinct from a completed cache without retrying", async () => {
    sessionStorage.setItem("gmd-geo-region", "stale");
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockRejectedValue(new Error("offline"));
    const result = await buildLeadAttribution({ source: "test" });
    expect(result.geoCity).toBeUndefined();
    expect(result.geoRegion).toBeUndefined();
    expect(getGeoCity()).toBeNull();
    expect(sessionStorage.getItem("gmd-geo-fetched")).toBe("failed");
    bootstrapLeadAttribution();
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });

  it("withholds stale geo fields from a failed cache without fetching", async () => {
    sessionStorage.setItem("gmd-geo-fetched", "failed");
    for (const field of ["city", "region", "country", "timezone"]) {
      sessionStorage.setItem(`gmd-geo-${field}`, "stale");
    }
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    expect(getGeoCity()).toBeNull();
    const result = await buildLeadAttribution({ source: "test" });
    expect(result.geoCity).toBeUndefined();
    expect(result.geoRegion).toBeUndefined();
    expect(result.geoCountry).toBeUndefined();
    expect(result.geoTimezone).toBeUndefined();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("does not mix incomplete old fields with a partial response", async () => {
    for (const field of ["city", "region", "country", "timezone"]) {
      sessionStorage.setItem(`gmd-geo-${field}`, "stale");
    }
    expect(getGeoCity()).toBeNull();
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ city: "Boston" })),
    );
    const result = await buildLeadAttribution({ source: "test" });
    expect(result.geoCity).toBe("Boston");
    expect(result.geoRegion).toBeUndefined();
    expect(result.geoCountry).toBeUndefined();
    expect(result.geoTimezone).toBeUndefined();
  });

  it("stores geo city from API response", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({
          city: "Boston",
          region: "MA",
          country: "US",
          timezone: "America/New_York",
        }),
        { status: 200 },
      ),
    );
    bootstrapLeadAttribution();
    // Wait for the fire-and-forget fetch to complete
    await new Promise((r) => setTimeout(r, 50));
    expect(sessionStorage.getItem("gmd-geo-city")).toBe("Boston");
    expect(sessionStorage.getItem("gmd-geo-region")).toBe("MA");
    expect(sessionStorage.getItem("gmd-geo-country")).toBe("US");
    expect(sessionStorage.getItem("gmd-geo-timezone")).toBe("America/New_York");
  });

  it("skips storing empty geo fields from API response", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ city: "Boston" }), { status: 200 }),
    );
    bootstrapLeadAttribution();
    await new Promise((r) => setTimeout(r, 50));
    expect(sessionStorage.getItem("gmd-geo-city")).toBe("Boston");
    expect(sessionStorage.getItem("gmd-geo-region")).toBeNull();
  });

  it("handles non-ok geo response gracefully", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response("error", { status: 500 }),
    );
    bootstrapLeadAttribution();
    await new Promise((r) => setTimeout(r, 50));
    expect(sessionStorage.getItem("gmd-geo-city")).toBeNull();
  });

  it("handles non-json geo response gracefully", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response("<!DOCTYPE html>", {
        status: 200,
        headers: { "content-type": "text/html" },
      }),
    );
    bootstrapLeadAttribution();
    await new Promise((r) => setTimeout(r, 50));
    expect(sessionStorage.getItem("gmd-geo-city")).toBeNull();
    expect(sessionStorage.getItem("gmd-geo-fetched")).toBe("failed");
  });

  it("handles geo fetch failure gracefully", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("offline"));
    bootstrapLeadAttribution();
    await new Promise((r) => setTimeout(r, 50));
    // Should not throw, geo data just won't be stored
    expect(sessionStorage.getItem("gmd-geo-city")).toBeNull();
  });

  it("sets gmd-geo-fetched flag on bootstrap", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response("{}", { status: 200 }),
    );
    bootstrapLeadAttribution();
    await new Promise((r) => setTimeout(r, 50));
    expect(sessionStorage.getItem("gmd-geo-fetched")).toBe("3");
  });

  it("stores only region when response has only region field", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ region: "MA" }), { status: 200 }),
    );
    bootstrapLeadAttribution();
    await new Promise((r) => setTimeout(r, 50));
    expect(sessionStorage.getItem("gmd-geo-region")).toBe("MA");
    expect(sessionStorage.getItem("gmd-geo-city")).toBeNull();
    expect(sessionStorage.getItem("gmd-geo-country")).toBeNull();
    expect(sessionStorage.getItem("gmd-geo-timezone")).toBeNull();
  });

  it("stores only country when response has only country field", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ country: "US" }), { status: 200 }),
    );
    bootstrapLeadAttribution();
    await new Promise((r) => setTimeout(r, 50));
    expect(sessionStorage.getItem("gmd-geo-country")).toBe("US");
    expect(sessionStorage.getItem("gmd-geo-city")).toBeNull();
    expect(sessionStorage.getItem("gmd-geo-region")).toBeNull();
  });

  it("stores only timezone when response has only timezone field", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ timezone: "America/New_York" }), {
        status: 200,
      }),
    );
    bootstrapLeadAttribution();
    await new Promise((r) => setTimeout(r, 50));
    expect(sessionStorage.getItem("gmd-geo-timezone")).toBe("America/New_York");
    expect(sessionStorage.getItem("gmd-geo-city")).toBeNull();
  });

  it("does not store city when geo.city is empty string", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ city: "" }), { status: 200 }),
    );
    bootstrapLeadAttribution();
    await new Promise((r) => setTimeout(r, 50));
    expect(sessionStorage.getItem("gmd-geo-city")).toBeNull();
  });

  it("does not store region when geo.region is empty string", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ region: "" }), { status: 200 }),
    );
    bootstrapLeadAttribution();
    await new Promise((r) => setTimeout(r, 50));
    expect(sessionStorage.getItem("gmd-geo-region")).toBeNull();
  });

  it("does not store country when geo.country is empty string", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ country: "" }), { status: 200 }),
    );
    bootstrapLeadAttribution();
    await new Promise((r) => setTimeout(r, 50));
    expect(sessionStorage.getItem("gmd-geo-country")).toBeNull();
  });

  it("does not store timezone when geo.timezone is empty string", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ timezone: "" }), { status: 200 }),
    );
    bootstrapLeadAttribution();
    await new Promise((r) => setTimeout(r, 50));
    expect(sessionStorage.getItem("gmd-geo-timezone")).toBeNull();
  });

  /* ── geo race condition fix ─────────────────────────── */

  it("awaits in-flight geo fetch and includes geo data when fetch resolves quickly", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ city: "Miami", country: "US" }), {
        status: 200,
      }),
    );
    // Call buildLeadAttribution immediately — no prior bootstrap, fetch is in-flight
    const result = await buildLeadAttribution({ source: "test" });
    expect(result.geoCity).toBe("Miami");
    expect(result.geoCountry).toBe("US");
  });

  it("caps the geo wait at 1500ms and returns attribution without geo when fetch is slow", async () => {
    vi.useFakeTimers();
    for (const field of ["city", "region", "country", "timezone"]) {
      sessionStorage.setItem(`gmd-geo-${field}`, "stale");
    }
    let finishFetch: (response: Response) => void = () => {};
    vi.spyOn(globalThis, "fetch").mockImplementation(
      () =>
        new Promise<Response>((resolve) => {
          finishFetch = resolve;
        }),
    );
    const buildPromise = buildLeadAttribution({ source: "test" });
    // Advance past the 1500ms race timeout
    await vi.runAllTimersAsync();
    const result = await buildPromise;
    expect(result).not.toHaveProperty("geoCity");
    expect(result.source).toBe("test");
    expect(result.geoRegion).toBeUndefined();
    expect(result.geoCountry).toBeUndefined();
    expect(result.geoTimezone).toBeUndefined();
    finishFetch(new Response(JSON.stringify({ city: "Boston" })));
    await vi.runAllTimersAsync();
    expect(getGeoCity()).toBe("Boston");
    vi.useRealTimers();
  });
});

describe("getVisitor", () => {
  beforeEach(() => sessionStorage.clear());

  it("returns the stored situation and show", async () => {
    sessionStorage.setItem("gmd-geo-fetched", "3");
    sessionStorage.setItem("gmd-visitor-situation", "on_sale_near");
    const show = { slug: "new-york", city: "New York, NY", date: "Jan 29" };
    sessionStorage.setItem("gmd-visitor-show", JSON.stringify(show));
    await expect(getVisitor()).resolves.toEqual({
      situation: "on_sale_near",
      show,
    });
  });

  it("is unknown when a nearby show was not stored", async () => {
    sessionStorage.setItem("gmd-geo-fetched", "3");
    sessionStorage.setItem("gmd-visitor-situation", "announced_near");
    await expect(getVisitor()).resolves.toEqual({ situation: "unknown" });
  });

  it("asks again once sales have opened", async () => {
    sessionStorage.setItem("gmd-geo-fetched", "3");
    sessionStorage.setItem("gmd-visitor-situation", "announced_near");
    sessionStorage.setItem(
      "gmd-visitor-show",
      JSON.stringify({ slug: "new-york", onSaleAt: "2000-01-01T00:00:00Z" }),
    );
    const visitor = {
      situation: "on_sale_near",
      show: { slug: "new-york" },
    };
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ visitor }), {
        headers: { "content-type": "application/json" },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);
    await expect(getVisitor()).resolves.toEqual(visitor);
    expect(fetchMock).toHaveBeenCalledOnce();
    vi.unstubAllGlobals();
  });
});

describe("geo cache age", () => {
  beforeEach(() => {
    sessionStorage.clear();
    sessionStorage.setItem("gmd-geo-fetched", "3");
  });

  afterEach(() => {
    sessionStorage.clear();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  const stubFetch = () => {
    const fetchMock = vi.fn().mockRejectedValue(new Error("offline"));
    vi.stubGlobal("fetch", fetchMock);
    return fetchMock;
  };

  it("keeps a recent visitor classification", async () => {
    sessionStorage.setItem("gmd-geo-fetched-at", String(Date.now()));
    const fetchMock = stubFetch();
    await buildLeadAttribution({ source: "test" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("asks again once the classification is over 30 minutes old", async () => {
    sessionStorage.setItem(
      "gmd-geo-fetched-at",
      String(Date.now() - 31 * 60 * 1000),
    );
    const fetchMock = stubFetch();
    await buildLeadAttribution({ source: "test" });
    expect(fetchMock).toHaveBeenCalledOnce();
  });

  it("ages out a snapshot saved without a timestamp", async () => {
    const fetchMock = stubFetch();
    await buildLeadAttribution({ source: "test" });
    expect(fetchMock).not.toHaveBeenCalled();
    vi.setSystemTime(Date.now() + 31 * 60 * 1000);
    await buildLeadAttribution({ source: "test" });
    expect(fetchMock).toHaveBeenCalledOnce();
  });

  it("keeps the last good snapshot when a refresh fails, then waits to retry", async () => {
    sessionStorage.setItem("gmd-geo-city", "Austin");
    sessionStorage.setItem(
      "gmd-geo-fetched-at",
      String(Date.now() - 31 * 60 * 1000),
    );
    const fetchMock = stubFetch();
    await buildLeadAttribution({ source: "test" });
    const second = await buildLeadAttribution({ source: "test" });
    expect(second.geoCity).toBe("Austin");
    expect(fetchMock).toHaveBeenCalledOnce();
  });

  it("waits to retry a failed refresh even after sales open", async () => {
    sessionStorage.setItem("gmd-geo-fetched-at", String(Date.now()));
    sessionStorage.setItem(
      "gmd-visitor-show",
      JSON.stringify({ slug: "new-york", onSaleAt: "2000-01-01T00:00:00Z" }),
    );
    const fetchMock = stubFetch();
    await buildLeadAttribution({ source: "test" });
    await buildLeadAttribution({ source: "test" });
    expect(fetchMock).toHaveBeenCalledOnce();
  });
});

describe("watchVisitor", () => {
  afterEach(() => {
    sessionStorage.clear();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("applies a lookup that lands after the first answer gave up", async () => {
    sessionStorage.clear();
    vi.useFakeTimers();
    let land!: (response: Response) => void;
    vi.stubGlobal(
      "fetch",
      vi.fn(() => new Promise<Response>((resolve) => (land = resolve))),
    );
    const apply = vi.fn();
    const done = watchVisitor(apply);
    await vi.advanceTimersByTimeAsync(1500);
    expect(apply).toHaveBeenLastCalledWith({ situation: "unknown" });

    land(
      new Response(JSON.stringify({ visitor: { situation: "far" } }), {
        headers: { "content-type": "application/json" },
      }),
    );
    await done;
    expect(apply).toHaveBeenLastCalledWith({
      situation: "far",
      show: undefined,
    });
  });
});
