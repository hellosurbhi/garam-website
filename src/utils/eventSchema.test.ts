import { describe, it, expect, vi } from "vitest";
import type { EventEntry, EventVenue } from "@/data/events";
import { DEFAULT_LINEUP } from "@/data/lineup";

vi.mock("@/utils/timezone", () => ({
  offsetForZone: vi.fn((_isoDate: string, _time: string, timeZone: string) =>
    timeZone === "America/Chicago" ? "-05:00" : "-04:00",
  ),
}));

import { buildEventSchemas } from "./eventSchema";

const TEST_VENUE: EventVenue = {
  name: "Top Secret Comedy Club",
  streetAddress: "44 Avenue A",
  addressLocality: "New York",
  addressRegion: "NY",
  postalCode: "10009",
  addressCountry: "US",
};

const TEST_VENUE_MINIMAL: EventVenue = {
  name: "The Venue",
  addressLocality: "New York",
  addressRegion: "NY",
  addressCountry: "US",
};

function makeEvent(overrides: Partial<EventEntry> = {}): EventEntry {
  return {
    date: "May 10",
    city: "Manhattan",
    state: "New York",
    stateAbbr: "NY",
    slug: "manhattan-2026-05-10",
    description: "Test event description.",
    lineup: DEFAULT_LINEUP,
    ticketSource: "our-eventbrite",
    url: "https://eventbrite.com/e/123",
    isoDate: "2026-05-10",
    venue: TEST_VENUE,
    startTime: "20:00",
    endTime: "22:00",
    price: "15",
    ...overrides,
  };
}

