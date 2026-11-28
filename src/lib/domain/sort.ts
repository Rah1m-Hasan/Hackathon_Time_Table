import { diffDays } from './dates'
import { FIXED_DEADLINE_FIELDS } from './deadlines'
import type { Hackathon, Priority } from './types'

export type SortMode =
  | 'nearest_start'
  | 'latest_start'
  | 'nearest_deadline'
  | 'recently_added'
  | 'priority'
  | 'alphabetical'

export const SORT_MODES: { value: SortMode; label: string }[] = [
  { value: 'nearest_start', label: 'Nearest starting date' },
  { value: 'latest_start', label: 'Latest starting date' },
  { value: 'nearest_deadline', label: 'Nearest deadline' },
  { value: 'recently_added', label: 'Recently added' },
  { value: 'priority', label: 'Highest priority' },
  { value: 'alphabetical', label: 'Alphabetical' },
]

const PRIORITY_WEIGHT: Record<Priority, number> = { high: 0, medium: 1, low: 2 }

function startTime(hackathon: Hackathon): number | null {
  if (!hackathon.startDate) return null
  const [y, m, d] = hackathon.startDate.split('-').map(Number)
  return new Date(y, m - 1, d).getTime()
}

/**
 * The soonest upcoming deadline for a hackathon, across every fixed deadline
 * field. Returns `null` when nothing is scheduled.
 */
export function nearestDeadlineTime(hackathon: Hackathon, now: Date = new Date()): number | null {
  const nowMs = now.getTime()
  let best: number | null = null
  for (const spec of FIXED_DEADLINE_FIELDS) {
    const value = hackathon[spec.field]
    if (typeof value !== 'string') continue
    const [y, m, d] = value.split('-').map(Number)
    const t = new Date(y, m - 1, d).getTime()
    if (t < nowMs) continue
    if (best === null || t < best) best = t
  }
  return best
}

/** Sort a list of hackathons. Returns a new array; does not mutate the input. */
export function sortHackathons(
  hackathons: Hackathon[],
  mode: SortMode,
  now: Date = new Date(),
): Hackathon[] {
  const sorted = [...hackathons]

  switch (mode) {
    case 'nearest_start':
      sorted.sort((a, b) => {
        const at = startTime(a)
        const bt = startTime(b)
        if (at === null && bt === null) return a.title.localeCompare(b.title)
        if (at === null) return 1
        if (bt === null) return -1
        return at - bt
      })
      break

    case 'latest_start':
      sorted.sort((a, b) => {
        const at = startTime(a)
        const bt = startTime(b)
        if (at === null && bt === null) return a.title.localeCompare(b.title)
        if (at === null) return 1
        if (bt === null) return -1
        return bt - at
      })
      break

    case 'nearest_deadline':
      sorted.sort((a, b) => {
        const at = nearestDeadlineTime(a, now)
        const bt = nearestDeadlineTime(b, now)
        if (at === null && bt === null) return a.title.localeCompare(b.title)
        if (at === null) return 1
        if (bt === null) return -1
        return at - bt
      })
      break

    case 'recently_added':
      sorted.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime() ||
          a.title.localeCompare(b.title),
      )
      break

    case 'priority':
      sorted.sort(
        (a, b) =>
          PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority] ||
          (startTime(a) ?? Infinity) - (startTime(b) ?? Infinity) ||
          a.title.localeCompare(b.title),
      )
      break

    case 'alphabetical':
      sorted.sort((a, b) => a.title.localeCompare(b.title))
      break
  }

  return sorted
}

/** Sort tasks by due date, then priority, then creation time. */
export function sortTasks(tasks: import('./types').Task[]): import('./types').Task[] {
  return [...tasks].sort((a, b) => {
    const at = a.dueDate ? new Date(a.dueDate).getTime() : Infinity
    const bt = b.dueDate ? new Date(b.dueDate).getTime() : Infinity
    if (at !== bt) return at - bt
    const weight = PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority]
    if (weight !== 0) return weight
    return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
  })
}

/** Days until a task's due date; negative when overdue. */
export function taskDaysLeft(dueDate: string | null, now: Date = new Date()): number | null {
  if (!dueDate) return null
  const d = new Date(dueDate)
  if (Number.isNaN(d.getTime())) return null
  return diffDays(d, now)
}
