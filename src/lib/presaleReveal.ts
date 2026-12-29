const scheduled = new WeakSet<HTMLElement>();

/** Reveal checkout links when cached presale markup arrives after sales open. */
export function revealPresales(root: ParentNode): void {
  root.querySelectorAll<HTMLElement>("[data-presale-notify]").forEach((btn) => {
    const onSaleAt = btn.dataset.presaleNotify!;
    const live = btn.nextElementSibling;
    const wait = Date.parse(onSaleAt) - Date.now();
    // A page left open over the on-sale time updates itself. Longer waits than
    // setTimeout can hold are left to the next load.
    if (wait > 0 && wait < 2 ** 31 && !scheduled.has(btn)) {
      scheduled.add(btn);
      setTimeout(() => {
        // A clock set back leaves time to wait, so let the rescan schedule it.
        scheduled.delete(btn);
        revealPresales(root);
      }, wait);
    }
    if (
      wait <= 0 &&
      live instanceof HTMLElement &&
      live.hasAttribute("data-presale-live")
    ) {
      btn.hidden = true;
      live.removeAttribute("hidden");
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
