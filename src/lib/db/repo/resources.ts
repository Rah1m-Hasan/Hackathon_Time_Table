import { getDb } from '../client'
import { mapResource } from '../mappers'
import { newId, nowIso } from '../ids'
import type { Resource } from '@/lib/domain/types'

export function listResources(hackathonId?: string): Resource[] {
  const db = getDb()
  const rows = hackathonId
    ? db.prepare('SELECT * FROM resources WHERE hackathon_id = ? ORDER BY created_at ASC').all(hackathonId)
    : db.prepare('SELECT * FROM resources ORDER BY created_at ASC').all()
  return rows.map((row) => mapResource(row as Record<string, unknown>))
}

export function getResource(id: string): Resource | null {
  const row = getDb().prepare('SELECT * FROM resources WHERE id = ?').get(id)
  return row ? mapResource(row as Record<string, unknown>) : null
}

export function createResource(input: Partial<Resource>): Resource {
  const db = getDb()
  const id = input.id ?? newId()
  db.prepare(
    'INSERT INTO resources (id, hackathon_id, label, url, type, created_at) VALUES (?, ?, ?, ?, ?, ?)',
  ).run(id, input.hackathonId, input.label, input.url, input.type ?? 'other', nowIso())
  return getResource(id)!
}

export function updateResource(id: string, input: Partial<Resource>): Resource | null {
  const db = getDb()
  const existing = db.prepare('SELECT * FROM resources WHERE id = ?').get(id)
  if (!existing) return null
  const row = existing as Record<string, unknown>

  db.prepare('UPDATE resources SET label = ?, url = ?, type = ? WHERE id = ?').run(
    input.label ?? row.label,
    input.url ?? row.url,
    input.type ?? row.type,
    id,
  )
  return getResource(id)
}

export function deleteResource(id: string): boolean {
  return getDb().prepare('DELETE FROM resources WHERE id = ?').run(id).changes > 0
}
