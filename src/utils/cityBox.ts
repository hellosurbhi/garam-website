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
}

/** Ticketed shows a visitor can buy right now. */
export function getOnSaleEvents(ticketed: EventEntry[]): EventEntry[] {
  return ticketed.filter((e) => !e.soldOut && !isAwaitingOnSale(e));
}

type Words = Omit<CityBox, "source" | "details" | "heading"> & {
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

  if (!ticketed.length) {
    const [next, ...later] = unlinked;
    if (!next?.isoDate) return box(CITY_BOX.noDate, "city_no_date");
    return box(
      CITY_BOX.announced,
      "city_announced",
      `${weekdayName(next.isoDate)}, ${monthDay(next.isoDate)}`,
      [...announcedDetails(next).slice(1), ...later.flatMap(announcedDetails)],
    );
  }

  const source = "city-page";
  const onSale = getOnSaleEvents(ticketed);
  if (onSale.length === 1) {
    return box(CITY_BOX.onSale, source, monthDay(onSale[0].isoDate!));
  }
  if (onSale.length) {
    const { headingSeveral } = CITY_BOX.onSale;
    return box({ ...CITY_BOX.onSale, heading: headingSeveral }, source);
  }
  const presale = ticketed.find((e) => !e.soldOut && isAwaitingOnSale(e));
  if (!presale) return box(CITY_BOX.soldOut, source);
  return box(
    CITY_BOX.presale,
    source,
    formatOnSaleDate(presale.onSaleAt!, presale.timezone),
  );
}
