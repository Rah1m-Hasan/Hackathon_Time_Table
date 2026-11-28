import { getDb } from '../client'
import { mapTeamMember } from '../mappers'
import { newId, nowIso } from '../ids'
import type { TeamMember } from '@/lib/domain/types'

export function listTeamMembers(hackathonId?: string): TeamMember[] {
  const db = getDb()
  const rows = hackathonId
    ? db.prepare('SELECT * FROM team_members WHERE hackathon_id = ? ORDER BY created_at ASC').all(hackathonId)
    : db.prepare('SELECT * FROM team_members ORDER BY created_at ASC').all()
  return rows.map((row) => mapTeamMember(row as Record<string, unknown>))
}

export function getTeamMember(id: string): TeamMember | null {
  const row = getDb().prepare('SELECT * FROM team_members WHERE id = ?').get(id)
  return row ? mapTeamMember(row as Record<string, unknown>) : null
}

export function createTeamMember(input: Partial<TeamMember>): TeamMember {
  const db = getDb()
  const id = input.id ?? newId()
  db.prepare(
    'INSERT INTO team_members (id, hackathon_id, name, role, email, responsibility, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
  ).run(
    id,
    input.hackathonId,
    input.name,
    input.role ?? null,
    input.email ?? null,
    input.responsibility ?? null,
    nowIso(),
  )
  return getTeamMember(id)!
}

export function updateTeamMember(id: string, input: Partial<TeamMember>): TeamMember | null {
  const db = getDb()
  const existing = db.prepare('SELECT * FROM team_members WHERE id = ?').get(id)
  if (!existing) return null
  const row = existing as Record<string, unknown>

  db.prepare(
    'UPDATE team_members SET name = ?, role = ?, email = ?, responsibility = ? WHERE id = ?',
  ).run(
    input.name ?? row.name,
    input.role !== undefined ? input.role : row.role,
    input.email !== undefined ? input.email : row.email,
    input.responsibility !== undefined ? input.responsibility : row.responsibility,
    id,
  )
  return getTeamMember(id)
}

export function deleteTeamMember(id: string): boolean {
  return getDb().prepare('DELETE FROM team_members WHERE id = ?').run(id).changes > 0
}
