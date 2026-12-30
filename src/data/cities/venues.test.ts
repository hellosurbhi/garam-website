import { describe, it, expect } from "vitest";
import { allEvents } from "../events";
import { cities } from "./index";

// Manhattan is the home room. Everywhere else the venue changes between shows,
// so city copy never names one: a confirmed date shows it from the event data.
const HOME = "manhattan";

const ourVenues = [
  ...new Set(
    allEvents
      .filter((e) => e.citySlug !== HOME)
      .map((e) => e.venue?.name ?? "")
      .filter((name) => name && !/\b(Venue|TBA|TBD)\b/i.test(name)),
  ),
];

describe("city copy", () => {
  it("names none of our venues outside the home city", () => {
    const found = Object.entries(cities)
      .filter(([slug]) => slug !== HOME)
      .flatMap(([slug, city]) => {
        const text = JSON.stringify(city);
        return ourVenues
          .filter((venue) => text.includes(venue))
          .map((venue) => `${slug}: ${venue}`);
      });
    expect(found).toEqual([]);
  });
});
