import { describe, expect, it } from "vitest";
import { classifyVisitor } from "@/lib/visitorMarket.server";
import type { EventEntry } from "@/data/events";

const show = (overrides: Partial<EventEntry>): EventEntry => ({
  date: "Jan 29",
  city: "New York",
  state: "New York",
  stateAbbr: "NY",
  slug: "new-york",
  description: "",
  lineup: [],
  ticketSource: "other-platform",
  url: "https://tickets.example/ny",
  isoDate: "2099-01-29",
  ...overrides,
});

const events = [show({})];

describe("classifyVisitor", () => {
  it("names the on-sale show for the same metro area", () => {
    expect(
      classifyVisitor({ city: "Hoboken", region: "NJ", country: "US" }, events),
    ).toEqual({
      situation: "on_sale_near",
      show: {
        slug: "new-york",
        city: "New York, NY",
        date: "Jan 29",
        vendor: expect.any(String),
      },
    });
  });

  it("does not call a show on sale before its on-sale time", () => {
    const later = [show({ onSaleAt: "2098-01-01T00:00:00Z" })];
    expect(
      classifyVisitor({ region: "NY", country: "US" }, later).situation,
    ).toBe("announced_near");
    expect(
      classifyVisitor({ region: "NY", country: "US" }, later).show?.onSaleAt,
    ).toBe("2098-01-01T00:00:00Z");
  });

  it("does not promise a sale for a sold-out show", () => {
    expect(
      classifyVisitor({ region: "NY", country: "US" }, [
        show({ soldOut: true }),
      ]).situation,
    ).toBe("touring_country");
  });

  it("separates toured countries from the rest", () => {
    expect(
      classifyVisitor({ region: "TX", country: "US" }, events).situation,
    ).toBe("touring_country");
    expect(
      classifyVisitor({ region: "MH", country: "IN" }, events).situation,
    ).toBe("outside_tour");
  });

  it("is unknown without a country", () => {
    expect(classifyVisitor({}, events)).toEqual({ situation: "unknown" });
  });
});
