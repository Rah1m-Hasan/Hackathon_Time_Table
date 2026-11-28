import { NextResponse } from 'next/server'
import { listHackathons, createHackathon } from '@/lib/db/repo/hackathons'
import { createMilestone } from '@/lib/db/repo/milestones'
import { createTeamMember } from '@/lib/db/repo/teamMembers'
import { createResource } from '@/lib/db/repo/resources'
import { hackathonInputSchema } from '@/lib/validation/schemas'
import { readJson, serverError, validationError } from '@/lib/api/response'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const includeArchived = searchParams.get('archived') === 'true'
    return NextResponse.json(listHackathons({ includeArchived }))
  } catch (cause) {
    return serverError(cause)
  }
}

export async function POST(request: Request) {
  try {
    const parsed = hackathonInputSchema.safeParse(await readJson(request))
    if (!parsed.success) return validationError(parsed.error.issues)

    const { milestones, teamMembers, resources, ...hackathon } = parsed.data
    const created = createHackathon(hackathon)

    // The form submits its custom milestones, team members and resources in
    // one go, so they are created alongside the hackathon.
    for (const milestone of milestones) {
      createMilestone({ ...milestone, hackathonId: created.id })
    }
    for (const member of teamMembers) {
      createTeamMember({ ...member, hackathonId: created.id })
    }
    for (const resource of resources) {
      createResource({ ...resource, hackathonId: created.id })
    }

    return NextResponse.json(created, { status: 201 })
  } catch (cause) {
    return serverError(cause)
  }
}
