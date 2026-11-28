import { NextResponse } from 'next/server'
import { deleteMilestone, getMilestone, updateMilestone } from '@/lib/db/repo/milestones'
import { milestoneInputSchema } from '@/lib/validation/schemas'
import { notFound, readJson, serverError, validationError } from '@/lib/api/response'

export const dynamic = 'force-dynamic'

type Context = { params: Promise<{ id: string }> }

export async function PATCH(request: Request, { params }: Context) {
  try {
    const { id } = await params
    if (!getMilestone(id)) return notFound('Milestone')

    const parsed = milestoneInputSchema.partial().safeParse(await readJson(request))
    if (!parsed.success) return validationError(parsed.error.issues)

    const updated = updateMilestone(id, parsed.data)
    if (!updated) return notFound('Milestone')
    return NextResponse.json(updated)
  } catch (cause) {
    return serverError(cause)
  }
}

export async function DELETE(_request: Request, { params }: Context) {
  try {
    const { id } = await params
    if (!deleteMilestone(id)) return notFound('Milestone')
    return new NextResponse(null, { status: 204 })
  } catch (cause) {
    return serverError(cause)
  }
}
