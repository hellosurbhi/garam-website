import { describe, expect, it } from "vitest";
import { events, type EventEntry } from "@/data/events";
import { findArticleCity, getArticleNextStep } from "./articleNextStep";

const post = (title: string) => ({
  title,
  slug: title.toLowerCase().replace(/ /g, "-"),
});

const show = (over: Partial<EventEntry>): EventEntry => ({
  ...events[0],
  citySlug: "boston",
  isoDate: "2030-05-01",
  url: "https://example.com/tickets",
  soldOut: false,
  hidden: false,
  status: undefined,
  onSaleAt: undefined,
  venue: {
    name: "V",
    addressLocality: "Boston",
    addressRegion: "MA",
    addressCountry: "US",
  },
  ...over,
});

const now = new Date("2030-01-01T12:00:00Z");

describe("findArticleCity", () => {
  it.each([
    ["Dating in Boston", "boston"],
    ["Find Love in New York", "manhattan"],
    ["The Best NYC Date Spots", "manhattan"],
    ["Desi Singles in New Delhi", "delhi"],
  ])("reads the city from %s", (title, slug) => {
    expect(findArticleCity(post(title))?.slug).toBe(slug);
  });

  it.each([
    "Reading the Signals on a First Date",
    "London vs NYC Dating",
    "Dating Apps in India",
    "Dating in Newcastle",
  ])("finds no single city in %s", (title) => {
    expect(findArticleCity(post(title))).toBeUndefined();
  });
});

describe("getArticleNextStep", () => {
  const boston = post("Dating in Boston");

  it("asks for a ticket when the article city is on sale", () => {
    const list = [show({ isoDate: "2030-06-01" }), show({})];
    expect(getArticleNextStep(boston, now, list)).toMatchObject({
      kind: "ticket",
      event: { isoDate: "2030-05-01" },
    });
  });

  it.each([
    { url: "" },
    { soldOut: true },
    { onSaleAt: "2030-02-01T00:00:00Z" },
  ])("asks for email when the show is announced but %o", (over) => {
    expect(getArticleNextStep(boston, now, [show(over)])).toMatchObject({
      kind: "email",
      city: { slug: "boston" },
    });
  });

  it("asks for email with the city in a touring country with no show", () => {
    const list = [show({ citySlug: "chicago", isoDate: "2029-05-01" })];
    expect(getArticleNextStep(boston, now, list)).toMatchObject({
      kind: "email",
      city: { slug: "boston" },
    });
  });

  it("sends readers outside touring countries to YouTube", () => {
    expect(
      getArticleNextStep(post("Dating in Mumbai"), now, [show({})]),
    ).toEqual({ kind: "youtube" });
  });

  it("ignores canceled and hidden shows when naming touring countries", () => {
    for (const over of [{ status: "canceled" as const }, { hidden: true }]) {
      expect(getArticleNextStep(boston, now, [show(over)])).toEqual({
        kind: "youtube",
      });
    }
  });

  it("offers show dates when the location is unknown", () => {
    const advice = post("How to Flirt");
    expect(getArticleNextStep(advice, now, [show({})])).toEqual({
      kind: "dates",
    });
    expect(getArticleNextStep(advice, now, [])).toEqual({ kind: "email" });
  });
});
