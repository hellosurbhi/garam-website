import type { Visitor } from "@/lib/visitorMarket";

function fill(template: string, show: NonNullable<Visitor["show"]>): string {
  return template.replace("{city}", show.city).replace("{date}", show.date);
}

/**
 * Reveal the blocks meant for this visitor and write their show into them.
 * The server renders the "unknown" blocks visible, so a page without
 * location data still has something to ask.
 */
export function applyVisitor(root: ParentNode, visitor: Visitor): void {
  const { show } = visitor;

  if (show) {
    root.querySelectorAll<HTMLElement>("[data-show-text]").forEach((el) => {
      el.textContent = fill(el.dataset.showText ?? "", show);
    });
    root.querySelectorAll<HTMLElement>("[data-show-signup]").forEach((el) => {
      const signup = el.querySelector<HTMLElement>("[data-inline-signup]");
      const heading = signup?.querySelector("h2");
      if (!signup || !heading) return;
      signup.dataset.city = show.city;
      heading.textContent = fill(el.dataset.showSignup ?? "", show);
    });
  }

  // Only a show that is on sale gets a checkout link.
  if (show && visitor.situation === "on_sale_near") {
    root
      .querySelectorAll<HTMLAnchorElement>("[data-show-link]")
      .forEach((link) => {
        // A second apply keeps the click id and campaign tags already added.
        const query = link.hasAttribute("data-go-ticket") ? link.search : "";
        link.href = `/api/go/${show.slug}${query}`;
        link.setAttribute("data-go-ticket", "");
        link.relList.add("nofollow");
        Object.assign(link.dataset, {
          phCapture: "ticket_click",
          phCta: "ticket_vendor",
          eventSlug: show.slug,
          eventVendor: show.vendor,
          eventCity: show.city,
          eventDate: show.date,
        });
      });
  }

  root.querySelectorAll<HTMLElement>("[data-visitors]").forEach((el) => {
    el.hidden = !el.dataset.visitors?.split(" ").includes(visitor.situation);
  });
}
