import { safeSessionStorage } from "./safeStorage";
import { VISITOR_SHOW_KEY, VISITOR_SITUATION_KEY } from "./visitorMarket";
import type { NearbyShow, Visitor, VisitorSituation } from "./visitorMarket";

/** Attribution data collected from the visitor's session and stored on each lead submission. */
export interface LeadAttribution {
  [key: string]: string | number | undefined;
  source: string;
  sourcePage: string;
  landingPage: string;
  referrerHost?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmContent?: string;
  utmTerm?: string;
  fbclid?: string;
  gclid?: string;
  posthogDistinctId?: string;
  sourceCitySlug?: string;
  geoCity?: string;
  geoRegion?: string;
  geoCountry?: string;
  geoTimezone?: string;
}

const LANDING_PAGE_KEY = "gmd-landing-page";
const REFERRER_HOST_KEY = "gmd-referrer-host";
const UTM_SOURCE_KEY = "gmd-utm-source";
const UTM_MEDIUM_KEY = "gmd-utm-medium";
const UTM_CAMPAIGN_KEY = "gmd-utm-campaign";
const UTM_CONTENT_KEY = "gmd-utm-content";
const UTM_TERM_KEY = "gmd-utm-term";
const GEO_CITY_KEY = "gmd-geo-city";
const GEO_REGION_KEY = "gmd-geo-region";
const GEO_COUNTRY_KEY = "gmd-geo-country";
const GEO_TIMEZONE_KEY = "gmd-geo-timezone";
const GEO_FETCHED_KEY = "gmd-geo-fetched";
const GEO_CACHE_VERSION = "3";
const GEO_FETCHED_AT_KEY = "gmd-geo-fetched-at";
const GEO_RETRY_AT_KEY = "gmd-geo-retry-at";
// The cache includes whether tickets are on sale nearby, which changes while a
// tab stays open.
const GEO_MAX_AGE_MS = 30 * 60 * 1000;
const GEO_RETRY_MS = 5 * 60 * 1000;
const FBCLID_KEY = "gmd-fbclid";
const GCLID_KEY = "gmd-gclid";

// Tracks the in-flight /api/geo fetch so buildLeadAttribution can await it
// instead of racing with a fire-and-forget promise. Cleared via .finally().
let geoFetchPromise: Promise<void> | null = null;

function getPathname(): string {
  return window.location.pathname || "/";
}

function setIfMissing(key: string, value?: string | null) {
  if (!value) return;
  if (!safeSessionStorage.getItem(key)) safeSessionStorage.setItem(key, value);
}

function getReferrerHost(): string | undefined {
  if (!document.referrer) return undefined;
  try {
    return new URL(document.referrer).hostname || undefined;
  } catch {
    return undefined;
  }
}

function getCurrentUtms() {
  const params = new URLSearchParams(window.location.search);
  return {
    utmSource: params.get("utm_source") ?? undefined,
    utmMedium: params.get("utm_medium") ?? undefined,
    utmCampaign: params.get("utm_campaign") ?? undefined,
    utmContent: params.get("utm_content") ?? undefined,
    utmTerm: params.get("utm_term") ?? undefined,
    fbclid: params.get("fbclid") ?? undefined,
    gclid: params.get("gclid") ?? undefined,
  };
}

interface GeoResponse {
  city?: string;
  region?: string;
  country?: string;
  timezone?: string;
  visitor?: Visitor;
}

async function readGeoResponse(res: Response): Promise<GeoResponse | null> {
  if (!res.ok) return null;

  const contentType = res.headers.get("content-type") ?? "";
  if (contentType.includes("text/html")) return null;

  try {
    return (await res.json()) as GeoResponse;
  } catch {
    return null;
  }
}

