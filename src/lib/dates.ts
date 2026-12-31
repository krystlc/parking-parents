import { differenceInCalendarDays, format, formatDistance, parseISO } from "date-fns";

// `parseISO` reads `YYYY-MM-DD` as local time. `new Date` reads it as UTC, which is one day early in Tampa.

/** The age of a report, for example `3 months`. */
export function reportAge(date: string, now: Date): string {
  return formatDistance(parseISO(date), now);
}

export function isRecent(date: string, now: Date): boolean {
  return differenceInCalendarDays(now, parseISO(date)) <= 7;
}

/** The date in the form `02/15/2026`, equal in all time zones. */
export function shortDate(date: string): string {
  return format(parseISO(date), "P");
}
