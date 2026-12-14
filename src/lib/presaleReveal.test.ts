import { afterEach, describe, expect, it } from "vitest";
import { revealPresales } from "./presaleReveal";

const expired =
  '<button data-presale-notify="2000-01-01T00:00:00Z">Notify Me</button><a data-presale-live hidden>Get Tickets</a>';

function expectTicketsVisible(): void {
  expect(document.querySelector<HTMLElement>("button")?.hidden).toBe(true);
  expect(document.querySelector<HTMLElement>("a")?.hidden).toBe(false);
}

afterEach(() => document.body.replaceChildren());

describe("presale checkout reveal", () => {
  it("reveals expired cards in the initial document", () => {
    document.body.innerHTML = expired;
    revealPresales(document);
    expectTicketsVisible();
  });

  it("reveals expired cards inserted later by a server island", async () => {
    const island = document.createElement("section");
    island.innerHTML = expired;
    document.body.append(island);
    await Promise.resolve();
    expectTicketsVisible();
    island.append(document.createElement("p"));
    await Promise.resolve();
    expectTicketsVisible();
  });

  it("waits for the checkout sibling when nodes arrive separately", async () => {
    document.body.innerHTML =
      '<button data-presale-notify="2000-01-01T00:00:00Z">Notify Me</button>';
    await Promise.resolve();
    expect(document.querySelector<HTMLElement>("button")?.hidden).toBe(false);
    document.body.insertAdjacentHTML(
      "beforeend",
      "<a data-presale-live hidden>Get Tickets</a>",
    );
    await Promise.resolve();
    expectTicketsVisible();
  });

  it("keeps future presale cards on Notify Me", async () => {
    document.body.innerHTML = expired.replace("2000-01-01", "2999-01-01");
    await Promise.resolve();
    expect(document.querySelector<HTMLElement>("button")?.hidden).toBe(false);
    expect(document.querySelector<HTMLElement>("a")?.hidden).toBe(true);
  });

  const visibleIds = (): string[] =>
    Array.from(document.body.children)
      .filter((el) => !(el as HTMLElement).hidden)
      .map((el) => el.id);

  it("slots a newly live card ahead of Notify Me cards", () => {
    document.body.innerHTML =
      '<a id="open" data-go-ticket data-event-date="2027-01-10">Open</a>' +
      '<button data-ph-cta="notify_me" id="plain" data-event-date="2027-01-29">Notify Me</button>' +
      '<button data-presale-notify="2000-01-01T00:00:00Z" data-event-date="2027-01-31" data-ph-cta="notify_me" id="pre">Notify Me</button>' +
      '<a data-presale-live data-go-ticket hidden id="live">Get Tickets</a>';
    revealPresales(document);
    expect(visibleIds()).toEqual(["open", "live", "plain"]);
  });

  it("keeps date order inside the open group with no Notify Me card left", () => {
    document.body.innerHTML =
      '<a id="jan10" data-go-ticket data-event-date="2027-01-10">A</a>' +
      '<a id="jan31" data-go-ticket data-event-date="2027-01-31">B</a>' +
      '<button data-presale-notify="2000-01-01T00:00:00Z" data-event-date="2027-01-16" id="pre">Notify Me</button>' +
      '<a data-presale-live data-go-ticket hidden id="live">Get Tickets</a>';
    revealPresales(document);
    expect(visibleIds()).toEqual(["jan10", "live", "jan31"]);
  });

  it("keeps date order when a later Notify Me card follows", () => {
    document.body.innerHTML =
      '<a id="jan31" data-go-ticket data-event-date="2027-01-31">B</a>' +
      '<button data-ph-cta="notify_me" id="jan20" data-event-date="2027-01-20">N</button>' +
      '<button data-presale-notify="2000-01-01T00:00:00Z" data-event-date="2027-01-16" id="pre">Notify Me</button>' +
      '<a data-presale-live data-go-ticket hidden id="live">Get Tickets</a>';
    revealPresales(document);
    expect(visibleIds()).toEqual(["live", "jan31", "jan20"]);
  });
});
