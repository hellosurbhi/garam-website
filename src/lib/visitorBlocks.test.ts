// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";
import { applyVisitor } from "./visitorBlocks";

const show = {
  slug: "new-york",
  city: "New York, NY",
  date: "Jan 29",
  vendor: "other",
};
const get = (id: string) => document.getElementById(id) as HTMLElement;

describe("applyVisitor", () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <div id="ticket" data-visitors="on_sale_near" hidden>
        <h2 id="heading" data-show-text="We're coming to {city}"></h2>
        <a id="link" href="/tickets" data-show-link>Get Tickets</a>
      </div>
      <div id="soon" data-visitors="announced_near" data-show-signup="Tell me when {city} goes on sale" hidden>
        <section data-inline-signup><h2>Show news</h2></section>
      </div>
      <div id="fallback" data-visitors="unknown"></div>`;
  });

  it("offers checkout for a show on sale near the visitor", () => {
    applyVisitor(document, { situation: "on_sale_near", show });
    expect(get("ticket").hidden).toBe(false);
    expect(get("fallback").hidden).toBe(true);
    expect(get("heading").textContent).toBe("We're coming to New York, NY");
    expect(get("link").getAttribute("href")).toBe("/api/go/new-york");
    expect(get("link").hasAttribute("data-go-ticket")).toBe(true);
  });

  it("never links checkout for a show that is not on sale", () => {
    applyVisitor(document, { situation: "announced_near", show });
    expect(get("ticket").hidden).toBe(true);
    expect(get("link").getAttribute("href")).toBe("/tickets");
    expect(get("soon").hidden).toBe(false);
    expect(get("soon").querySelector("h2")?.textContent).toBe(
      "Tell me when New York, NY goes on sale",
    );
    expect(get("soon").querySelector("section")?.dataset.city).toBe(show.city);
  });

  it("keeps the default block when the location is unknown", () => {
    applyVisitor(document, { situation: "unknown" });
    expect(get("fallback").hidden).toBe(false);
    expect(get("ticket").hidden).toBe(true);
  });
});

describe("applyVisitor a second time", () => {
  it("keeps the tracking already added to the ticket link", () => {
    document.body.innerHTML = '<a data-show-link href="/tickets">Tickets</a>';
    const visitor = {
      situation: "on_sale_near" as const,
      show: {
        slug: "boston",
        city: "Boston",
        date: "January 16",
        vendor: "eventbrite",
      },
    };
    applyVisitor(document, visitor);
    const link = document.querySelector("a")!;
    link.href += "?eid=abc&utm_source=ig";
    applyVisitor(document, visitor);
    expect(link.getAttribute("href")).toBe(
      "/api/go/boston?eid=abc&utm_source=ig",
    );
  });
});
