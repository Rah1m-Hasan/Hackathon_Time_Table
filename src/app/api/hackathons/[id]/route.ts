import { NextResponse } from 'next/server'
import {
  deleteHackathon,
  getHackathon,
  updateHackathon,
} from '@/lib/db/repo/hackathons'
import { listMilestones, createMilestone, deleteMilestone } from '@/lib/db/repo/milestones'
import { listTasks } from '@/lib/db/repo/tasks'
import { listResources, createResource, deleteResource } from '@/lib/db/repo/resources'
import { listTeamMembers, createTeamMember, deleteTeamMember } from '@/lib/db/repo/teamMembers'
import { hackathonPatchSchema } from '@/lib/validation/schemas'
import { notFound, readJson, serverError, validationError } from '@/lib/api/response'
import type { HackathonBundle } from '@/lib/domain/types'

export const dynamic = 'force-dynamic'

type Context = { params: Promise<{ id: string }> }

export async function GET(_request: Request, { params }: Context) {
  try {
    const { id } = await params
    const hackathon = getHackathon(id)
    if (!hackathon) return notFound('Hackathon')

    const bundle: HackathonBundle = {
      ...hackathon,
      milestones: listMilestones(id),
      tasks: listTasks(id),
      resources: listResources(id),
      teamMembers: listTeamMembers(id),
    }
    return NextResponse.json(bundle)
  } catch (cause) {
    return serverError(cause)
  }
}

export async function PATCH(request: Request, { params }: Context) {
  try {
    const { id } = await params
    if (!getHackathon(id)) return notFound('Hackathon')

    const body = (await readJson(request)) as Record<string, unknown>

    // A patch is validated with the partial schema: no defaults are applied,
    // so updating one field never clobbers the others.
    const parsed = hackathonPatchSchema.safeParse(body)
    if (!parsed.success) return validationError(parsed.error.issues)

    const { milestones, teamMembers, resources, ...input } = parsed.data
    const updated = updateHackathon(id, input)
    if (!updated) return notFound('Hackathon')

    // When the form sends its child collections, they replace the stored ones
    // wholesale — that is what "save the form" means.
    if (Array.isArray(milestones)) {
      for (const existing of listMilestones(id)) deleteMilestone(existing.id)
      for (const milestone of milestones) {
        createMilestone({ ...milestone, hackathonId: id })
      }
    }
    if (Array.isArray(teamMembers)) {
      for (const existing of listTeamMembers(id)) deleteTeamMember(existing.id)
      for (const member of teamMembers) {
        createTeamMember({ ...member, hackathonId: id })
      }
    }
    if (Array.isArray(resources)) {
      for (const existing of listResources(id)) deleteResource(existing.id)
      for (const resource of resources) {
        createResource({ ...resource, hackathonId: id })
      }
    }

    return NextResponse.json(updated)
  } catch (cause) {
    return serverError(cause)
  }
}

export async function DELETE(_request: Request, { params }: Context) {
  try {
    const { id } = await params
    if (!deleteHackathon(id)) return notFound('Hackathon')
    return new NextResponse(null, { status: 204 })
  } catch (cause) {
    return serverError(cause)
  }
}
