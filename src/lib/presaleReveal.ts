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
      // WHY: server order puts open checkouts before Notify Me cards. A
      // presale that opens after the page was built must join the live group,
      // or the list is out of order until the next rebuild.
      const firstNotify = Array.from(live.parentElement?.children ?? []).find(
        (el) =>
          el instanceof HTMLElement &&
          !el.hidden &&
          el.dataset.phCta === "notify_me",
      );
      if (
        firstNotify &&
        firstNotify.compareDocumentPosition(live) &
          Node.DOCUMENT_POSITION_FOLLOWING
      ) {
        // Move the hidden Notify Me button along so the pair stays adjacent.
        firstNotify.before(btn, live);
      }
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
