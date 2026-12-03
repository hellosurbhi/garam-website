import { describe, expect, it } from "vitest";
import { events } from "@/data/events";
import { getPurchasableUpcoming, getUpcomingDated } from "./eventFilters";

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
    expect(getPurchasableUpcoming([noLink], today, now)).toEqual([]);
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
