import { parseLocalDateTime } from './dates'
import { resolveStatus } from './status'
import type {
  AppNotification,
  Hackathon,
  NotificationPrefs,
  NotificationSeverity,
  NotificationType,
  Task,
} from './types'

export const NOTIFICATION_TYPES: NotificationType[] = [
  'registration',
  'starting',
  'submission',
  'presentation',
  'overdue_task',
]

export const NOTIFICATION_LABELS: Record<NotificationType, string> = {
  registration: 'Registration deadline approaching',
  starting: 'Hackathon starting soon',
  submission: 'Submission deadline approaching',
  presentation: 'Presentation coming up',
  overdue_task: 'Overdue tasks',
}

export const DEFAULT_NOTIFICATION_PREFS: NotificationPrefs = {
  registration: { enabled: true, leadHours: 168 },
  starting: { enabled: true, leadHours: 48 },
  submission: { enabled: true, leadHours: 72 },
  presentation: { enabled: true, leadHours: 24 },
  overdue_task: { enabled: true, leadHours: 0 },
}

export function defaultSettings() {
  return {
    theme: 'system' as const,
    notifications: { ...DEFAULT_NOTIFICATION_PREFS },
    demoBannerDismissed: false,
  }
}

interface NotificationSeed {
  type: NotificationType
  hackathonId: string | null
  title: string
  body: string
  severity: NotificationSeverity
  dueAt: string
}

const HOUR_MS = 3_600_000

/**
 * Derive the notifications that should exist right now.
 *
 * The id is derived from the type, hackathon and due time, so running this
 * repeatedly produces the same rows — persisting them never duplicates.
 */
export function deriveNotifications(
  hackathons: Hackathon[],
  tasks: Task[],
  prefs: NotificationPrefs,
  now: Date = new Date(),
): NotificationSeed[] {
  const nowMs = now.getTime()
  const seeds: NotificationSeed[] = []
  const active = hackathons.filter((h) => !h.isArchived && !h.isDraft)

  for (const hackathon of active) {
    const status = resolveStatus(hackathon, now)
    if (status === 'completed') continue

    const candidates: {
      type: NotificationType
      date: string | null
      title: string
      body: string
      severity: NotificationSeverity
    }[] = [
      {
        type: 'registration',
        date: hackathon.registrationDeadline,
        title: `Registration closes soon — ${hackathon.title}`,
        body: `Registration for ${hackathon.title} closes on ${hackathon.registrationDeadline}.`,
        severity: 'warning',
      },
      {
        type: 'starting',
        date: hackathon.startDate,
        title: `${hackathon.title} starts soon`,
        body: `${hackathon.title} begins on ${hackathon.startDate}.`,
        severity: 'info',
      },
      {
        type: 'submission',
        date: hackathon.projectSubmissionDeadline,
        title: `Submission deadline approaching — ${hackathon.title}`,
        body: `Projects for ${hackathon.title} are due on ${hackathon.projectSubmissionDeadline}.`,
        severity: 'warning',
      },
      {
        type: 'presentation',
        date: hackathon.presentationDate,
        title: `Presentation day — ${hackathon.title}`,
        body: `You present ${hackathon.title} on ${hackathon.presentationDate}.`,
        severity: 'info',
      },
    ]

    for (const candidate of candidates) {
      const pref = prefs[candidate.type]
      if (!pref?.enabled || !candidate.date) continue

      const dueAt = parseLocalDateTime(candidate.date)
      const dueMs = new Date(dueAt).getTime()
      const leadMs = pref.leadHours * HOUR_MS
      const timeUntil = dueMs - nowMs

      // Only notify inside the lead window, and never for something already past.
      if (timeUntil < 0 || timeUntil > leadMs) continue

      seeds.push({
        type: candidate.type,
        hackathonId: hackathon.id,
        title: candidate.title,
        body: candidate.body,
        severity: candidate.severity,
        dueAt,
      })
    }
  }

  if (prefs.overdue_task?.enabled) {
    for (const task of tasks) {
      if (task.status === 'completed') continue
      if (!task.dueDate) continue
      const dueMs = new Date(task.dueDate).getTime()
      if (Number.isNaN(dueMs) || dueMs >= nowMs) continue
      seeds.push({
        type: 'overdue_task',
        hackathonId: task.hackathonId,
        title: `Task overdue — ${task.title}`,
        body: `“${task.title}” passed its due date and is still ${task.status.replace('_', ' ')}.`,
        severity: 'urgent',
        dueAt: task.dueDate,
      })
    }
  }

  return seeds
}

/** The stable id for a derived notification. */
export function notificationId(seed: {
  type: NotificationType
  hackathonId: string | null
  dueAt: string
}): string {
  return `n:${seed.type}:${seed.hackathonId ?? 'global'}:${seed.dueAt}`
}

/**
 * Merge derived seeds into the persisted list: new seeds are added, existing
 * ones keep their read/dismissed state, and seeds that no longer apply are
 * removed.
 */
export function mergeNotifications(
  persisted: AppNotification[],
  seeds: NotificationSeed[],
  now: Date = new Date(),
): AppNotification[] {
  const byId = new Map(persisted.map((n) => [n.id, n]))
  const result: AppNotification[] = []

  for (const seed of seeds) {
    const id = notificationId(seed)
    const existing = byId.get(id)
    if (existing) {
      result.push({ ...existing, title: seed.title, body: seed.body, severity: seed.severity })
    } else {
      result.push({
        id,
        hackathonId: seed.hackathonId,
        type: seed.type,
        title: seed.title,
        body: seed.body,
        severity: seed.severity,
        dueAt: seed.dueAt,
        isRead: false,
        dismissed: false,
        createdAt: now.toISOString(),
      })
    }
  }

  return result.sort((a, b) => {
    const at = a.dueAt ? new Date(a.dueAt).getTime() : 0
    const bt = b.dueAt ? new Date(b.dueAt).getTime() : 0
    return at - bt
  })
}
