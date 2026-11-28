import { getDb } from '../client'
import { mapHackathon } from '../mappers'
import { newId, nowIso } from '../ids'
import type { Hackathon } from '@/lib/domain/types'

/**
 * The column list, in the order used by the INSERT statement. Each entry maps
 * the domain field name to its snake_case column.
 */
const COLUMN_MAP: Record<string, string> = {
  title: 'title',
  organizer: 'organizer',
  shortDescription: 'short_description',
  description: 'description',
  category: 'category',
  logoUrl: 'logo_url',
  bannerUrl: 'banner_url',
  startDate: 'start_date',
  endDate: 'end_date',
  registrationStart: 'registration_start',
  registrationDeadline: 'registration_deadline',
  teamFormationDeadline: 'team_formation_deadline',
  ideaSubmissionDeadline: 'idea_submission_deadline',
  preliminaryRound: 'preliminary_round',
  finalRound: 'final_round',
  projectSubmissionDeadline: 'project_submission_deadline',
  presentationDate: 'presentation_date',
  resultAnnouncementDate: 'result_announcement_date',
  location: 'location',
  mode: 'mode',
  country: 'country',
  websiteUrl: 'website_url',
  registrationUrl: 'registration_url',
  rulebookUrl: 'rulebook_url',
  communityUrl: 'community_url',
  submissionUrl: 'submission_url',
  prizePool: 'prize_pool',
  participationFee: 'participation_fee',
  minTeamSize: 'min_team_size',
  maxTeamSize: 'max_team_size',
  teamName: 'team_name',
  teamContact: 'team_contact',
  teamCommunicationUrl: 'team_communication_url',
  priority: 'priority',
  currentStage: 'current_stage',
  statusOverride: 'status_override',
  notes: 'notes',
  preparationStatus: 'preparation_status',
  preparationHours: 'preparation_hours',
  tags: 'tags',
  result: 'result',
  position: 'position',
  projectName: 'project_name',
  projectGithubUrl: 'project_github_url',
  demoUrl: 'demo_url',
  certificateUrl: 'certificate_url',
  isArchived: 'is_archived',
  archivedAt: 'archived_at',
  isDraft: 'is_draft',
  isDemo: 'is_demo',
}

const COLUMNS = Object.values(COLUMN_MAP)

/** Convert a domain-shaped input into database column values. */
export function toColumnValues(input: Partial<Hackathon>): Record<string, unknown> {
  const values: Record<string, unknown> = {}
  for (const [field, column] of Object.entries(COLUMN_MAP)) {
    const value = (input as Record<string, unknown>)[field]
    if (value === undefined) continue
    if (field === 'tags') {
      values[column] = JSON.stringify(Array.isArray(value) ? value : [])
    } else if (field === 'isArchived' || field === 'isDraft' || field === 'isDemo') {
      values[column] = value ? 1 : 0
    } else {
      values[column] = value
    }
  }
  return values
}

export function listHackathons(options: { includeArchived?: boolean } = {}): Hackathon[] {
  const db = getDb()
  const where = options.includeArchived ? '' : 'WHERE is_archived = 0'
  const rows = db.prepare(`SELECT * FROM hackathons ${where} ORDER BY created_at DESC`).all()
  return rows.map((row) => mapHackathon(row as Record<string, unknown>))
}

export function getHackathon(id: string): Hackathon | null {
  const db = getDb()
  const row = db.prepare('SELECT * FROM hackathons WHERE id = ?').get(id)
  return row ? mapHackathon(row as Record<string, unknown>) : null
}

export function createHackathon(input: Partial<Hackathon>): Hackathon {
  const db = getDb()
  const id = input.id ?? newId()
  const timestamp = nowIso()
  // Imports preserve the original timestamps so "recently added" stays honest.
  const createdAt = input.createdAt ?? timestamp
  const updatedAt = input.updatedAt ?? createdAt
  const values = toColumnValues(input)

  const columns = ['id', ...COLUMNS, 'created_at', 'updated_at']
  const placeholders = columns.map(() => '?').join(', ')

  const rowValues: unknown[] = [id]
  for (const column of COLUMNS) {
    rowValues.push(column in values ? values[column] : defaultFor(column))
  }
  rowValues.push(createdAt, updatedAt)

  db.prepare(
    `INSERT INTO hackathons (${columns.join(', ')}) VALUES (${placeholders})`,
  ).run(...rowValues)

  return getHackathon(id)!
}

