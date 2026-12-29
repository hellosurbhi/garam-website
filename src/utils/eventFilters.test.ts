import { describe, expect, it } from "vitest";
import { events } from "@/data/events";
import {
  getPastDated,
  getPurchasableUpcoming,
  getUpcomingDated,
  isAwaitingOnSale,
} from "./eventFilters";

const today = "2026-12-01";
const now = new Date(`${today}T12:00:00Z`);

describe("dated show listing", () => {
  it("lists a dated show with no ticket link but only buys from open checkouts", () => {
    const noLink = {
      ...events[0],
      slug: "boston-2027-01-16",
      isoDate: "2027-01-16",
      url: "",
      hidden: false,
      status: undefined,
      soldOut: false,
      onSaleAt: undefined,
    };
    expect(getUpcomingDated([noLink], today)).toEqual([noLink]);
    expect(getPurchasableUpcoming([noLink], now)).toEqual([]);
  });

  it("does not hide a show by city name", () => {
    const inventory = ["Chicago", "Denver", "Salt Lake City"].map((city) => ({
      ...events[0],
      city,
      isoDate: "2027-01-16",
      hidden: false,
      status: undefined,
    }));
    expect(getUpcomingDated(inventory, today).map((e) => e.city)).toEqual([
      "Chicago",
      "Denver",
      "Salt Lake City",
    ]);
  });
});

describe("listed show ordering", () => {
  const show = (city: string, isoDate: string, url: string) => ({
    ...events[0],
    city,
    slug: `${city}-${isoDate}`,
    isoDate,
    url,
    hidden: false,
    status: undefined,
    soldOut: false,
    onSaleAt: undefined,
  });
  const link = "https://example.com/t";

  it("orders by date whether or not a show can be bought", () => {
    const soldOut = { ...show("Sold", "2027-03-01", link), soldOut: true };
    const presale = {
      ...show("Presale", "2027-02-01", link),
      onSaleAt: "2099-01-01T00:00:00Z",
    };
    const list = getUpcomingDated(
      [
        soldOut,
        show("Philadelphia", "2027-01-31", link),
        presale,
        show("Manhattan", "2027-01-29", ""),
        show("Boston", "2027-01-16", link),
      ],
      now,
    );
    expect(list.map((e) => e.city)).toEqual([
      "Boston",
      "Manhattan",
      "Philadelphia",
      "Presale",
      "Sold",
    ]);
  });
});

describe("isAwaitingOnSale", () => {
  const now = new Date("2026-08-01T00:00:00Z");

  it("is true only before the on-sale time", () => {
    expect(isAwaitingOnSale({ onSaleAt: "2026-08-02T00:00:00Z" }, now)).toBe(
      true,
    );
    expect(isAwaitingOnSale({ onSaleAt: "2026-07-31T00:00:00Z" }, now)).toBe(
      false,
    );
    expect(isAwaitingOnSale({}, now)).toBe(false);
  });
});

describe("past show listing", () => {
  it("lists past shows newest first and keeps canceled ones hidden", () => {
    const show = (slug: string, isoDate: string) => ({
      ...events[0],
      slug,
      isoDate,
      hidden: false,
      status: undefined,
    });
    const older = show("older", "2026-10-03");
    const newer = show("newer", "2026-11-14");
    const canceled = {
      ...show("canceled", "2026-11-20"),
      status: "canceled" as const,
    };
    const upcoming = show("upcoming", "2027-01-16");

    expect(getPastDated([older, canceled, upcoming, newer], today)).toEqual([
      newer,
      older,
    ]);
  });
});
