/**
 * Date helpers — the single place where timezone rules live.
 *
 * Two kinds of user input exist:
 *   - date-only  ("2026-12-05")  → stored as `YYYY-MM-DD`, parsed to LOCAL midnight
 *   - date+time  ("2026-12-05" + "18:30") → stored as a full ISO-8601 instant
 *
 * The rule that matters: `new Date('2026-12-05')` parses as UTC midnight, which in
 * UTC+6 is 5 December 18:00 local and can render as "4 Dec" for some users. So we
 * never call it — `parseDateOnly` builds the Date from local components instead.
 */

const DATE_ONLY_RE = /^(\d{4})-(\d{2})-(\d{2})$/
const TIME_ONLY_RE = /^(\d{1,2}):(\d{2})$/

export function isDateOnly(value: string | null | undefined): value is string {
  return typeof value === 'string' && DATE_ONLY_RE.test(value)
}

/** `'2026-12-05'` → local midnight on 5 December 2026. */
export function parseDateOnly(value: string): Date {
  const match = DATE_ONLY_RE.exec(value)
  if (!match) return new Date(NaN)
  const [, y, m, d] = match
  const year = Number(y)
  const month = Number(m)
  const day = Number(d)
  if (month < 1 || month > 12 || day < 1 || day > 31) return new Date(NaN)
  const date = new Date(year, month - 1, day, 0, 0, 0, 0)
  // Reject dates that rolled over, e.g. 2026-02-31 → 3 March.
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return new Date(NaN)
  }
  return date
}

/** Local calendar date of `d` as `YYYY-MM-DD`. */
export function toDateOnly(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

/** Today, in local time, as `YYYY-MM-DD`. */
export function todayDateOnly(now: Date = new Date()): string {
  return toDateOnly(now)
}

export function startOfLocalDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0)
}

export function endOfLocalDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999)
}

/** Local midnight at the start of the day `dateOnly` refers to. */
export function startOfDateOnly(dateOnly: string): Date {
  return startOfLocalDay(parseDateOnly(dateOnly))
}

/** Local 23:59:59.999 on `dateOnly` — used for inclusive end dates. */
export function endOfDateOnly(dateOnly: string): Date {
  return endOfLocalDay(parseDateOnly(dateOnly))
}

/**
 * Combine a date-only string with an optional `HH:mm` local time into an
 * absolute instant, returned as an ISO-8601 string. No time means local
 * midnight (the start of that day).
 */
export function parseLocalDateTime(dateOnly: string, time?: string | null): string {
  const base = parseDateOnly(dateOnly)
  if (time) {
    const match = TIME_ONLY_RE.exec(time.trim())
    if (match) {
      const hours = Number(match[1])
      const minutes = Number(match[2])
      if (hours <= 23 && minutes <= 59) {
        base.setHours(hours, minutes, 0, 0)
      }
    }
  }
  return base.toISOString()
}

/** Calendar-day difference between two instants, ignoring clock time. */
export function diffDays(a: Date, b: Date): number {
  const aUtc = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())
  const bUtc = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate())
  return Math.round((aUtc - bUtc) / 86_400_000)
}

/**
 * Whole calendar days from today until `dateOnly`. Negative when the date has
 * passed, 0 for today.
 */
export function daysUntil(dateOnly: string, now: Date = new Date()): number {
  if (!isDateOnly(dateOnly)) return Number.NaN
  return diffDays(parseDateOnly(dateOnly), now)
}

/** True when `dateOnly` is strictly before today. */
export function isPastDateOnly(dateOnly: string, now: Date = new Date()): boolean {
  if (!isDateOnly(dateOnly)) return false
  return parseDateOnly(dateOnly).getTime() < startOfLocalDay(now).getTime()
}

/** True when `dateOnly` is today. */
export function isTodayDateOnly(dateOnly: string, now: Date = new Date()): boolean {
  if (!isDateOnly(dateOnly)) return false
  return diffDays(parseDateOnly(dateOnly), now) === 0
}

/** True when `dateOnly` falls inside the next 7 days, today included. */
export function isWithinDays(dateOnly: string, days: number, now: Date = new Date()): boolean {
  const delta = daysUntil(dateOnly, now)
  return delta >= 0 && delta <= days
}

const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
]

