import { getDb } from '../client'
import { mapTask } from '../mappers'
import { newId, nowIso } from '../ids'
import type { Task } from '@/lib/domain/types'

export function listTasks(hackathonId?: string): Task[] {
  const db = getDb()
  const rows = hackathonId
    ? db.prepare('SELECT * FROM tasks WHERE hackathon_id = ?').all(hackathonId)
    : db.prepare('SELECT * FROM tasks').all()
  return rows.map((row) => mapTask(row as Record<string, unknown>))
}

export function getTask(id: string): Task | null {
  const row = getDb().prepare('SELECT * FROM tasks WHERE id = ?').get(id)
  return row ? mapTask(row as Record<string, unknown>) : null
}

export function createTask(input: Partial<Task>): Task {
  const db = getDb()
  const id = input.id ?? newId()
  const timestamp = nowIso()
  db.prepare(
    `INSERT INTO tasks (id, hackathon_id, title, description, assigned_to, due_date, priority, status, completed_at, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    id,
    input.hackathonId ?? null,
    input.title,
    input.description ?? null,
    input.assignedTo ?? null,
    input.dueDate ?? null,
    input.priority ?? 'medium',
    input.status ?? 'todo',
    input.status === 'completed' ? (input.completedAt ?? timestamp) : null,
    timestamp,
    timestamp,
  )
  return getTask(id)!
}

export function updateTask(id: string, input: Partial<Task>): Task | null {
  const db = getDb()
  const existing = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id)
  if (!existing) return null
  const row = existing as Record<string, unknown>

  const status = input.status ?? (row.status as Task['status'])
  // Completing a task stamps `completed_at`; moving it away clears the stamp.
  const completedAt =
    input.completedAt !== undefined
      ? input.completedAt
      : status === 'completed'
        ? (row.completed_at as string | null) ?? nowIso()
        : null

  db.prepare(
    `UPDATE tasks SET hackathon_id = ?, title = ?, description = ?, assigned_to = ?, due_date = ?,
       priority = ?, status = ?, completed_at = ?, updated_at = ?
     WHERE id = ?`,
  ).run(
    input.hackathonId !== undefined ? input.hackathonId : row.hackathon_id,
    input.title ?? row.title,
    input.description !== undefined ? input.description : row.description,
    input.assignedTo !== undefined ? input.assignedTo : row.assigned_to,
    input.dueDate !== undefined ? input.dueDate : row.due_date,
    input.priority ?? row.priority,
    status,
    completedAt,
    nowIso(),
    id,
  )
  return getTask(id)
}

export function deleteTask(id: string): boolean {
  return getDb().prepare('DELETE FROM tasks WHERE id = ?').run(id).changes > 0
}
