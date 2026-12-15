import { describe, expect, it } from "vitest";
import {
  BLOCK_END,
  BLOCK_START,
  buildEvidenceBlock,
  replaceEvidenceBlock,
  routeForPageFile,
  selectRoutes,
  shotFileName,
} from "./pr-evidence.mjs";

describe("routeForPageFile", () => {
  it("maps static pages and index files", () => {
    expect(routeForPageFile("src/pages/faq.astro")).toBe("/faq");
    expect(routeForPageFile("src/pages/index.astro")).toBe("/");
    expect(routeForPageFile("src/pages/journal/index.astro")).toBe("/journal");
  });
  it("skips dynamic, api, login-gated and non-page files", () => {
    expect(routeForPageFile("src/pages/cities/[slug].astro")).toBeNull();
    expect(routeForPageFile("src/pages/api/go/[slug].ts")).toBeNull();
    expect(routeForPageFile("src/pages/admin.astro")).toBeNull();
    expect(
      routeForPageFile("src/components/tickets/TicketCard.astro"),
    ).toBeNull();
  });
});

describe("selectRoutes", () => {
  it("always includes home and tickets, then changed pages, without duplicates", () => {
    expect(
      selectRoutes(["src/pages/tickets.astro", "src/pages/hosts.astro"]),
    ).toEqual(["/", "/tickets", "/hosts"]);
  });
  it("caps the number of routes", () => {
    const files = Array.from({ length: 20 }, (_, i) => `src/pages/p${i}.astro`);
    expect(selectRoutes(files)).toHaveLength(6);
  });
});

describe("evidence block", () => {
  const block = buildEvidenceBlock({
    previewUrl: "https://preview.example.vercel.app",
    imageBase: "https://raw.example/pr-1/abc1234",
    routes: ["/", "/faq"],
    sha: "abc1234def",
  });

  it("puts the preview link first and one image pair per route", () => {
    expect(block.startsWith(BLOCK_START)).toBe(true);
    expect(block.endsWith(BLOCK_END)).toBe(true);
    expect(block).toContain("(https://preview.example.vercel.app)");
    expect(block).toContain(`/${shotFileName("/", "mobile")}`);
    expect(block).toContain(`/${shotFileName("/faq", "desktop")}`);
  });

  it("appends when absent and keeps the hand-written body", () => {
    const body = "## What\nHand written\n\n## Operator steps\n1. Do it";
    const out = replaceEvidenceBlock(body, block);
    expect(out.startsWith(body)).toBe(true);
    expect(out).toContain(block);
  });

  it("replaces in place on a second run instead of duplicating", () => {
    const first = replaceEvidenceBlock("Intro\n", block);
    const next = buildEvidenceBlock({
      previewUrl: "https://new.example",
      imageBase: "https://raw.example/pr-1/fff0000",
      routes: ["/"],
      sha: "fff0000aaa",
    });
    const second = replaceEvidenceBlock(`${first}\nTrailing text`, next);
    expect(second.match(/pr-evidence:start/g)).toHaveLength(1);
    expect(second).toContain("https://new.example");
    expect(second).not.toContain("preview.example.vercel.app");
    expect(second.endsWith("\nTrailing text")).toBe(true);
  });

  it("handles an empty or missing body", () => {
    expect(replaceEvidenceBlock(null, block)).toContain(BLOCK_START);
  });
});
