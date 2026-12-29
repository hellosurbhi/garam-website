export interface LinkNode {
  id: string;
  /** Hand-picked links, shown first. */
  links: string[];
  /** Links `evenLinks` never moves to make room for another page. */
  locked?: string[];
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
 * the target already links to, then the same group, spread evenly. A page
 * outside the group is used only when no related page is left. The result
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
          Number(tier(a) === 2) - Number(tier(b) === 2) ||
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

/**
 * Exactly `perPage` outbound and inbound links for every page.
 * WHY: a page with a short list of links can only give every page `perPage`
 * links in if every page also gives exactly that many out. Picks are placed
 * first; a page left short gets one by moving another page's link along (an
 * augmenting path), which `withMinimumLinks` cannot do because it only adds.
 * Deterministic, so links do not move between builds.
 */
export function evenLinks(
  nodes: LinkNode[],
  perPage: number,
): Map<string, string[]> {
  const size = Math.min(perPage, nodes.length - 1);
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const sorted = [...byId.keys()].sort();
  const out = new Map(sorted.map((id) => [id, new Set<string>()]));
  const sources = new Map(sorted.map((id) => [id, new Set<string>()]));
  const link = (from: string, to: string) => {
    out.get(from)!.add(to);
    sources.get(to)!.add(from);
  };
  const open = (from: string, to: string) =>
    from !== to &&
    byId.has(to) &&
    !out.get(from)!.has(to) &&
    out.get(from)!.size < size &&
    sources.get(to)!.size < size;

  for (const n of nodes) {
    for (const to of n.locked ?? []) if (open(n.id, to)) link(n.id, to);
  }
  for (let rank = 0; rank < nodes.length; rank++) {
    if (nodes.every((n) => rank >= n.links.length)) break;
    for (const n of nodes) {
      const to = n.links[rank];
      if (to && open(n.id, to)) link(n.id, to);
    }
  }

  const preferences = new Map<string, string[]>();
  const preferred = (from: string) => {
    let list = preferences.get(from);
    if (!list) {
      const n = byId.get(from)!;
      // Start after the page's own name so extra links spread out.
      const at = sorted.indexOf(from);
      const rest = [...sorted.slice(at + 1), ...sorted.slice(0, at)];
      const sameGroup = (id: string) =>
        !!n.group && byId.get(id)!.group === n.group;
      list = [
        ...new Set([
          ...n.links.filter((id) => id !== from && byId.has(id)),
          ...rest.filter(sameGroup),
          ...rest,
        ]),
      ];
      preferences.set(from, list);
    }
    return list;
  };

  /** Give `start` one more link, moving other links along if needed. */
  const augment = (start: string): boolean => {
    const reachedBy = new Map<string, string>();
    const givesUp = new Map<string, string>();
    const queue = [start];
    for (const from of queue) {
      for (const to of preferred(from)) {
        if (reachedBy.has(to) || out.get(from)!.has(to)) continue;
        reachedBy.set(to, from);
        if (sources.get(to)!.size < size) {
          let target: string | undefined = to;
          while (target) {
            const source: string = reachedBy.get(target)!;
            const dropped: string | undefined = givesUp.get(source);
            link(source, target);
            if (dropped) {
              out.get(source)!.delete(dropped);
              sources.get(dropped)!.delete(source);
            }
            target = dropped;
          }
          return true;
        }
        for (const other of sources.get(to)!) {
          if (other === start || givesUp.has(other)) continue;
          if (byId.get(other)!.locked?.includes(to)) continue;
          givesUp.set(other, to);
          queue.push(other);
        }
      }
    }
    return false;
  };

  for (const n of nodes) {
    while (out.get(n.id)!.size < size && augment(n.id));
  }

  return new Map(
    nodes.map((n) => {
      const chosen = out.get(n.id)!;
      const first = [...(n.locked ?? []), ...n.links].filter((id) =>
        chosen.has(id),
      );
      return [n.id, [...new Set([...first, ...chosen])]];
    }),
  );
}
