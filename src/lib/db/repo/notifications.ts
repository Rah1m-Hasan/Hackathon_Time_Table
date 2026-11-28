import { getDb } from '../client'
import { mapNotification } from '../mappers'
import type { AppNotification } from '@/lib/domain/types'

export function listNotifications(): AppNotification[] {
  const rows = getDb().prepare('SELECT * FROM notifications ORDER BY due_at ASC').all()
  return rows.map((row) => mapNotification(row as Record<string, unknown>))
}

/**
 * Sync the persisted set with the derived set.
 *
 * Notifications whose id already exists keep their read/dismissed state;
 * ones that no longer apply are removed.
 */
export function syncNotifications(notifications: AppNotification[]): AppNotification[] {
  const db = getDb()
  const upsert = db.prepare(
    `INSERT INTO notifications (id, hackathon_id, type, title, body, severity, due_at, is_read, dismissed, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
       title = excluded.title,
       body = excluded.body,
       severity = excluded.severity,
       due_at = excluded.due_at`,
  )

  const run = db.transaction(() => {
    const ids = notifications.map((n) => n.id)
    if (ids.length === 0) {
      db.prepare('DELETE FROM notifications').run()
    } else {
      const placeholders = ids.map(() => '?').join(', ')
      db.prepare(`DELETE FROM notifications WHERE id NOT IN (${placeholders})`).run(...ids)
    }

    for (const notification of notifications) {
      upsert.run(
        notification.id,
        notification.hackathonId,
        notification.type,
        notification.title,
        notification.body,
        notification.severity,
        notification.dueAt,
        notification.isRead ? 1 : 0,
        notification.dismissed ? 1 : 0,
        notification.createdAt,
      )
    }
  })

  run()
  return listNotifications()
}

export function markNotificationRead(id: string, isRead: boolean): AppNotification | null {
  const db = getDb()
  db.prepare('UPDATE notifications SET is_read = ? WHERE id = ?').run(isRead ? 1 : 0, id)
  const row = db.prepare('SELECT * FROM notifications WHERE id = ?').get(id)
  return row ? mapNotification(row as Record<string, unknown>) : null
}

export function dismissNotification(id: string): AppNotification | null {
  const db = getDb()
  db.prepare('UPDATE notifications SET dismissed = 1 WHERE id = ?').run(id)
  const row = db.prepare('SELECT * FROM notifications WHERE id = ?').get(id)
  return row ? mapNotification(row as Record<string, unknown>) : null
}

export function markAllNotificationsRead(): void {
  getDb().prepare('UPDATE notifications SET is_read = 1').run()
}

export function clearDismissedNotifications(): void {
  getDb().prepare('DELETE FROM notifications WHERE dismissed = 1').run()
}

/** Delete notifications belonging to a hackathon — used when it is removed. */
export function deleteNotificationsForHackathon(hackathonId: string): void {
  getDb().prepare('DELETE FROM notifications WHERE hackathon_id = ?').run(hackathonId)
}

export function countUnread(): number {
  const row = getDb()
    .prepare('SELECT COUNT(*) AS n FROM notifications WHERE is_read = 0 AND dismissed = 0')
    .get() as { n: number }
  return row.n
}