describe("buildEventSchemas", () => {
  it("returns an array of JSON strings for valid events", () => {
    const schemas = buildEventSchemas([makeEvent()]);
    expect(schemas).toHaveLength(1);
    expect(() => JSON.parse(schemas[0])).not.toThrow();
  });

  it("skips a booking announced before its times are", () => {
    const booking = makeEvent({
      url: "",
      startTime: undefined,
      endTime: undefined,
    });
    expect(buildEventSchemas([booking])).toEqual([]);
  });

  it("returns empty array for empty event list", () => {
    expect(buildEventSchemas([])).toEqual([]);
  });

  it("filters out hidden events", () => {
    const events = [makeEvent({ hidden: true }), makeEvent({ hidden: false })];
    const schemas = buildEventSchemas(events);
    expect(schemas).toHaveLength(1);
  });

  it("filters out canceled events (no card rendered, so no markup)", () => {
    const events = [makeEvent({ status: "canceled" }), makeEvent()];
    const schemas = buildEventSchemas(events);
    expect(schemas).toHaveLength(1);
    expect(schemas[0]).not.toContain("EventCancelled");
  });

  it("emits EventRescheduled and previousStartDate for a moved show", () => {
    const schemas = buildEventSchemas([
      makeEvent({ previousDate: "2026-05-03" }),
    ]);
    const parsed = JSON.parse(schemas[0]);
    expect(parsed.eventStatus).toBe("https://schema.org/EventRescheduled");
    expect(parsed.previousStartDate).toBe("2026-05-03");
  });

  it("emits EventScheduled and no previousStartDate by default", () => {
    const parsed = JSON.parse(buildEventSchemas([makeEvent()])[0]);
    expect(parsed.eventStatus).toBe("https://schema.org/EventScheduled");
    expect(parsed.previousStartDate).toBeUndefined();
  });

  it("filters out events without isoDate", () => {
    const events = [makeEvent({ isoDate: undefined })];
    expect(buildEventSchemas(events)).toEqual([]);
  });

  it("filters out events without venue", () => {
    const events = [makeEvent({ venue: undefined })];
    expect(buildEventSchemas(events)).toEqual([]);
  });

  it("uses startTime from the event", () => {
    const schemas = buildEventSchemas([makeEvent({ startTime: "20:00" })]);
    const parsed = JSON.parse(schemas[0]);
    expect(parsed.startDate).toContain("T20:00:00");
  });

  it("uses endTime from the event", () => {
    const schemas = buildEventSchemas([makeEvent({ endTime: "22:00" })]);
    const parsed = JSON.parse(schemas[0]);
    expect(parsed.endDate).toContain("T22:00:00");
  });

  it("uses custom startTime when specified", () => {
    const schemas = buildEventSchemas([makeEvent({ startTime: "19:30" })]);
    const parsed = JSON.parse(schemas[0]);
    expect(parsed.startDate).toContain("T19:30:00");
  });

  it("uses custom endTime when specified", () => {
    const schemas = buildEventSchemas([makeEvent({ endTime: "23:00" })]);
    const parsed = JSON.parse(schemas[0]);
    expect(parsed.endDate).toContain("T23:00:00");
  });

  it("includes streetAddress in address when venue has it", () => {
    const schemas = buildEventSchemas([makeEvent({ venue: TEST_VENUE })]);
    const parsed = JSON.parse(schemas[0]);
    expect(parsed.location.address.streetAddress).toBe("44 Avenue A");
  });

  it("omits streetAddress when venue lacks it", () => {
    const schemas = buildEventSchemas([
      makeEvent({ venue: TEST_VENUE_MINIMAL }),
    ]);
    const parsed = JSON.parse(schemas[0]);
    expect(parsed.location.address).not.toHaveProperty("streetAddress");
  });

  it("includes postalCode in address when venue has it", () => {
    const schemas = buildEventSchemas([makeEvent({ venue: TEST_VENUE })]);
    const parsed = JSON.parse(schemas[0]);
    expect(parsed.location.address.postalCode).toBe("10009");
  });

  it("omits postalCode when venue lacks it", () => {
    const schemas = buildEventSchemas([
      makeEvent({ venue: TEST_VENUE_MINIMAL }),
    ]);
    const parsed = JSON.parse(schemas[0]);
    expect(parsed.location.address).not.toHaveProperty("postalCode");
  });

  it("uses price from the event", () => {
    const schemas = buildEventSchemas([makeEvent({ price: "15" })]);
    const parsed = JSON.parse(schemas[0]);
    expect(parsed.offers.price).toBe("15");
  });

  it("uses custom price when specified", () => {
    const schemas = buildEventSchemas([makeEvent({ price: "25" })]);
    const parsed = JSON.parse(schemas[0]);
    expect(parsed.offers.price).toBe("25");
  });

  it("includes correct JSON-LD @type and @context", () => {
    const schemas = buildEventSchemas([makeEvent()]);
    const parsed = JSON.parse(schemas[0]);
    expect(parsed["@context"]).toBe("https://schema.org");
    expect(parsed["@type"]).toBe("ComedyEvent");
  });

  it("includes venue name in location", () => {
    const schemas = buildEventSchemas([makeEvent()]);
    const parsed = JSON.parse(schemas[0]);
    expect(parsed.location.name).toBe("Top Secret Comedy Club");
  });

  it("points offers.url at our own /events/[slug] landing page, not the vendor checkout", () => {
    // offers.url intentionally does NOT echo the raw vendor URL (e.url):
    // ads/search traffic should land on our page first, where InitiateCheckout
    // tracking and ad-trust content live, then hand off via /api/go/[slug].
    // See the matching WHY comment in eventSchema.ts.
    const schemas = buildEventSchemas([makeEvent()]);
    const parsed = JSON.parse(schemas[0]);
    expect(parsed.offers.url).toBe(
      "https://garammasaladating.com/events/manhattan-2026-05-10",
    );
  });

  it("appends NY timezone offset to start and end dates", () => {
    const schemas = buildEventSchemas([makeEvent()]);
    const parsed = JSON.parse(schemas[0]);
    expect(parsed.startDate).toContain("-04:00");
    expect(parsed.endDate).toContain("-04:00");
  });

  it("uses the event timezone for Chicago dates", () => {
    const parsed = JSON.parse(
      buildEventSchemas([
        makeEvent({
          city: "Chicago",
          state: "Illinois",
          stateAbbr: "IL",
          timezone: "America/Chicago",
        }),
      ])[0],
    );

    expect(parsed.startDate).toBe("2026-05-10T20:00:00-05:00");
    expect(parsed.endDate).toBe("2026-05-10T22:00:00-05:00");
    expect(parsed.doorTime).toBe("2026-05-10T19:30:00-05:00");
  });

  it("returns 0 schemas for a list of only hidden events", () => {
    const events = [makeEvent({ hidden: true })];
    expect(buildEventSchemas(events)).toHaveLength(0);
  });

  it("startDate and endDate contain different times when custom", () => {
    const schemas = buildEventSchemas([
      makeEvent({ startTime: "19:00", endTime: "23:00" }),
    ]);
    const parsed = JSON.parse(schemas[0]);
    expect(parsed.startDate).toContain("T19:00:00");
    expect(parsed.endDate).toContain("T23:00:00");
    expect(parsed.startDate).not.toContain("T23:00:00");
  });

  it("address always includes required fields", () => {
    const schemas = buildEventSchemas([
      makeEvent({ venue: TEST_VENUE_MINIMAL }),
    ]);
    const parsed = JSON.parse(schemas[0]);
    const addr = parsed.location.address;
    expect(addr["@type"]).toBe("PostalAddress");
    expect(addr.addressLocality).toBe("New York");
    expect(addr.addressRegion).toBe("NY");
    expect(addr.addressCountry).toBe("US");
  });

  it("filters event without isoDate even when not hidden", () => {
    const events = [makeEvent({ hidden: false, isoDate: undefined })];
    expect(buildEventSchemas(events)).toHaveLength(0);
  });

  it("includes event with hidden: undefined (not explicitly hidden)", () => {
    const events = [makeEvent({ hidden: undefined })];
    expect(buildEventSchemas(events)).toHaveLength(1);
  });

  it("includes event with hidden: false", () => {
    const events = [makeEvent({ hidden: false })];
    expect(buildEventSchemas(events)).toHaveLength(1);
  });

  it("throws when startTime is null (build-time guardrail)", () => {
    expect(() =>
      buildEventSchemas([makeEvent({ startTime: null as unknown as string })]),
    ).toThrow(/missing startTime/);
  });

  it("throws when endTime is null (build-time guardrail)", () => {
    expect(() =>
      buildEventSchemas([makeEvent({ endTime: null as unknown as string })]),
    ).toThrow(/missing endTime/);
  });

  it("throws when price is null (build-time guardrail)", () => {
    expect(() =>
      buildEventSchemas([makeEvent({ price: null as unknown as string })]),
    ).toThrow(/missing price/);
  });

  it("uses price '0' when explicitly set", () => {
    const schemas = buildEventSchemas([makeEvent({ price: "0" })]);
    const parsed = JSON.parse(schemas[0]);
    expect(parsed.offers.price).toBe("0");
  });

  it("omits streetAddress when venue streetAddress is empty string", () => {
    const venue = { ...TEST_VENUE, streetAddress: "" };
    const schemas = buildEventSchemas([makeEvent({ venue })]);
    const parsed = JSON.parse(schemas[0]);
    expect(parsed.location.address).not.toHaveProperty("streetAddress");
  });

  it("omits postalCode when venue postalCode is empty string", () => {
    const venue = { ...TEST_VENUE, postalCode: "" };
    const schemas = buildEventSchemas([makeEvent({ venue })]);
    const parsed = JSON.parse(schemas[0]);
    expect(parsed.location.address).not.toHaveProperty("postalCode");
  });

  it("includes correct eventStatus URL", () => {
    const schemas = buildEventSchemas([makeEvent()]);
    const parsed = JSON.parse(schemas[0]);
    expect(parsed.eventStatus).toBe("https://schema.org/EventScheduled");
  });

  it("includes correct eventAttendanceMode URL", () => {
    const schemas = buildEventSchemas([makeEvent()]);
    const parsed = JSON.parse(schemas[0]);
    expect(parsed.eventAttendanceMode).toBe(
      "https://schema.org/OfflineEventAttendanceMode",
    );
  });

  it("includes correct organizer name", () => {
    const schemas = buildEventSchemas([makeEvent()]);
    const parsed = JSON.parse(schemas[0]);
    expect(parsed.organizer.name).toBe("Garam Masala Dating");
  });

  it("includes correct organizer url", () => {
    const schemas = buildEventSchemas([makeEvent()]);
    const parsed = JSON.parse(schemas[0]);
    expect(parsed.organizer.url).toBe("https://garammasaladating.com");
  });

  it("includes correct priceCurrency 'USD'", () => {
    const schemas = buildEventSchemas([makeEvent()]);
    const parsed = JSON.parse(schemas[0]);
    expect(parsed.offers.priceCurrency).toBe("USD");
  });

  it("uses the event's own priceCurrency when set", () => {
    const schemas = buildEventSchemas([makeEvent({ priceCurrency: "CAD" })]);
    const parsed = JSON.parse(schemas[0]);
    expect(parsed.offers.priceCurrency).toBe("CAD");
  });

  it("includes correct availability URL", () => {
    const schemas = buildEventSchemas([makeEvent()]);
    const parsed = JSON.parse(schemas[0]);
    expect(parsed.offers.availability).toBe("https://schema.org/InStock");
  });

  it("uses PreSale availability before onSaleAt", () => {
    const onSaleAt = "2999-01-01T00:00:00.000Z";
    const schemas = buildEventSchemas([makeEvent({ onSaleAt })]);
    const parsed = JSON.parse(schemas[0]);
    expect(parsed.offers.availability).toBe("https://schema.org/PreSale");
    expect(parsed.offers.validFrom).toBe(onSaleAt);
  });

  it("uses InStock availability after onSaleAt", () => {
    const onSaleAt = "2000-01-01T00:00:00.000Z";
    const schemas = buildEventSchemas([makeEvent({ onSaleAt })]);
    const parsed = JSON.parse(schemas[0]);
    expect(parsed.offers.availability).toBe("https://schema.org/InStock");
    expect(parsed.offers.validFrom).toBe(onSaleAt);
  });

  it("includes correct image URL", () => {
    const schemas = buildEventSchemas([makeEvent()]);
    const parsed = JSON.parse(schemas[0]);
    expect(parsed.image).toBe("https://garammasaladating.com/og-image.jpg");
  });

  it("includes correct description constant", () => {
    const schemas = buildEventSchemas([makeEvent()]);
    const parsed = JSON.parse(schemas[0]);
    expect(parsed.description).toContain(
      "America's #1 live desi comedy dating show",
    );
    expect(parsed.description).toContain("250 people");
  });

  it("startDate has exact format YYYY-MM-DDTHH:MM:00±HH:MM", () => {
    const schemas = buildEventSchemas([makeEvent()]);
    const parsed = JSON.parse(schemas[0]);
    expect(parsed.startDate).toBe("2026-05-10T20:00:00-04:00");
  });

  it("endDate has exact format YYYY-MM-DDTHH:MM:00±HH:MM", () => {
    const schemas = buildEventSchemas([makeEvent()]);
    const parsed = JSON.parse(schemas[0]);
    expect(parsed.endDate).toBe("2026-05-10T22:00:00-04:00");
  });

  it("event name is 'Garam Masala Dating | Live Comedy Dating Show'", () => {
    const schemas = buildEventSchemas([makeEvent()]);
    const parsed = JSON.parse(schemas[0]);
    expect(parsed.name).toBe("Garam Masala Dating | Live Comedy Dating Show");
  });

  it("location @type is 'Place'", () => {
    const schemas = buildEventSchemas([makeEvent()]);
    const parsed = JSON.parse(schemas[0]);
    expect(parsed.location["@type"]).toBe("Place");
  });

  it("organizer @type is 'Organization'", () => {
    const schemas = buildEventSchemas([makeEvent()]);
    const parsed = JSON.parse(schemas[0]);
    expect(parsed.organizer["@type"]).toBe("Organization");
  });

  it("offers @type is 'Offer'", () => {
    const schemas = buildEventSchemas([makeEvent()]);
    const parsed = JSON.parse(schemas[0]);
    expect(parsed.offers["@type"]).toBe("Offer");
  });

  it("handles multiple events with different venues", () => {
    const events = [
      makeEvent({ venue: TEST_VENUE }),
      makeEvent({ isoDate: "2026-06-15", venue: TEST_VENUE_MINIMAL }),
    ];
    const schemas = buildEventSchemas(events);
    expect(schemas).toHaveLength(2);
    const parsed0 = JSON.parse(schemas[0]);
    const parsed1 = JSON.parse(schemas[1]);
    expect(parsed0.location.address).toHaveProperty("streetAddress");
    expect(parsed1.location.address).not.toHaveProperty("streetAddress");
  });
});
