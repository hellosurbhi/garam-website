import { describe, expect, it } from "vitest";
import { evenLinks, withMinimumLinks } from "./internalLinks";
import { CITY_LINKS_PER_PAGE, cityLinkGraph } from "./cityLinks";
import type { LinkNode } from "./internalLinks";
import { cities } from "../data/cities";
import { journalPostsPublished, journalTopics } from "../data/journal";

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

  it("uses an unrelated page only when no related page is left", () => {
    const orphans = ["a", "b", "c", "d", "e"].map((id) => node(id, [], "x"));
    const graph = withMinimumLinks([...orphans, node("other", [], "z")], 4);
    for (const { id } of orphans) {
      expect(graph.get("other")).not.toContain(id);
    }
  });

  it("gives every published article at least 3 inbound links", () => {
    const graph = withMinimumLinks(
      journalPostsPublished.map((p) => ({
        id: p.slug,
        links: p.relatedSlugs ?? [],
        group: journalTopics.get(p.slug),
      })),
    );
    expect(Math.min(...inboundCounts(graph))).toBeGreaterThanOrEqual(3);
  });
});

describe("evenLinks", () => {
  it("moves a link along so a page nobody picked still gets its share", () => {
    const graph = evenLinks(
      [node("a", ["b"]), node("b", ["a"]), node("c", ["a"])],
      1,
    );
    expect(inboundCounts(graph)).toEqual([1, 1, 1]);
    for (const [id, links] of graph) expect(links).not.toContain(id);
  });

  it("gives every real city page exactly 3 links out and 3 in", () => {
    const graph = cityLinkGraph();
    expect(graph.size).toBe(Object.keys(cities).length);
    for (const [slug, links] of graph) {
      expect(new Set(links).size).toBe(CITY_LINKS_PER_PAGE);
      expect(links).not.toContain(slug);
    }
    expect(new Set(inboundCounts(graph))).toEqual(
      new Set([CITY_LINKS_PER_PAGE]),
    );
  });

  it("keeps Manhattan's neighbours", () => {
    expect(cityLinkGraph().get("manhattan")).toEqual([
      "jersey-city",
      "stamford",
      "providence",
    ]);
  });
});
