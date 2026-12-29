import { describe, expect, it } from "vitest";
import { withMinimumLinks } from "./internalLinks";
import type { LinkNode } from "./internalLinks";
import { cities } from "../data/cities";
import { journalPostsPublished } from "../data/journal";

function inboundCounts(graph: Map<string, string[]>): number[] {
  const counts = new Map([...graph.keys()].map((k) => [k, 0]));
  for (const links of graph.values()) {
    for (const l of links) counts.set(l, counts.get(l)! + 1);
  }
  return [...counts.values()];
}

const node = (id: string, links: string[], group?: string): LinkNode => ({
  id,
  links,
  group,
});

describe("withMinimumLinks", () => {
  it("keeps picks first and drops self and unknown links", () => {
    const graph = withMinimumLinks(
      [node("a", ["b", "a", "gone", "b"]), node("b", [])],
      0,
    );
    expect(graph.get("a")).toEqual(["b"]);
  });

  it("prefers a page the target links to, then the same group", () => {
    const graph = withMinimumLinks(
      [
        node("orphan", ["friend"], "x"),
        node("friend", [], "y"),
        node("other", [], "z"),
        node("same", [], "x"),
      ],
      2,
    );
    expect(graph.get("friend")).toContain("orphan");
    expect(graph.get("same")).toContain("orphan");
    expect(graph.get("other")).not.toContain("orphan");
  });

  it("gives every real city page at least 3 inbound links", () => {
    const graph = withMinimumLinks(
      Object.values(cities).map((c) => ({
        id: c.slug,
        links: (c.nearbyCities ?? []).slice(0, 5),
        group: c.region,
      })),
    );
    expect(Math.min(...inboundCounts(graph))).toBeGreaterThanOrEqual(3);
  });

  it("gives every published article at least 3 inbound links", () => {
    const graph = withMinimumLinks(
      journalPostsPublished.map((p) => ({
        id: p.slug,
        links: p.relatedSlugs ?? [],
      })),
    );
    expect(Math.min(...inboundCounts(graph))).toBeGreaterThanOrEqual(3);
  });
});
