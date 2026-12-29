import { getStoredUtms, type StoredUtms } from "@/lib/leadAttribution";
import { isTicketVendorUrl } from "@/lib/analyticsCapture";

/**
 * Add the visitor's stored UTMs to `url`. Never overwrites params already set
 * on the base URL, and adds nothing the visitor did not arrive with.
 */
export function applyUtmsToUrl(url: string, stored: StoredUtms): string {
  try {
    const u = new URL(url);
    const setIfEmpty = (key: string, value: string | undefined): void => {
      if (!value) return;
      if (u.searchParams.has(key) && u.searchParams.get(key) !== "") return;
      u.searchParams.set(key, value);
    };
    setIfEmpty("utm_source", stored.utmSource);
    setIfEmpty("utm_medium", stored.utmMedium);
    setIfEmpty("utm_campaign", stored.utmCampaign);
    setIfEmpty("utm_content", stored.utmContent);
    setIfEmpty("utm_term", stored.utmTerm);
    return u.toString();
  } catch {
    return url;
  }
}

function hasStoredUtms(stored: StoredUtms): boolean {
  return Boolean(
    stored.utmSource ||
    stored.utmMedium ||
    stored.utmCampaign ||
    stored.utmContent ||
    stored.utmTerm,
  );
}

export function applyStoredUtmsToUrl(url: string, stored: StoredUtms): string {
  if (!hasStoredUtms(stored)) return url;

  try {
    const u = new URL(url, window.location.origin);
    const setIfEmpty = (key: string, value: string | undefined): void => {
      if (!value) return;
      if (u.searchParams.has(key) && u.searchParams.get(key) !== "") return;
      u.searchParams.set(key, value);
    };
    setIfEmpty("utm_source", stored.utmSource);
    setIfEmpty("utm_medium", stored.utmMedium);
    setIfEmpty("utm_campaign", stored.utmCampaign);
    setIfEmpty("utm_content", stored.utmContent);
    setIfEmpty("utm_term", stored.utmTerm);
    return u.toString();
  } catch {
    return url;
  }
}

export function preserveUtmsOnInternalLinks(): void {
  if (typeof window === "undefined") return;

  const stored = getStoredUtms();
  if (!hasStoredUtms(stored)) return;

  document.querySelectorAll<HTMLAnchorElement>("a[href]").forEach((anchor) => {
    if (anchor.dataset.noUtmForward === "true") return;
    if (anchor.hasAttribute("download")) return;

    const rawHref = anchor.getAttribute("href");
    if (!rawHref || rawHref.startsWith("#")) return;
    if (/^(mailto|tel|sms):/i.test(rawHref)) return;

    try {
      const url = new URL(rawHref, window.location.origin);
      if (url.origin !== window.location.origin) return;
      // WHY /api/go is let through: it builds the checkout link from its query,
      // so without this an ad or bio label is lost on our own shows. It drops
      // them for partner shows.
      if (
        url.pathname.startsWith("/api/") &&
        !url.pathname.startsWith("/api/go/")
      )
        return;

      anchor.href = applyStoredUtmsToUrl(url.toString(), stored);
    } catch {
      /* invalid href — leave it untouched */
    }
  });
}

export function forceStoredUtmsToUrl(url: string, stored: StoredUtms): string {
  if (!hasStoredUtms(stored)) return url;

  try {
    const u = new URL(url);
    if (stored.utmSource) u.searchParams.set("utm_source", stored.utmSource);
    if (stored.utmMedium) u.searchParams.set("utm_medium", stored.utmMedium);
    if (stored.utmCampaign)
      u.searchParams.set("utm_campaign", stored.utmCampaign);
    if (stored.utmContent) u.searchParams.set("utm_content", stored.utmContent);
    if (stored.utmTerm) u.searchParams.set("utm_term", stored.utmTerm);
    return u.toString();
  } catch {
    return url;
  }
}

/** Label an outbound ticket-vendor anchor unless it opted out (partner show). */
export function forwardUtmsToVendorAnchor(
  anchor: HTMLAnchorElement,
  stored: StoredUtms,
): void {
  if (anchor.dataset.noUtmForward === "true") return;
  if (isTicketVendorUrl(anchor.href)) {
    anchor.href = forceStoredUtmsToUrl(anchor.href, stored);
  }
}
