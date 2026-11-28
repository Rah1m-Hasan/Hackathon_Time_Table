import { NextResponse } from 'next/server'
import { getDb } from '@/lib/db/client'
import { removeSeedData, seedIfNeeded } from '@/lib/db/seed'
import { clearSeeded } from '@/lib/db/repo/settings'
import { listHackathons, createHackathon } from '@/lib/db/repo/hackathons'
import { createMilestone } from '@/lib/db/repo/milestones'
import { createResource } from '@/lib/db/repo/resources'
import { createTeamMember } from '@/lib/db/repo/teamMembers'
import { createTask } from '@/lib/db/repo/tasks'
import { hackathonInputSchema } from '@/lib/validation/schemas'
import { badRequest, readJson, serverError, validationError } from '@/lib/api/response'
import { isDuplicate } from '@/lib/domain/io'
import { nowIso } from '@/lib/db/ids'
import type { Priority, TaskStatus } from '@/lib/domain/types'

export const dynamic = 'force-dynamic'

interface ImportOutcome {
  imported: number
  skipped: number
  errors: string[]
}

/**
 * Import an export envelope.
 *
 * The payload is re-validated with the same schema the form uses, so a
 * hand-edited file can never corrupt the database. Each record is imported
 * independently — one bad record does not fail the whole file.
 */
export async function POST(request: Request) {
  try {
    const body = (await readJson(request)) as {
      payload?: unknown
      mode?: 'merge' | 'replace'
      action?: string
    }

    if (body.action === 'resetDemo') {
      removeSeedData()
      clearSeeded()
      seedIfNeeded()
      return NextResponse.json({ imported: 0, skipped: 0, errors: [] } satisfies ImportOutcome)
    }

    if (!body.payload || typeof body.payload !== 'object') {
      return badRequest('No import payload was supplied')
    }

    const envelope = body.payload as { hackathons?: unknown[] }

    if (!Array.isArray(envelope.hackathons)) {
      return validationError([
        { path: ['hackathons'], message: 'The file does not contain a hackathons list' },
      ])
    }

    const mode = body.mode === 'replace' ? 'replace' : 'merge'
    const outcome: ImportOutcome = { imported: 0, skipped: 0, errors: [] }

    if (mode === 'replace') {
      // The imported file becomes the entire dataset. Children cascade away
      // with their parent.
      getDb().prepare('DELETE FROM hackathons').run()
      clearSeeded()
    }

    const existing = listHackathons({ includeArchived: true })

    for (const [index, raw] of envelope.hackathons.entries()) {
      const parsed = hackathonInputSchema.safeParse(raw)
      if (!parsed.success) {
        const first = parsed.error.issues[0]
        const field = first?.path.join('.') ?? 'record'
        outcome.errors.push(
          `Entry ${index + 1} was skipped — ${field}: ${first?.message ?? 'invalid data'}`,
        )
        outcome.skipped += 1
        continue
      }

      const { milestones, teamMembers, resources, ...hackathon } = parsed.data

      if (mode === 'merge') {
        const duplicate = isDuplicate(
          { title: hackathon.title, startDate: hackathon.startDate ?? null },
          existing,
        )
        if (duplicate) {
          outcome.skipped += 1
          continue
        }
      }

      const source = raw as Record<string, unknown>
      const created = createHackathon({
        ...hackathon,
        // Keep the original id unless it is already taken.
        id: existing.some((h) => h.id === hackathon.id) ? undefined : hackathon.id,
        isDemo: hackathon.isDemo ?? false,
        createdAt: typeof source.createdAt === 'string' ? source.createdAt : undefined,
        updatedAt: typeof source.updatedAt === 'string' ? source.updatedAt : nowIso(),
      })

      for (const milestone of milestones) {
        createMilestone({ ...milestone, hackathonId: created.id })
      }
      for (const member of teamMembers) {
        createTeamMember({ ...member, hackathonId: created.id })
      }
      for (const resource of resources) {
        createResource({ ...resource, hackathonId: created.id })
      }

      const rawTasks = source.tasks
      if (Array.isArray(rawTasks)) {
        for (const rawTask of rawTasks) {
          const task = rawTask as Record<string, unknown>
          createTask({
            hackathonId: created.id,
            title: String(task.title ?? 'Untitled task'),
            description: (task.description as string | null) ?? null,
            assignedTo: (task.assignedTo as string | null) ?? null,
            dueDate: (task.dueDate as string | null) ?? null,
            priority: (task.priority as Priority) ?? 'medium',
            status: (task.status as TaskStatus) ?? 'todo',
          })
        }
      }

      existing.push(created)
      outcome.imported += 1
    }

    return NextResponse.json(outcome)
  } catch (cause) {
    return serverError(cause)
  }
}
