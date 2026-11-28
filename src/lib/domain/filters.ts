import { diffDays, endOfDateOnly, isDateOnly, startOfLocalDay } from './dates'
import type { CompetitionMode, Hackathon, HackathonStatus, Priority } from './types'

export type FutureFilter =
  | 'this_week'
  | 'this_month'
  | 'online'
  | 'offline'
  | 'hybrid'
  | 'high_priority'
  | 'registration_open'
  | 'registration_closing_soon'

export type DeadlineFilter =
  | 'today'
  | 'tomorrow'
  | 'this_week'
  | 'this_month'
  | 'overdue'
  | 'completed'

export type AchievementFilter =
  | 'winner'
  | 'first_runner_up'
  | 'second_runner_up'
  | 'finalist'
  | 'participant'
  | 'did_not_qualify'
  | 'disqualified'

/** "Registration closing soon" window, in days. */
export const CLOSING_SOON_DAYS = 7

/**
 * Rolling window for "this week": today plus the next 6 days.
 */
export function isThisWeek(dateOnly: string, now: Date = new Date()): boolean {
  const delta = diffDays(parseSafe(dateOnly), now)
  return delta >= 0 && delta < 7
}

/**
 * "This month" is the remainder of the current calendar month, today included.
 */
export function isThisMonth(dateOnly: string, now: Date = new Date()): boolean {
  if (!isDateOnly(dateOnly)) return false
  const target = parseSafe(dateOnly)
  if (target.getMonth() !== now.getMonth()) return false
  if (target.getFullYear() !== now.getFullYear()) return false
  return diffDays(target, now) >= 0
}

function parseSafe(dateOnly: string): Date {
  const [y, m, d] = dateOnly.split('-').map(Number)
  return new Date(y, m - 1, d)
}

/** Registration is open when today sits inside the registration window. */
export function isRegistrationOpen(
  hackathon: Pick<Hackathon, 'registrationStart' | 'registrationDeadline'>,
  now: Date = new Date(),
): boolean {
  const { registrationStart, registrationDeadline } = hackathon
  if (!registrationStart || !registrationDeadline) return false
  const start = startOfLocalDay(parseSafe(registrationStart)).getTime()
  const end = endOfDateOnly(registrationDeadline).getTime()
  const nowMs = now.getTime()
  return nowMs >= start && nowMs <= end
}

/** Registration is open and closes within the next week. */
export function isRegistrationClosingSoon(
  hackathon: Pick<Hackathon, 'registrationStart' | 'registrationDeadline'>,
  now: Date = new Date(),
): boolean {
  if (!isRegistrationOpen(hackathon, now)) return false
  const deadline = hackathon.registrationDeadline!
  const delta = diffDays(parseSafe(deadline), now)
  return delta >= 0 && delta <= CLOSING_SOON_DAYS
}

/** Case-insensitive substring match across the searchable fields. */
export function matchesSearch(hackathon: Hackathon, query: string): boolean {
  const needle = query.trim().toLowerCase()
  if (!needle) return true

  const haystack: string[] = [
    hackathon.title ?? '',
    hackathon.organizer ?? '',
    hackathon.category ?? '',
    hackathon.teamName ?? '',
    ...(hackathon.tags ?? []),
  ]

  return haystack.some((value) => value.toLowerCase().includes(needle))
}

export function applySearch(hackathons: Hackathon[], query: string): Hackathon[] {
  if (!query.trim()) return hackathons
  return hackathons.filter((h) => matchesSearch(h, query))
}

export interface FutureFilterOptions {
  mode?: CompetitionMode | null
  priority?: Priority | null
  registrationOpen?: boolean
  registrationClosingSoon?: boolean
}

/** Apply the Future tab's filter set. */
export function applyFutureFilters(
  hackathons: Hackathon[],
  filters: FutureFilter[],
  now: Date = new Date(),
): Hackathon[] {
  return hackathons.filter((h) =>
    filters.every((filter) => {
      switch (filter) {
        case 'this_week':
          return h.startDate ? isThisWeek(h.startDate, now) : false
        case 'this_month':
          return h.startDate ? isThisMonth(h.startDate, now) : false
        case 'online':
          return h.mode === 'online'
        case 'offline':
          return h.mode === 'offline'
        case 'hybrid':
          return h.mode === 'hybrid'
        case 'high_priority':
          return h.priority === 'high'
        case 'registration_open':
          return isRegistrationOpen(h, now)
        case 'registration_closing_soon':
          return isRegistrationClosingSoon(h, now)
        default:
          return true
      }
    }),
  )
}

/** Apply the Completed tab's achievement and year filters. */
export function applyAchievementFilters(
  hackathons: Hackathon[],
  results: AchievementFilter[],
  year: number | null,
): Hackathon[] {
  return hackathons.filter((h) => {
    if (results.length > 0 && (!h.result || !results.includes(h.result as AchievementFilter))) {
      return false
    }
    if (year !== null) {
      const yearOf = h.endDate ? Number(h.endDate.slice(0, 4)) : null
      if (yearOf !== year) return false
    }
    return true
  })
}

/** The distinct years in which hackathons ended, newest first. */
export function availableYears(hackathons: Hackathon[]): number[] {
  const years = new Set<number>()
  for (const hackathon of hackathons) {
    const source = hackathon.endDate ?? hackathon.startDate
    if (source) years.add(Number(source.slice(0, 4)))
  }
  return [...years].sort((a, b) => b - a)
}

/** Group hackathons by lifecycle status. */
export function groupByStatus(
  hackathons: Hackathon[],
  statusOf: (h: Hackathon) => HackathonStatus,
): Record<HackathonStatus, Hackathon[]> {
  const groups: Record<HackathonStatus, Hackathon[]> = {
    future: [],
    ongoing: [],
    completed: [],
  }
  for (const hackathon of hackathons) {
    groups[statusOf(hackathon)].push(hackathon)
  }
  return groups
}
