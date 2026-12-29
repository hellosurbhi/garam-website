import { trackLeadEvent } from "@/lib/analytics";

/** Swap each thumbnail button for the player only when it is tapped. */
export function wireYouTubeFacades(): void {
  document
    .querySelectorAll<HTMLButtonElement>("button[data-youtube-id]")
    .forEach((button) => {
      button.addEventListener("click", () => {
        const id = button.dataset.youtubeId;
        if (!id) return;
        trackLeadEvent("video_played", {
          video_id: id,
          page: window.location.pathname,
        });
        const iframe = document.createElement("iframe");
        iframe.src = `https://www.youtube-nocookie.com/embed/${id}?rel=0&autoplay=1`;
        iframe.title = button.dataset.youtubeTitle ?? "";
        iframe.allow =
          "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen";
        iframe.allowFullscreen = true;
        iframe.style.cssText =
          "width:100%;height:100%;border:none;display:block;";
        button.replaceWith(iframe);
      });
    });
}
