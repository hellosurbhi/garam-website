import { describe, expect, it } from "vitest";
import { events } from "@/data/events";
import {
  getListedShows,
  getPurchasableUpcoming,
  isAwaitingOnSale,
  getUpcomingDated,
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

describe("getListedShows ordering", () => {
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

  it("puts open checkouts before no-link shows regardless of date", () => {
    const list = getListedShows(
      [
        show("Philadelphia", "2027-01-31", link),
        show("Manhattan", "2027-01-29", ""),
        show("Boston", "2027-01-16", link),
      ],
      now,
    );
    expect(list.map((e) => e.city)).toEqual([
      "Boston",
      "Philadelphia",
      "Manhattan",
    ]);
  });

  it("keeps each group in date order", () => {
    const list = getListedShows(
      [
        show("B", "2027-02-10", ""),
        show("A", "2027-02-01", ""),
        show("D", "2027-03-10", link),
        show("C", "2027-03-01", link),
      ],
      now,
    );
    expect(list.map((e) => e.city)).toEqual(["C", "D", "A", "B"]);
  });

  it("ranks sold-out and not-yet-on-sale shows with the no-link group", () => {
    const soldOut = { ...show("Sold", "2027-01-05", link), soldOut: true };
    const presale = {
      ...show("Presale", "2027-01-06", link),
      onSaleAt: "2099-01-01T00:00:00Z",
    };
    const list = getListedShows(
      [soldOut, presale, show("Open", "2027-01-20", link)],
      now,
    );
    expect(list.map((e) => e.city)).toEqual(["Open", "Sold", "Presale"]);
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
