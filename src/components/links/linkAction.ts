import type { IconName } from "@/data/icons";

export interface LinkActionItem {
  label: string;
  /** A link when set, otherwise a button that opens `dialog`. */
  href?: string;
  dialog?: string;
  icon: IconName;
  eventName: string;
  ctaId: string;
  description: string;
}