export function updateHackathon(id: string, input: Partial<Hackathon>): Hackathon | null {
  const db = getDb()
  const values = toColumnValues(input)
  const entries = Object.entries(values)
  if (entries.length > 0) {
    const sets = entries.map(([column]) => `${column} = ?`).join(', ')
    db.prepare(`UPDATE hackathons SET ${sets}, updated_at = ? WHERE id = ?`).run(
      ...entries.map(([, value]) => value),
      nowIso(),
      id,
    )
  } else {
    db.prepare('UPDATE hackathons SET updated_at = ? WHERE id = ?').run(nowIso(), id)
  }
  return getHackathon(id)
}

export function deleteHackathon(id: string): boolean {
  const db = getDb()
  const result = db.prepare('DELETE FROM hackathons WHERE id = ?').run(id)
  return result.changes > 0
}

export function setArchived(id: string, archived: boolean): Hackathon | null {
  const db = getDb()
  db.prepare('UPDATE hackathons SET is_archived = ?, archived_at = ?, updated_at = ? WHERE id = ?').run(
    archived ? 1 : 0,
    archived ? nowIso() : null,
    nowIso(),
    id,
  )
  return getHackathon(id)
}

/** Copy a hackathon and its children under a new id. */
export function duplicateHackathon(id: string): Hackathon | null {
  const db = getDb()
  const source = getHackathon(id)
  if (!source) return null

  const copy = createHackathon({
    ...source,
    id: undefined,
    title: `${source.title} (Copy)`,
    isArchived: false,
    archivedAt: null,
    isDraft: false,
    isDemo: false,
    createdAt: undefined,
    updatedAt: undefined,
  } as Partial<Hackathon>)

  // Copy the children, re-pointed at the new hackathon.
  for (const row of db
    .prepare('SELECT * FROM milestones WHERE hackathon_id = ?')
    .all(id) as Record<string, unknown>[]) {
    db.prepare(
      `INSERT INTO milestones (id, hackathon_id, title, date, time, description, link, priority, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ).run(
      newId(),
      copy.id,
      row.title,
      row.date,
      row.time,
      row.description,
      row.link,
      row.priority,
      nowIso(),
      nowIso(),
    )
  }

  for (const row of db
    .prepare('SELECT * FROM tasks WHERE hackathon_id = ?')
    .all(id) as Record<string, unknown>[]) {
    db.prepare(
      `INSERT INTO tasks (id, hackathon_id, title, description, assigned_to, due_date, priority, status, completed_at, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ).run(
      newId(),
      copy.id,
      row.title,
      row.description,
      row.assigned_to,
      row.due_date,
      row.priority,
      row.status,
      row.completed_at,
      nowIso(),
      nowIso(),
    )
  }

  for (const row of db
    .prepare('SELECT * FROM resources WHERE hackathon_id = ?')
    .all(id) as Record<string, unknown>[]) {
    db.prepare(
      `INSERT INTO resources (id, hackathon_id, label, url, type, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
    ).run(newId(), copy.id, row.label, row.url, row.type, nowIso())
  }

  for (const row of db
    .prepare('SELECT * FROM team_members WHERE hackathon_id = ?')
    .all(id) as Record<string, unknown>[]) {
    db.prepare(
      `INSERT INTO team_members (id, hackathon_id, name, role, email, responsibility, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    ).run(newId(), copy.id, row.name, row.role, row.email, row.responsibility, nowIso())
  }

  return copy
}

/** Column defaults, applied when a field is absent from an insert. */
function defaultFor(column: string): unknown {
  switch (column) {
    case 'priority':
      return 'medium'
    case 'current_stage':
      return 'registration'
    case 'tags':
      return '[]'
    case 'is_archived':
    case 'is_draft':
    case 'is_demo':
      return 0
    default:
      return null
  }
}