/** Migrate completed legacy sessions before exposing a consistent geo snapshot. */
function getCachedGeo(): GeoResponse {
  const version = safeSessionStorage.getItem(GEO_FETCHED_KEY);
  if (version === "1") {
    const city = safeSessionStorage.getItem(GEO_CITY_KEY);
    if (city) {
      try {
        safeSessionStorage.setItem(GEO_CITY_KEY, decodeURIComponent(city));
      } catch (error) {
        if (!(error instanceof URIError)) throw error;
        safeSessionStorage.removeItem(GEO_CITY_KEY);
      }
    }
  }
  // Older versions have no nearby-show answer. Keep their location, marked old
  // so the next bootstrap asks for one and a failed request loses nothing.
  if (version === "1" || version === "2") {
    safeSessionStorage.setItem(GEO_FETCHED_AT_KEY, "0");
    safeSessionStorage.setItem(GEO_FETCHED_KEY, GEO_CACHE_VERSION);
  }
  if (safeSessionStorage.getItem(GEO_FETCHED_KEY) !== GEO_CACHE_VERSION)
    return {};
  return {
    city: safeSessionStorage.getItem(GEO_CITY_KEY) ?? undefined,
    region: safeSessionStorage.getItem(GEO_REGION_KEY) ?? undefined,
    country: safeSessionStorage.getItem(GEO_COUNTRY_KEY) ?? undefined,
    timezone: safeSessionStorage.getItem(GEO_TIMEZONE_KEY) ?? undefined,
  };
}

/** Return a city only from a completed, migrated cache; incomplete or failed caches expose no city. */
export function getGeoCity(): string | null {
  return getCachedGeo().city || null;
}

/** The visitor's place relative to the tour; "unknown" when geo never lands. */
export async function getVisitor(): Promise<Visitor> {
  bootstrapLeadAttribution();
  await settleGeo();
  const situation = safeSessionStorage.getItem(
    VISITOR_SITUATION_KEY,
  ) as VisitorSituation | null;
  if (!situation) return { situation: "unknown" };
  const show = getCachedShow();
  // A nearby-show block with no show would render an empty heading.
  const needsShow =
    situation === "on_sale_near" || situation === "announced_near";
  if (needsShow && !show) return { situation: "unknown" };
  return { situation, show };
}

/** Apply the visitor now, and again if a slow lookup lands after that. */
export async function watchVisitor(
  apply: (visitor: Visitor) => void,
): Promise<void> {
  apply(await getVisitor());
  if (!geoFetchPromise) return;
  await geoFetchPromise;
  apply(await getVisitor());
}

function getCachedShow(): NearbyShow | undefined {
  const show = safeSessionStorage.getItem(VISITOR_SHOW_KEY);
  return show ? (JSON.parse(show) as NearbyShow) : undefined;
}

/** True once sales have opened for a show cached as not yet on sale. */
function hasSaleOpened(): boolean {
  const onSaleAt = getCachedShow()?.onSaleAt;
  return !!onSaleAt && Date.now() >= Date.parse(onSaleAt);
}

/** Wait for the in-flight geo fetch, capped so callers are never stuck. */
async function settleGeo(): Promise<void> {
  if (!geoFetchPromise) return;
  await Promise.race([
    geoFetchPromise,
    new Promise<void>((resolve) => setTimeout(resolve, 1500)),
  ]);
}

