import { getDb } from '../client'
import { mapMilestone } from '../mappers'
import { newId, nowIso } from '../ids'
import type { Milestone } from '@/lib/domain/types'

export function listMilestones(hackathonId?: string): Milestone[] {
  const db = getDb()
  const rows = hackathonId
    ? db.prepare('SELECT * FROM milestones WHERE hackathon_id = ? ORDER BY date ASC').all(hackathonId)
    : db.prepare('SELECT * FROM milestones ORDER BY date ASC').all()
  return rows.map((row) => mapMilestone(row as Record<string, unknown>))
}

export function getMilestone(id: string): Milestone | null {
  const row = getDb().prepare('SELECT * FROM milestones WHERE id = ?').get(id)
  return row ? mapMilestone(row as Record<string, unknown>) : null
}

export function createMilestone(input: Partial<Milestone>): Milestone {
  const db = getDb()
  const id = input.id ?? newId()
  const timestamp = nowIso()
  db.prepare(
    `INSERT INTO milestones (id, hackathon_id, title, date, time, description, link, priority, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    id,
    input.hackathonId,
    input.title,
    input.date,
    input.time ?? null,
    input.description ?? null,
    input.link ?? null,
    input.priority ?? 'medium',
    timestamp,
    timestamp,
  )
  return getMilestone(id)!
}

export function updateMilestone(id: string, input: Partial<Milestone>): Milestone | null {
  const db = getDb()
  const existing = db.prepare('SELECT * FROM milestones WHERE id = ?').get(id)
  if (!existing) return null
  const row = existing as Record<string, unknown>

  db.prepare(
    `UPDATE milestones SET title = ?, date = ?, time = ?, description = ?, link = ?, priority = ?, updated_at = ?
     WHERE id = ?`,
  ).run(
    input.title ?? row.title,
    input.date ?? row.date,
    input.time !== undefined ? input.time : row.time,
    input.description !== undefined ? input.description : row.description,
    input.link !== undefined ? input.link : row.link,
    input.priority ?? row.priority,
    nowIso(),
    id,
  )
  return getMilestone(id)
}

export function deleteMilestone(id: string): boolean {
  return getDb().prepare('DELETE FROM milestones WHERE id = ?').run(id).changes > 0
}