const MONTHS_FULL = [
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

/** `'2026-12-05'` → `"5 Dec 2026"`. Returns `''` for empty input. */
export function formatDate(dateOnly?: string | null): string {
  if (!isDateOnly(dateOnly)) return ''
  const d = parseDateOnly(dateOnly)
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`
}

/** `'2026-12-05'` → `"5 Dec"`. Used where the year is implied. */
export function formatDateShort(dateOnly?: string | null): string {
  if (!isDateOnly(dateOnly)) return ''
  const d = parseDateOnly(dateOnly)
  return `${d.getDate()} ${MONTHS[d.getMonth()]}`
}

/** An ISO instant → `"5 Dec 2026, 6:30 PM"`. Returns `''` for empty input. */
export function formatDateTime(iso?: string | null): string {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const hours = d.getHours()
  const suffix = hours >= 12 ? 'PM' : 'AM'
  const display = hours % 12 === 0 ? 12 : hours % 12
  const minutes = String(d.getMinutes()).padStart(2, '0')
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}, ${display}:${minutes} ${suffix}`
}

/** An ISO instant → `"6:30 PM"`. */
export function formatTime(iso?: string | null): string {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const hours = d.getHours()
  const suffix = hours >= 12 ? 'PM' : 'AM'
  const display = hours % 12 === 0 ? 12 : hours % 12
  const minutes = String(d.getMinutes()).padStart(2, '0')
  return `${display}:${minutes} ${suffix}`
}

/** Milliseconds remaining until `iso`; negative when it has passed. */
export function msUntil(iso: string, now: Date = new Date()): number {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return Number.NaN
  return d.getTime() - now.getTime()
}

export interface RemainingParts {
  days: number
  hours: number
  minutes: number
  seconds: number
  totalMs: number
  past: boolean
}

/** Break a millisecond span into days/hours/minutes/seconds. */
export function remainingParts(ms: number): RemainingParts {
  const past = ms < 0
  const total = Math.abs(ms)
  return {
    days: Math.floor(total / 86_400_000),
    hours: Math.floor((total % 86_400_000) / 3_600_000),
    minutes: Math.floor((total % 3_600_000) / 60_000),
    seconds: Math.floor((total % 60_000) / 1000),
    totalMs: total,
    past,
  }
}

/** `"2d 14h 22m"` — the compact countdown used on cards. */
export function formatRemaining(ms: number): string {
  if (Number.isNaN(ms)) return ''
  const { days, hours, minutes, seconds, past } = remainingParts(ms)
  if (past) return 'Passed'
  if (days > 0) return `${days}d ${hours}h ${minutes}m`
  if (hours > 0) return `${hours}h ${minutes}m`
  if (minutes > 0) return `${minutes}m ${seconds}s`
  return `${seconds}s`
}

/**
 * The phrase form used on cards: `"Starts in 15 days"`, `"Starts tomorrow"`,
 * `"Starts today"`, `"Ended 3 days ago"`.
 */
export function formatRelativePhrase(dateOnly: string, now: Date = new Date()): string {
  const delta = daysUntil(dateOnly, now)
  if (Number.isNaN(delta)) return ''
  if (delta > 1) return `in ${delta} days`
  if (delta === 1) return 'tomorrow'
  if (delta === 0) return 'today'
  if (delta === -1) return 'yesterday'
  return `${Math.abs(delta)} days ago`
}

/** The `DD Mon` label shown on calendar cells. */
export function calendarDayLabel(dateOnly: string): string {
  if (!isDateOnly(dateOnly)) return ''
  const d = parseDateOnly(dateOnly)
  return `${String(d.getDate()).padStart(2, '0')} ${MONTHS[d.getMonth()]}`
}

/** Weekday initials for a calendar week header. */
export const WEEKDAY_INITIALS = ['S', 'M', 'T', 'W', 'T', 'F', 'S']

export const WEEKDAY_LABELS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
]

/**
 * Convert an ISO instant into the `YYYY-MM-DDTHH:mm` shape an
 * `<input type="datetime-local">` expects, in the browser's own zone.
 */
export function isoToLocalInput(iso: string | null | undefined): string {
  if (!iso) return ''
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  const day = toDateOnly(date)
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  return `${day}T${hours}:${minutes}`
}

/**
 * Convert a `datetime-local` value back into an ISO instant, interpreting it
 * in the browser's own zone. Returns null for an empty value.
 */
export function localInputToIso(value: string): string | null {
  const trimmed = value.trim()
  if (!trimmed) return null
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(trimmed)
  if (!match) return null
  const [, year, month, day, hours, minutes] = match
  const date = new Date(
    Number(year),
    Number(month) - 1,
    Number(day),
    Number(hours),
    Number(minutes),
    0,
    0,
  )
  if (Number.isNaN(date.getTime())) return null
  return date.toISOString()
}

/**
 * A full, unambiguous date: "Saturday, 28 November 2026".
 *
 * Built from the date-only parts so it is identical on the server and in the
 * browser — `Intl` output is not, because the two runtimes can disagree.
 */
export function formatLongDate(dateOnly: string): string {
  if (!isDateOnly(dateOnly)) return ''
  const date = parseDateOnly(dateOnly)
  if (Number.isNaN(date.getTime())) return ''
  const weekday = WEEKDAY_LABELS[date.getDay()]
  return `${weekday}, ${date.getDate()} ${MONTHS_FULL[date.getMonth()]} ${date.getFullYear()}`
}
