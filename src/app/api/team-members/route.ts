import { NextResponse } from 'next/server'
import { createTeamMember, listTeamMembers } from '@/lib/db/repo/teamMembers'
import { teamMemberInputSchema } from '@/lib/validation/schemas'
import { readJson, serverError, validationError } from '@/lib/api/response'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const hackathonId = searchParams.get('hackathonId') ?? undefined
    return NextResponse.json(listTeamMembers(hackathonId))
  } catch (cause) {
    return serverError(cause)
  }
}

export async function POST(request: Request) {
  try {
    const parsed = teamMemberInputSchema.safeParse(await readJson(request))
    if (!parsed.success) return validationError(parsed.error.issues)
    if (!parsed.data.hackathonId) {
      return validationError([{ path: ['hackathonId'], message: 'A hackathon is required' }])
    }

    const created = createTeamMember(parsed.data)
    return NextResponse.json(created, { status: 201 })
  } catch (cause) {
    return serverError(cause)
  }
}
