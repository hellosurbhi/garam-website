/**
 * Which kind of visitor this is, relative to the tour. Shared by the server
 * (which decides it) and the browser (which reads it), so it stays free of
 * event data to keep that out of the client bundle.
 */
export type VisitorSituation =
  | "on_sale_near"
  | "announced_near"
  | "touring_country"
  | "outside_tour"
  | "unknown";

export interface NearbyShow {
  slug: string;
  city: string;
  date: string;
  vendor: string;
  /** Set while sales are not open, so a cached answer can expire at that time. */
  onSaleAt?: string;
}

export interface Visitor {
  situation: VisitorSituation;
  show?: NearbyShow;
}

export const VISITOR_SITUATION_KEY = "gmd-visitor-situation";
export const VISITOR_SHOW_KEY = "gmd-visitor-show";
