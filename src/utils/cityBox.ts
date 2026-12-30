import { CITY_BOX } from "@/data/copy";
import type { EventEntry } from "@/data/events";
import { formatOnSaleDate, monthDay, weekdayName } from "@/utils/eventDate";
import { isAwaitingOnSale } from "@/utils/eventFilters";
import { announcedDetails, type CityPageState } from "@/utils/cityEvents";

export interface CityBox {
  source: string;
  heading: string;
  body: string;
  button: string;
  done: string;
  /** Time, venue and address of a booked show with no ticket link. */
  details?: string[];
  /** Page of the booked show the heading names. */
  showHref?: string;
  /** What a presale box says once its sales open. */
  opened?: Omit<CityBox, "details" | "opened" | "showHref"> & { at: string };
}

/** Ticketed shows a visitor can buy right now. */
export function getOnSaleEvents(
  ticketed: EventEntry[],
  now = new Date(),
): EventEntry[] {
  return ticketed.filter((e) => !e.soldOut && !isAwaitingOnSale(e, now));
}

type Words = Omit<CityBox, "source" | "details" | "showHref" | "heading"> & {
  heading: string;
};

/** The one signup box on a city page: what it says follows the bookings. */
export function resolveCityBox(
  cityName: string,
  { ticketed, unlinked }: CityPageState,
): CityBox {
  const box = (
    words: Words,
    source: string,
    date = "",
    details?: string[],
  ): CityBox => {
    const fill = (text: string) =>
      text.replace("{city}", cityName).replace("{date}", date);
    return {
      source,
      heading: fill(words.heading),
      body: fill(words.body),
      button: words.button,
      done: fill(words.done),
      details,
    };
  };

  const [next, ...later] = unlinked;
  const announced = (details?: string[]) => ({
    ...box(
      CITY_BOX.announced,
      "city_announced",
      `${weekdayName(next.isoDate!)}, ${monthDay(next.isoDate!)}`,
      details,
    ),
    showHref: `/events/${next.slug}`,
  });
  if (!ticketed.length) {
    if (!next?.isoDate) return box(CITY_BOX.noDate, "city_no_date");
    return announced([
      ...announcedDetails(next).slice(1),
      ...later.flatMap(announcedDetails),
    ]);
  }

  const source = "city-page";
  // WHY one reading: a sale opening between two would leave its show in
  // neither list, and this page is built once.
  const now = new Date();
  const onSale = getOnSaleEvents(ticketed, now);
  // Sales can open out of show order, so take the earliest opening.
  const pending = ticketed
    .filter((e) => !e.soldOut && isAwaitingOnSale(e, now))
    .sort((a, b) => Date.parse(a.onSaleAt!) - Date.parse(b.onSaleAt!));
  const onSaleBox = (shows: EventEntry[]) => {
    if (shows.length === 1) {
      return box(CITY_BOX.onSale, source, monthDay(shows[0].isoDate!));
    }
    const { headingSeveral } = CITY_BOX.onSale;
    return box({ ...CITY_BOX.onSale, heading: headingSeveral }, source);
  };
  /** The box once the next pending sales open, counting every show then live. */
  const openedAt = (at: string) => ({
    ...onSaleBox([
      ...onSale,
      ...pending.filter((e) => Date.parse(e.onSaleAt!) === Date.parse(at)),
    ]),
    at,
  });

  const [presale] = pending;
  if (onSale.length) {
    const current = onSaleBox(onSale);
    return presale
      ? { ...current, opened: openedAt(presale.onSaleAt!) }
      : current;
  }
  // A later booked date beats "the next one"; its card already has the details.
  if (!presale) {
    return next?.isoDate ? announced() : box(CITY_BOX.soldOut, "city_sold_out");
  }
  return {
    ...box(
      CITY_BOX.presale,
      "city_presale",
      formatOnSaleDate(presale.onSaleAt!, presale.timezone),
    ),
    opened: openedAt(presale.onSaleAt!),
  };
}
