function isOpenCheckout(el: HTMLElement): boolean {
  return (
    el.matches("[data-go-ticket]") ||
    el.querySelector("[data-go-ticket]") !== null
  );
}

/** Reveal checkout links when cached presale markup arrives after sales open. */
export function revealPresales(root: ParentNode): void {
  root.querySelectorAll<HTMLElement>("[data-presale-notify]").forEach((btn) => {
    const onSaleAt = btn.dataset.presaleNotify!;
    const live = btn.nextElementSibling;
    if (
      Date.now() >= Date.parse(onSaleAt) &&
      live instanceof HTMLElement &&
      live.hasAttribute("data-presale-live")
    ) {
      btn.hidden = true;
      live.removeAttribute("hidden");
      // WHY: server order is open checkouts by date, then everything else.
      // A presale that opens after the page was built must slot into the open
      // group at its date, or the list is out of order until the next rebuild.
      // The first card that is not an earlier-or-equal open checkout marks the
      // spot; the hidden Notify Me button moves with it so the pair stays
      // adjacent.
      const myDate = btn.dataset.eventDate ?? "";
      const spot = Array.from(live.parentElement?.children ?? []).find(
        (el) =>
          el instanceof HTMLElement &&
          el !== btn &&
          el !== live &&
          !el.hidden &&
          !(isOpenCheckout(el) && (el.dataset.eventDate ?? "") <= myDate),
      );
      if (spot) spot.before(btn, live);
    }
  });
}

revealPresales(document);

// Server islands insert cards after the initial document scan has finished.
new MutationObserver((records) => {
  const hasPresaleContent = records.some((record) =>
    Array.from(record.addedNodes).some(
      (node) =>
        node instanceof Element &&
        (node.matches("[data-presale-notify], [data-presale-live]") ||
          node.querySelector("[data-presale-notify], [data-presale-live]")),
    ),
  );
  if (hasPresaleContent) revealPresales(document);
}).observe(document, { childList: true, subtree: true });
