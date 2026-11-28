import { NextResponse } from 'next/server'
import { deleteTeamMember, getTeamMember, updateTeamMember } from '@/lib/db/repo/teamMembers'
import { teamMemberInputSchema } from '@/lib/validation/schemas'
import { notFound, readJson, serverError, validationError } from '@/lib/api/response'

export const dynamic = 'force-dynamic'

type Context = { params: Promise<{ id: string }> }

export async function PATCH(request: Request, { params }: Context) {
  try {
    const { id } = await params
    if (!getTeamMember(id)) return notFound('Team member')

    const parsed = teamMemberInputSchema.partial().safeParse(await readJson(request))
    if (!parsed.success) return validationError(parsed.error.issues)

    const updated = updateTeamMember(id, parsed.data)
    if (!updated) return notFound('Team member')
    return NextResponse.json(updated)
  } catch (cause) {
    return serverError(cause)
  }
}

export async function DELETE(_request: Request, { params }: Context) {
  try {
    const { id } = await params
    if (!deleteTeamMember(id)) return notFound('Team member')
    return new NextResponse(null, { status: 204 })
  } catch (cause) {
    return serverError(cause)
  }
}