/** Fetch when there is no completed cache or it has aged out. A failed refresh keeps the last good snapshot. */
function bootstrapGeoData(): void {
  getCachedGeo();
  const cacheState = safeSessionStorage.getItem(GEO_FETCHED_KEY);
  if (cacheState === "failed") return;
  const hasSnapshot = cacheState === GEO_CACHE_VERSION;
  // Start the clock for snapshots saved without one, so they still age out.
  if (hasSnapshot) setIfMissing(GEO_FETCHED_AT_KEY, String(Date.now()));
  const age =
    Date.now() - Number(safeSessionStorage.getItem(GEO_FETCHED_AT_KEY));
  if (hasSnapshot && age <= GEO_MAX_AGE_MS && !hasSaleOpened()) return;
  // Holds even once sales open, or every caller would retry a failing lookup.
  if (Date.now() < Number(safeSessionStorage.getItem(GEO_RETRY_AT_KEY))) return;
  if (geoFetchPromise) return; // already in-flight on this page

  // Discard incomplete records so a partial response cannot mix two locations.
  if (!hasSnapshot) clearGeoSnapshot();
  const onFailure = () => {
    if (!hasSnapshot) {
      safeSessionStorage.setItem(GEO_FETCHED_KEY, "failed"); // prevent retry storm
      return;
    }
    safeSessionStorage.setItem(
      GEO_RETRY_AT_KEY,
      String(Date.now() + GEO_RETRY_MS),
    );
  };
  geoFetchPromise = fetch("/api/geo", { cache: "no-store" })
    .then(readGeoResponse)
    .then((geo) => {
      if (!geo) {
        onFailure();
        return;
      }
      clearGeoSnapshot();
      storeGeoSnapshot(geo);
    })
    .catch(onFailure)
    .finally(() => {
      geoFetchPromise = null; // release so test isolation and retry work correctly
    });
}

function clearGeoSnapshot(): void {
  for (const key of [
    GEO_FETCHED_KEY,
    GEO_CITY_KEY,
    GEO_REGION_KEY,
    GEO_COUNTRY_KEY,
    GEO_TIMEZONE_KEY,
    VISITOR_SITUATION_KEY,
    VISITOR_SHOW_KEY,
    GEO_RETRY_AT_KEY,
  ]) {
    safeSessionStorage.removeItem(key);
  }
}

// lat/lon intentionally omitted (clear-text storage of precise location — CodeQL)
function storeGeoSnapshot(geo: GeoResponse): void {
  if (geo.city) safeSessionStorage.setItem(GEO_CITY_KEY, geo.city);
  if (geo.region) safeSessionStorage.setItem(GEO_REGION_KEY, geo.region);
  if (geo.country) safeSessionStorage.setItem(GEO_COUNTRY_KEY, geo.country);
  if (geo.timezone) safeSessionStorage.setItem(GEO_TIMEZONE_KEY, geo.timezone);
  if (geo.visitor) {
    safeSessionStorage.setItem(VISITOR_SITUATION_KEY, geo.visitor.situation);
    if (geo.visitor.show)
      safeSessionStorage.setItem(
        VISITOR_SHOW_KEY,
        JSON.stringify(geo.visitor.show),
      );
  }
  safeSessionStorage.setItem(GEO_FETCHED_AT_KEY, String(Date.now()));
  safeSessionStorage.setItem(GEO_FETCHED_KEY, GEO_CACHE_VERSION);
}

/**
 * Capture the visitor's landing page, referrer, UTM params, and geo data into sessionStorage.
 * Safe to call multiple times; each value is written only once per session (first-touch).
 */
export function bootstrapLeadAttribution() {
  setIfMissing(LANDING_PAGE_KEY, getPathname());
  setIfMissing(REFERRER_HOST_KEY, getReferrerHost());

  const utms = getCurrentUtms();
  setIfMissing(UTM_SOURCE_KEY, utms.utmSource);
  setIfMissing(UTM_MEDIUM_KEY, utms.utmMedium);
  setIfMissing(UTM_CAMPAIGN_KEY, utms.utmCampaign);
  setIfMissing(UTM_CONTENT_KEY, utms.utmContent);
  setIfMissing(UTM_TERM_KEY, utms.utmTerm);
  setIfMissing(FBCLID_KEY, utms.fbclid);
  setIfMissing(GCLID_KEY, utms.gclid);

  bootstrapGeoData();
}

/** Stored UTMs from first-touch `bootstrapLeadAttribution()` call. */
export interface StoredUtms {
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmContent?: string;
  utmTerm?: string;
}

