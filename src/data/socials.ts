export const SOCIAL_URLS = {
  instagram: "https://www.instagram.com/garammasaladating",
  youtube: "https://www.youtube.com/@GaramMasalaDating",
  facebook: "https://www.facebook.com/profile.php?id=61573350599215",
  threads: "https://www.threads.com/@garammasaladating",
  tiktok: "https://tiktok.com/@garammasaladating",
  x: "https://x.com/GaramDatingShow",
  email: "mailto:contact@garammasaladating.com",
} as const;

export const CREATOR_URLS = {
  surbhi: "https://www.instagram.com/lordmakemetaller/",
  wyatt: "https://www.instagram.com/wyattfeegrado/",
  venue: "https://topsecretcomedyclub.com/",
} as const;

/** Still image YouTube serves for a video, used as a click-to-play cover. */
export const youtubeThumbnail = (
  videoId: string,
  quality: "hqdefault" | "maxresdefault" = "hqdefault",
): string => `https://i.ytimg.com/vi/${videoId}/${quality}.jpg`;
