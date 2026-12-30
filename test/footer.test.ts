import { expect, it, vi } from "vitest";
import { FOOTER_SHOW_LINKS } from "@/data/footer";

vi.mock("@/data/events", async (importOriginal) => {
  const events = await importOriginal<typeof import("@/data/events")>();
  return {
    ...events,
    allEvents: [
      { citySlug: "boston", isoDate: "2099-01-01", url: "#" },
      { citySlug: "dallas", isoDate: "2099-02-01", url: "https://example.org" },
      { citySlug: "dallas", isoDate: "2099-03-01", url: "https://example.org" },
    ],
    TBA_CITY_SLUGS: ["boston", "houston"],
  };
});

it("puts ticketed cities first, keeps dated cities and fills gaps without duplicates", () => {
  expect(FOOTER_SHOW_LINKS.map((link) => link.href)).toEqual([
    "/cities/dallas",
    "/cities/boston",
    "/cities/houston",
    "/cities",
  ]);
});