/**
 * Read the first-touch UTM params written by `bootstrapLeadAttribution` from sessionStorage.
 * Used by `buildTicketUrl` to forward visitor attribution to Eventbrite.
 */
export function getStoredUtms(): StoredUtms {
  if (typeof window === "undefined") return {};
  try {
    const read = (key: string): string | undefined => {
      const v = safeSessionStorage.getItem(key);
      return v && v.length > 0 ? v : undefined;
    };
    const out: StoredUtms = {};
    const src = read(UTM_SOURCE_KEY);
    if (src) out.utmSource = src;
    const med = read(UTM_MEDIUM_KEY);
    if (med) out.utmMedium = med;
    const camp = read(UTM_CAMPAIGN_KEY);
    if (camp) out.utmCampaign = camp;
    const cont = read(UTM_CONTENT_KEY);
    if (cont) out.utmContent = cont;
    const term = read(UTM_TERM_KEY);
    if (term) out.utmTerm = term;
    return out;
  } catch {
    return {};
  }
}

/**
 * Assemble a full `LeadAttribution` object from sessionStorage for attachment to a Firestore submission.
 * Calls `bootstrapLeadAttribution` internally so it is safe to call without a prior bootstrap.
 *
 * @param params.source Identifies which form or CTA triggered the lead (e.g. "apply-page").
 * @param params.sourceCitySlug Optional city slug when the lead originated from a city landing page.
 */
export async function buildLeadAttribution(params: {
  source: string;
  sourceCitySlug?: string;
}): Promise<LeadAttribution> {
  bootstrapLeadAttribution();

  // Prevents submitting attribution before geo data lands when the user acts
  // within ~100ms of page load.
  await settleGeo();

  const posthogDistinctId = window.posthog?.get_distinct_id?.();
  const attribution: LeadAttribution = {
    source: params.source,
    sourcePage: getPathname(),
    landingPage: safeSessionStorage.getItem(LANDING_PAGE_KEY) ?? getPathname(),
  };

  const referrerHost =
    safeSessionStorage.getItem(REFERRER_HOST_KEY) ?? undefined;
  if (referrerHost) attribution.referrerHost = referrerHost;

  const utmSource = safeSessionStorage.getItem(UTM_SOURCE_KEY) ?? undefined;
  if (utmSource) attribution.utmSource = utmSource;

  const utmMedium = safeSessionStorage.getItem(UTM_MEDIUM_KEY) ?? undefined;
  if (utmMedium) attribution.utmMedium = utmMedium;

  const utmCampaign = safeSessionStorage.getItem(UTM_CAMPAIGN_KEY) ?? undefined;
  if (utmCampaign) attribution.utmCampaign = utmCampaign;

  const utmContent = safeSessionStorage.getItem(UTM_CONTENT_KEY) ?? undefined;
  if (utmContent) attribution.utmContent = utmContent;

  const utmTerm = safeSessionStorage.getItem(UTM_TERM_KEY) ?? undefined;
  if (utmTerm) attribution.utmTerm = utmTerm;

  const fbclid = safeSessionStorage.getItem(FBCLID_KEY) ?? undefined;
  if (fbclid) attribution.fbclid = fbclid;

  const gclid = safeSessionStorage.getItem(GCLID_KEY) ?? undefined;
  if (gclid) attribution.gclid = gclid;

  if (typeof posthogDistinctId === "string" && posthogDistinctId.trim()) {
    attribution.posthogDistinctId = posthogDistinctId;
  }

  if (params.sourceCitySlug) {
    attribution.sourceCitySlug = params.sourceCitySlug;
  }

  const geo = getCachedGeo();
  if (geo.city) attribution.geoCity = geo.city;
  if (geo.region) attribution.geoRegion = geo.region;
  if (geo.country) attribution.geoCountry = geo.country;
  if (geo.timezone) attribution.geoTimezone = geo.timezone;

  return attribution;
}
