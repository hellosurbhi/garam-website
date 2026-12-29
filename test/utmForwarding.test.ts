import { describe, it, expect, beforeEach } from "vitest";
import { getStoredUtms } from "@/lib/leadAttribution";
import {
  applyStoredUtmsToUrl,
  applyUtmsToUrl,
  forceStoredUtmsToUrl,
} from "@/utils/utmForwarding";

describe("UTM forwarding", () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  it("getStoredUtms returns empty object when no session UTMs stored", () => {
    expect(getStoredUtms()).toEqual({});
  });

  it("getStoredUtms reads gmd-utm-* keys from sessionStorage", () => {
    sessionStorage.setItem("gmd-utm-source", "ig");
    sessionStorage.setItem("gmd-utm-medium", "social");
    sessionStorage.setItem("gmd-utm-campaign", "bio");
    expect(getStoredUtms()).toEqual({
      utmSource: "ig",
      utmMedium: "social",
      utmCampaign: "bio",
    });
  });

  it("applyUtmsToUrl forwards stored UTMs when visitor has them", () => {
    const stored = {
      utmSource: "ig",
      utmMedium: "social",
      utmCampaign: "bio",
      utmContent: "story",
    };
    const result = applyUtmsToUrl("https://eventbrite.com/e/1", stored);
    const url = new URL(result);
    expect(url.searchParams.get("utm_source")).toBe("ig");
    expect(url.searchParams.get("utm_medium")).toBe("social");
    expect(url.searchParams.get("utm_campaign")).toBe("bio");
    expect(url.searchParams.get("utm_content")).toBe("story");
  });

  it("applyUtmsToUrl adds nothing when the visitor arrived without UTMs", () => {
    expect(applyUtmsToUrl("https://eventbrite.com/e/1", {})).toBe(
      "https://eventbrite.com/e/1",
    );
  });

  it("applyUtmsToUrl preserves existing UTMs on the base URL (no clobber)", () => {
    const result = applyUtmsToUrl(
      "https://eventbrite.com/e/1?utm_source=preserved",
      { utmSource: "ig", utmMedium: "social" },
    );
    const url = new URL(result);
    expect(url.searchParams.get("utm_source")).toBe("preserved");
    // Params the base url lacks are still filled from the visitor
    expect(url.searchParams.get("utm_medium")).toBe("social");
  });

  it("applyUtmsToUrl also sets utm_term when provided in stored UTMs", () => {
    const stored = {
      utmSource: "ig",
      utmMedium: "social",
      utmCampaign: "bio",
      utmTerm: "desi",
    };
    const result = applyUtmsToUrl("https://eventbrite.com/e/1", stored);
    const url = new URL(result);
    expect(url.searchParams.get("utm_term")).toBe("desi");
  });

  it("applyStoredUtmsToUrl preserves existing URL UTMs while filling gaps", () => {
    const result = applyStoredUtmsToUrl(
      "https://garammasaladating.com/tickets?utm_source=manual",
      {
        utmSource: "ig",
        utmMedium: "social",
        utmCampaign: "ticket_sales",
        utmContent: "bio",
      },
    );
    const url = new URL(result);
    expect(url.searchParams.get("utm_source")).toBe("manual");
    expect(url.searchParams.get("utm_medium")).toBe("social");
    expect(url.searchParams.get("utm_campaign")).toBe("ticket_sales");
    expect(url.searchParams.get("utm_content")).toBe("bio");
  });

  it("forceStoredUtmsToUrl overwrites site-default vendor UTMs with first-touch attribution", () => {
    const result = forceStoredUtmsToUrl(
      "https://eventbrite.com/e/1?utm_source=garamsite&utm_medium=web&utm_campaign=tickets&utm_content=listing",
      {
        utmSource: "ig",
        utmMedium: "social",
        utmCampaign: "ticket_sales",
        utmContent: "story",
      },
    );
    const url = new URL(result);
    expect(url.searchParams.get("utm_source")).toBe("ig");
    expect(url.searchParams.get("utm_medium")).toBe("social");
    expect(url.searchParams.get("utm_campaign")).toBe("ticket_sales");
    expect(url.searchParams.get("utm_content")).toBe("story");
  });
});
