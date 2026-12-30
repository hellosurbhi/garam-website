import { afterEach, describe, expect, it, vi } from "vitest";
import { revealPresales } from "./presaleReveal";

const expired =
  '<button data-presale-notify="2000-01-01T00:00:00Z">Notify Me</button><a data-presale-live hidden>Get Tickets</a>';

function expectTicketsVisible(): void {
  expect(document.querySelector<HTMLElement>("button")?.hidden).toBe(true);
  expect(document.querySelector<HTMLElement>("a")?.hidden).toBe(false);
}

afterEach(() => document.body.replaceChildren());

describe("presale checkout reveal", () => {
  it("reveals an open page when the on sale time arrives", () => {
    vi.useFakeTimers();
    const opens = new Date(Date.now() + 1000).toISOString();
    document.body.innerHTML = expired.replace("2000-01-01T00:00:00Z", opens);
    revealPresales(document);
    expect(document.querySelector<HTMLElement>("a")?.hidden).toBe(true);
    vi.advanceTimersByTime(1000);
    expectTicketsVisible();
    vi.useRealTimers();
  });

  it("waits again when the clock was set back", () => {
    vi.useFakeTimers();
    const start = Date.now();
    document.body.innerHTML = expired.replace(
      "2000-01-01T00:00:00Z",
      new Date(start + 1000).toISOString(),
    );
    revealPresales(document);
    vi.setSystemTime(start - 500);
    vi.advanceTimersByTime(1000);
    expect(document.querySelector<HTMLElement>("a")?.hidden).toBe(true);
    vi.advanceTimersByTime(500);
    expectTicketsVisible();
    vi.useRealTimers();
  });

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

  it("leaves a newly live card at its date, between other shows", () => {
    document.body.innerHTML =
      '<a id="jan10" data-event-date="2027-01-10">Open</a>' +
      '<button id="jan20" data-event-date="2027-01-20">Notify Me</button>' +
      '<button data-presale-notify="2000-01-01T00:00:00Z" data-event-date="2027-01-31" id="pre">Notify Me</button>' +
      '<a data-presale-live data-go-ticket hidden data-event-date="2027-01-31" id="jan31">Get Tickets</a>';
    revealPresales(document);
    expect(visibleIds()).toEqual(["jan10", "jan20", "jan31"]);
  });
});
