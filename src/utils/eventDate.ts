// WHY: relative, not "@/": cityEvents.ts imports this file and astro.config.mjs
// imports cityEvents.ts, and Astro's config loader cannot resolve the alias.
import { isDisplayable } from "../data/events";
import { showDay } from "./eventZone";
import type { DayClock } from "./eventZone";

const MONTHS: Record<string, number> = {
  Jan: 0,
  Feb: 1,
  Mar: 2,
  Apr: 3,
  May: 4,
  Jun: 5,
  Jul: 6,
  Aug: 7,
  Sep: 8,
  Oct: 9,
  Nov: 10,
  Dec: 11,
};

/**
 * Returns true if the event date string (e.g. "Feb 22", "Mar 7") is in the past.
 * Returns false for "TBA" or unparseable strings.
 *
 * Handles the no-year ambiguity: if assigning the current year would place
 * the date more than 6 months in the future, we assume it was last year
 * (covers the Dec→Jan wrap-around).
 */
export function isEventPast(dateStr: string): boolean {
  const parts = dateStr.trim().split(/\s+/);
  if (parts.length !== 2) return false;

  const monthIndex = MONTHS[parts[0]];
  if (monthIndex === undefined) return false;

  const day = parseInt(parts[1], 10);
  if (isNaN(day) || day < 1 || day > 31) return false;

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  let eventDate = new Date(now.getFullYear(), monthIndex, day);

  const sixMonthsMs = 6 * 30 * 24 * 60 * 60 * 1000;
  if (eventDate.getTime() - today.getTime() > sixMonthsMs) {
    eventDate = new Date(now.getFullYear() - 1, monthIndex, day);
  }

  return eventDate < today;
}

/**
 * Extract the month abbreviation from a date string like "Feb 22".
 * Returns "" for "TBA" or unparseable strings.
 */
export function parseMonth(dateStr: string): string {
  const parts = dateStr.trim().split(/\s+/);
  return parts.length >= 2 && parts[0] in MONTHS ? parts[0] : "";
}

/**
 * Extract the day number from a date string like "Feb 22".
 * Returns "" for "TBA" or unparseable strings.
 */
export function parseDay(dateStr: string): string {
  const parts = dateStr.trim().split(/\s+/);
  return parts.length >= 2 && !isNaN(parseInt(parts[1], 10)) ? parts[1] : "";
}

export const ON_SALE_DATE_FORMAT: Intl.DateTimeFormatOptions = {
  weekday: "short",
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
  timeZone: "America/New_York",
  timeZoneName: "short",
};

/** On-sale moment in the show's own zone (Eastern unless `timezone` is set). */
export function formatOnSaleDate(iso: string, timezone?: string): string {
  return new Date(iso).toLocaleString("en-US", {
    ...ON_SALE_DATE_FORMAT,
    ...(timezone ? { timeZone: timezone } : {}),
  });
}

/**
 * Returns true if an event should be shown as upcoming.
 * Uses isoDate for dated events (reliable ISO comparison) and passes TBA events
 * (no isoDate) through as upcoming. Hidden and canceled events always return
 * false (canceled shows stay in events.ts as permanent records; see
 * EVENTS-HISTORY.md).
 */
export function isUpcomingByIso(
  event: {
    isoDate?: string;
    hidden?: boolean;
    status?: "canceled";
    timezone?: string;
  },
  clock?: DayClock,
): boolean {
  if (!isDisplayable(event)) return false;
  if (!event.isoDate) return true;
  return event.isoDate >= showDay(event, clock);
}

/**
 * Returns true if an event's date has passed. Prefers `isoDate` (plain ISO
 * string comparison, same semantics as isUpcomingByIso) when present;
 * `event.date` alone (e.g. "Feb 22") has no year, so isEventPast() has to
 * guess one, and a future rebuild of a permanent, statically generated
 * /events/[slug] page could guess wrong and reclassify an old show as
 * upcoming, exposing a stale checkout link. isoDate never has that
 * ambiguity, so it's used whenever the event has one; isEventPast() is
 * only the fallback for TBA/yearless entries that have no isoDate at all.
 */
export function isEventDatePast(
  event: { isoDate?: string; date: string; timezone?: string },
  clock?: DayClock,
): boolean {
  if (event.isoDate) return event.isoDate < showDay(event, clock);
  return isEventPast(event.date);
}

/**
 * Adds (or subtracts, for a negative value) minutes to a 24h "HH:MM" string.
 * Wraps within a single day; show run-of-show never crosses midnight.
 */
export function addMinutesToTime(hhmm: string, minutes: number): string {
  const [h, m] = hhmm.split(":").map(Number);
  const total = h * 60 + m + minutes;
  const wrapped = ((total % 1440) + 1440) % 1440;
  return `${String(Math.floor(wrapped / 60)).padStart(2, "0")}:${String(wrapped % 60).padStart(2, "0")}`;
}

/**
 * Formats a 24-hour "HH:MM" string for display.
 * "18:00" → "6 PM", "19:30" → "7:30 PM", "00:00" → "12 AM".
 */
export function formatDisplayTime(hhmm: string): string {
  const parts = hhmm.split(":");
  const h = parseInt(parts[0] ?? "", 10);
  const m = parseInt(parts[1] ?? "0", 10);
  if (isNaN(h)) return hhmm;
  const period = h >= 12 ? "PM" : "AM";
  const hour = h > 12 ? h - 12 : h === 0 ? 12 : h;
  return m === 0
    ? `${hour} ${period}`
    : `${hour}:${String(m).padStart(2, "0")} ${period}`;
}

/** Milliseconds until the next midnight. */
export function msUntilMidnight(): number {
  const now = new Date();
  const midnight = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + 1,
  );
  return midnight.getTime() - now.getTime();
}

export const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

/** "April 11" from an ISO date, with no timezone math. */
export function monthDay(isoDate: string): string {
  const [, m, d] = isoDate.split("-").map(Number);
  return `${MONTH_NAMES[m - 1]} ${d}`;
}

/** "Sunday" from an ISO date, read as UTC so no timezone can shift it. */
export function weekdayName(isoDate: string): string {
  return new Date(`${isoDate}T00:00:00Z`).toLocaleDateString("en-US", {
    weekday: "long",
    timeZone: "UTC",
  });
}

/** "April 11, 2027" from an ISO date. */
export function longDate(isoDate: string): string {
  return `${monthDay(isoDate)}, ${isoDate.slice(0, 4)}`;
}
