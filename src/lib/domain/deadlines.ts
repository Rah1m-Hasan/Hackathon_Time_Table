import { isDateOnly, parseLocalDateTime, startOfDateOnly } from './dates'
import type { Hackathon, Milestone, Priority, Task } from './types'

export type DeadlineKind =
  | 'registration_start'
  | 'registration'
  | 'team_formation'
  | 'idea_submission'
  | 'preliminary'
  | 'final'
  | 'start'
  | 'end'
  | 'submission'
  | 'presentation'
  | 'result'
  | 'custom'

export interface Deadline {
  id: string
  hackathonId: string
  hackathonTitle: string
  title: string
  kind: DeadlineKind
  /** ISO-8601 instant. */
  at: string
  /** `YYYY-MM-DD` — the calendar date this deadline falls on. */
  date: string
  hasTime: boolean
  priority: Priority
  source: 'fixed' | 'milestone'
  completed: boolean
  overdue: boolean
  link: string | null
}

/** The fixed, named deadlines stored as columns on `hackathons`. */
export const FIXED_DEADLINE_FIELDS = [
  { field: 'registrationStart', kind: 'registration_start', title: 'Registration opens' },
  { field: 'registrationDeadline', kind: 'registration', title: 'Registration deadline' },
  { field: 'teamFormationDeadline', kind: 'team_formation', title: 'Team formation deadline' },
  { field: 'ideaSubmissionDeadline', kind: 'idea_submission', title: 'Idea submission deadline' },
  { field: 'preliminaryRound', kind: 'preliminary', title: 'Preliminary round' },
  { field: 'finalRound', kind: 'final', title: 'Final round' },
  { field: 'startDate', kind: 'start', title: 'Hackathon starts' },
  { field: 'endDate', kind: 'end', title: 'Hackathon ends' },
  { field: 'projectSubmissionDeadline', kind: 'submission', title: 'Project submission deadline' },
  { field: 'presentationDate', kind: 'presentation', title: 'Presentation date' },
  { field: 'resultAnnouncementDate', kind: 'result', title: 'Result announcement' },
] as const satisfies ReadonlyArray<{
  field: keyof Hackathon
  kind: DeadlineKind
  title: string
}>

export type FixedDeadlineField = (typeof FIXED_DEADLINE_FIELDS)[number]['field']

/**
 * Project every deadline — the fixed named ones and the custom milestones —
 * into a single chronological list. The Timeline tab, the Calendar and the
 * Deadlines Center all render from this, so "a deadline" is defined once.
 */
export function resolveDeadlines(
  hackathons: Hackathon[],
  milestones: Milestone[],
  now: Date = new Date(),
): Deadline[] {
  const deadlines: Deadline[] = []

  for (const hackathon of hackathons) {
    if (hackathon.isArchived) continue

    for (const spec of FIXED_DEADLINE_FIELDS) {
      const value = hackathon[spec.field]
      if (typeof value !== 'string' || !isDateOnly(value)) continue

      deadlines.push({
        id: `h:${hackathon.id}:${spec.field}`,
        hackathonId: hackathon.id,
        hackathonTitle: hackathon.title,
        title: spec.title,
        kind: spec.kind,
        at: parseLocalDateTime(value),
        date: value,
        hasTime: false,
        priority: hackathon.priority,
        source: 'fixed',
        completed: now.getTime() >= startOfDateOnly(value).getTime(),
        overdue: false,
        link: hackathon.websiteUrl,
      })
    }
  }

  const hackathonById = new Map(hackathons.map((h) => [h.id, h]))

  for (const milestone of milestones) {
    const hackathon = hackathonById.get(milestone.hackathonId)
    if (!hackathon || hackathon.isArchived) continue
    if (!isDateOnly(milestone.date)) continue

    const at = parseLocalDateTime(milestone.date, milestone.time)
    deadlines.push({
      id: `m:${milestone.id}`,
      hackathonId: milestone.hackathonId,
      hackathonTitle: hackathon.title,
      title: milestone.title,
      kind: 'custom',
      at,
      date: milestone.date,
      hasTime: Boolean(milestone.time),
      priority: milestone.priority,
      source: 'milestone',
      completed: new Date(at).getTime() < now.getTime(),
      overdue: false,
      link: milestone.link,
    })
  }

  deadlines.sort((a, b) => {
    const delta = new Date(a.at).getTime() - new Date(b.at).getTime()
    if (delta !== 0) return delta
    return a.title.localeCompare(b.title)
  })

  return deadlines
}

/**
 * Mark a deadline as overdue when its date has passed and no open task is
 * working toward it. A deadline with a matching completed task is settled.
 */
export function markOverdue(deadlines: Deadline[], tasks: Task[]): Deadline[] {
  const openTasksByHackathon = new Map<string, Task[]>()
  for (const task of tasks) {
    if (!task.hackathonId) continue
    const list = openTasksByHackathon.get(task.hackathonId) ?? []
    list.push(task)
    openTasksByHackathon.set(task.hackathonId, list)
  }

  return deadlines.map((deadline) => {
    if (!deadline.completed) return deadline
    const tasks = openTasksByHackathon.get(deadline.hackathonId) ?? []
    const hasOpenWork = tasks.some((t) => t.status !== 'completed')
    return { ...deadline, overdue: !hasOpenWork }
  })
}

/** The soonest deadline at or after `now`, or null. */
export function nextDeadline(deadlines: Deadline[], now: Date = new Date()): Deadline | null {
  const nowMs = now.getTime()
  for (const deadline of deadlines) {
    if (new Date(deadline.at).getTime() >= nowMs) return deadline
  }
  return null
}
