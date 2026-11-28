/**
 * Calendar grid arithmetic.
 *
 * Dates are handled as `YYYY-MM-DD` strings and combined with `Date.UTC` used
 * purely as a calendar calculator — never as an instant — so the grid is
 * immune to timezone drift and DST.
 */

import { parseDateOnly, toDateOnly } from './dates'

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

/** Shift a `YYYY-MM-DD` string by whole days. */
export function addDaysToDateOnly(dateOnly: string, days: number): string {
  const date = parseDateOnly(dateOnly)
  if (Number.isNaN(date.getTime())) return dateOnly
  const shifted = new Date(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate() + days),
  )
  return toDateOnly(shifted)
}

/** `YYYY-MM-DD` → `{ year, month (1-12), day }`. */
export function partsOfDateOnly(dateOnly: string): {
  year: number
  month: number
  day: number
} {
  const date = parseDateOnly(dateOnly)
  return {
    year: date.getFullYear(),
    month: date.getMonth() + 1,
    day: date.getDate(),
  }
}

/** Weekday index of a date-only string, 0 = Sunday. */
export function weekdayOf(dateOnly: string): number {
  const date = parseDateOnly(dateOnly)
  return date.getDay()
}

/** The 42 days of a month grid, starting on the Sunday on or before the 1st. */
export function monthGrid(year: number, month: number): string[] {
  const first = new Date(Date.UTC(year, month - 1, 1))
  const offset = first.getUTCDay()
  const days: string[] = []
  for (let index = 0; index < 42; index += 1) {
    days.push(
      toDateOnly(new Date(Date.UTC(year, month - 1, 1 - offset + index))),
    )
  }
  return days
}

/** The 7 days of the week containing `dateOnly`, starting on Sunday. */
export function weekGrid(dateOnly: string): string[] {
  const offset = weekdayOf(dateOnly)
  return Array.from({ length: 7 }, (_, index) =>
    addDaysToDateOnly(dateOnly, index - offset),
  )
}

/** "November 2026" */
export function monthLabel(year: number, month: number): string {
  return `${MONTH_NAMES[month - 1]} ${year}`
}

/** "December" / "December 2026" — the shorter form when it is the current year. */
export function monthShortLabel(
  year: number,
  month: number,
  currentYear: number,
): string {
  return year === currentYear
    ? MONTH_NAMES[month - 1]
    : `${MONTH_NAMES[month - 1]} ${year}`
}

/** "28 Nov 2026" */
export function longDateLabel(dateOnly: string): string {
  const date = parseDateOnly(dateOnly)
  if (Number.isNaN(date.getTime())) return dateOnly
  return `${date.getDate()} ${MONTH_NAMES[date.getMonth()].slice(0, 3)} ${date.getFullYear()}`
}

/** The first and last day of a month, as date-only strings. */
export function monthBounds(
  year: number,
  month: number,
): { start: string; end: string } {
  return {
    start: toDateOnly(new Date(Date.UTC(year, month - 1, 1))),
    end: toDateOnly(new Date(Date.UTC(year, month, 0))),
  }
}
