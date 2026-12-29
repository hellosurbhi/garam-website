export interface LinkNode {
  id: string;
  /** Hand-picked links, always kept and shown first. */
  links: string[];
  /** Region or category, preferred when a link has to be added. */
  group?: string;
}

/** A page past this many added links is only used when no other page is left. */
const SOFT_CAP = 3;

/**
 * Outbound links per page so that every page is linked from at least `min`
 * others.
 * WHY: search engines skip pages nothing points at, and hand-picked lists
 * leave many pages with one link or none. Picks stay first; extras go to pages
 * the target already links to, then the same group, spread evenly. The result
 * depends only on the input, so links do not move between builds.
 */
export function withMinimumLinks(
  nodes: LinkNode[],
  min = 3,
): Map<string, string[]> {
  const ids = new Set(nodes.map((n) => n.id));
  const out = new Map(
    nodes.map((n) => [
      n.id,
      [...new Set(n.links)].filter((l) => l !== n.id && ids.has(l)),
    ]),
  );
  const inbound = new Map(nodes.map((n) => [n.id, 0]));
  for (const links of out.values()) {
    for (const l of links) inbound.set(l, inbound.get(l)! + 1);
  }
  const added = new Map(nodes.map((n) => [n.id, 0]));

  for (const target of nodes) {
    const missing = min - inbound.get(target.id)!;
    if (missing <= 0) continue;
    const tier = (n: LinkNode) =>
      target.links.includes(n.id)
        ? 0
        : n.group && n.group === target.group
          ? 1
          : 2;
    nodes
      .filter((n) => n.id !== target.id && !out.get(n.id)!.includes(target.id))
      .sort(
        (a, b) =>
          Number(added.get(a.id)! >= SOFT_CAP) -
            Number(added.get(b.id)! >= SOFT_CAP) ||
          tier(a) - tier(b) ||
          added.get(a.id)! - added.get(b.id)! ||
          a.id.localeCompare(b.id),
      )
      .slice(0, missing)
      .forEach((source) => {
        out.get(source.id)!.push(target.id);
        added.set(source.id, added.get(source.id)! + 1);
      });
  }
  return out;
}
