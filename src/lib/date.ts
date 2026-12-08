/**
 * Deterministic date formatting in Ulaanbaatar time (UTC+8, no DST).
 *
 * We deliberately avoid `Intl`/`toLocaleString` here: the "mn" locale is not
 * available in every browser, which would make server and client output differ
 * and break hydration. These helpers produce identical strings everywhere.
 */

const UB_OFFSET_MS = 8 * 60 * 60 * 1000;

const WEEKDAYS = ["Ням", "Даваа", "Мягмар", "Лхагва", "Пүрэв", "Баасан", "Бямба"] as const;

const pad = (n: number) => String(n).padStart(2, "0");

export interface EventDateParts {
  /** Epoch milliseconds of the event start. */
  timestamp: number;
  year: number;
  month: number;
  day: number;
  /** e.g. "Бямба гараг" */
  weekday: string;
  /** e.g. "17:00" */
  time: string;
}

export function getEventDateParts(iso: string): EventDateParts {
  const timestamp = Date.parse(iso);
  const ub = new Date(timestamp + UB_OFFSET_MS);
  return {
    timestamp,
    year: ub.getUTCFullYear(),
    month: ub.getUTCMonth() + 1,
    day: ub.getUTCDate(),
    weekday: `${WEEKDAYS[ub.getUTCDay()]} гараг`,
    time: `${pad(ub.getUTCHours())}:${pad(ub.getUTCMinutes())}`,
  };
}

/** "2027 оны 6-р сарын 19" */
export function formatLongDate({ year, month, day }: EventDateParts): string {
  return `${year} оны ${month}-р сарын ${day}`;
}

/** "2027.06.19" */
export function formatDotDate({ year, month, day }: EventDateParts): string {
  return `${year}.${pad(month)}.${pad(day)}`;
}

/** Splits an event ISO string into the values of `<input type="date">` and `<input type="time">` (UB time). */
export function toDateTimeInputs(iso: string): { date: string; time: string } {
  const { year, month, day, time } = getEventDateParts(iso);
  return { date: `${year}-${pad(month)}-${pad(day)}`, time };
}

/** Inverse of `toDateTimeInputs`: "2027-06-19" + "17:00" → "2027-06-19T17:00:00+08:00". */
export function fromDateTimeInputs(date: string, time: string): string {
  return `${date}T${time}:00+08:00`;
}

/** For plain YYYY-MM-DD strings such as RSVP deadlines → "2027.06.05" */
export function formatIsoDay(isoDay: string): string {
  return isoDay.replaceAll("-", ".");
}

/** Google Calendar "add event" link (UTC timestamps). */
export function googleCalendarUrl(opts: {
  title: string;
  iso: string;
  durationHours?: number;
  location: string;
  details?: string;
}): string {
  const start = Date.parse(opts.iso);
  const end = start + (opts.durationHours ?? 4) * 60 * 60 * 1000;
  const fmt = (ms: number) => new Date(ms).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: opts.title,
    dates: `${fmt(start)}/${fmt(end)}`,
    location: opts.location,
    details: opts.details ?? "",
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
