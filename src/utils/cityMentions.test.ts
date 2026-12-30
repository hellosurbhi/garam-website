import { describe, expect, it } from "vitest";
import type { PostBlock } from "@/data/journal/types";
import { linkCityMentions } from "./cityMentions";

const p = (text: string): PostBlock => ({ type: "p", text });
const texts = (blocks: PostBlock[]) =>
  linkCityMentions(blocks).map((b) => b.text);

describe("linkCityMentions", () => {
  it("links the first mention of a city once", () => {
    expect(
      texts([p("Dating in NYC is loud."), p("NYC never sleeps.")]),
    ).toEqual([
      'Dating in <a href="/cities/manhattan">NYC</a> is loud.',
      "NYC never sleeps.",
    ]);
  });

  it("reads New York as one place and skips newspapers", () => {
    expect(texts([p("The New York Times moved to New York.")])).toEqual([
      'The New York Times moved to <a href="/cities/manhattan">New York</a>.',
    ]);
  });

  it("skips a film title and New York named as a state", () => {
    const blocks = [
      p("We rewatched Namastey London."),
      p("California, New York, New Jersey and Texas."),
      p("Families in New Jersey and New York agree."),
      p("The states of New York and California differ."),
    ];
    expect(linkCityMentions(blocks)).toEqual(blocks);
  });

  it("does not read estates as states", () => {
    expect(texts([p("The estates of New York are old.")])[0]).toContain("<a ");
  });

  it("keeps New York in a list of cities", () => {
    expect(texts([p("In New York, New Jersey and Chicago.")])[0]).toContain(
      '<a href="/cities/manhattan">New York</a>',
    );
  });

  it("leaves headings, linked paragraphs and linked cities alone", () => {
    const blocks: PostBlock[] = [
      { type: "h2", text: "Chicago" },
      p('See <a href="/cities/chicago">our Chicago page</a>.'),
      p("Chicago is cold."),
    ];
    expect(linkCityMentions(blocks)).toEqual(blocks);
  });

  it("stops after three cities", () => {
    const out = texts(["Chicago", "Boston", "Toronto", "Houston"].map(p));
    expect(out.filter((t) => t.includes("<a "))).toHaveLength(3);
  });

  it("knows the plain name of a city with a two part label", () => {
    expect(texts([p("Bangalore dates late.")])).toEqual([
      '<a href="/cities/bangalore">Bangalore</a> dates late.',
    ]);
  });

  it("sees a city link written with single quotes", () => {
    const blocks = [
      p("See <a href='/cities/chicago'>here</a>."),
      p("Chicago is cold."),
    ];
    expect(linkCityMentions(blocks)).toEqual(blocks);
  });
});
