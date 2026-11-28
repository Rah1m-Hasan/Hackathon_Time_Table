import { endOfDateOnly, startOfDateOnly } from './dates'
import type { Hackathon, HackathonStatus, Task } from './types'

/**
 * Resolve a hackathon's lifecycle status.
 *
 * A manual override always wins. Otherwise the status is derived from the
 * start/end dates, where the **end date is inclusive** — an event ending on
 * the 5th is still ongoing through 5 December 23:59:59.999 local time.
 */
export function resolveStatus(
  hackathon: Pick<Hackathon, 'statusOverride' | 'startDate' | 'endDate'>,
  now: Date = new Date(),
): HackathonStatus {
  if (hackathon.statusOverride) return hackathon.statusOverride

  const { startDate, endDate } = hackathon

  if (startDate && endDate) {
    // Defensive: invalid ranges (start after end) are treated as upcoming so
    // the record still surfaces in the UI where the user can fix it.
    if (startDate > endDate) return 'future'
    if (now.getTime() < startOfDateOnly(startDate).getTime()) return 'future'
    if (now.getTime() <= endOfDateOnly(endDate).getTime()) return 'ongoing'
    return 'completed'
  }

  if (startDate) {
    return now.getTime() < startOfDateOnly(startDate).getTime() ? 'future' : 'completed'
  }

  if (endDate) {
    return now.getTime() <= endOfDateOnly(endDate).getTime() ? 'ongoing' : 'completed'
  }

  // No dates at all — treat as upcoming so it is visible and editable.
  return 'future'
}

/** Percentage of an ongoing hackathon's calendar that has elapsed, 0–100. */
export function eventProgress(
  hackathon: Pick<Hackathon, 'startDate' | 'endDate'>,
  now: Date = new Date(),
): number {
  const { startDate, endDate } = hackathon
  if (!startDate || !endDate) return 0
  const start = startOfDateOnly(startDate).getTime()
  const end = endOfDateOnly(endDate).getTime()
  if (end <= start) return 0
  const ratio = (now.getTime() - start) / (end - start)
  return Math.round(Math.min(1, Math.max(0, ratio)) * 100)
}

/** Percentage of a hackathon's tasks that are completed, 0–100. */
export function preparationProgress(tasks: Task[]): number {
  if (tasks.length === 0) return 0
  const done = tasks.filter((t) => t.status === 'completed').length
  return Math.round((done / tasks.length) * 100)
}

/** Count of tasks per status, for the per-hackathon preparation summary. */
export function taskCounts(tasks: Task[]) {
  return {
    total: tasks.length,
    todo: tasks.filter((t) => t.status === 'todo').length,
    inProgress: tasks.filter((t) => t.status === 'in_progress').length,
    completed: tasks.filter((t) => t.status === 'completed').length,
    blocked: tasks.filter((t) => t.status === 'blocked').length,
  }
}
