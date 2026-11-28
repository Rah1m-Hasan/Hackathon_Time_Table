import { NextResponse } from 'next/server'
import { deleteTask, getTask, updateTask } from '@/lib/db/repo/tasks'
import { taskInputSchema } from '@/lib/validation/schemas'
import { notFound, readJson, serverError, validationError } from '@/lib/api/response'

export const dynamic = 'force-dynamic'

type Context = { params: Promise<{ id: string }> }

export async function PATCH(request: Request, { params }: Context) {
  try {
    const { id } = await params
    if (!getTask(id)) return notFound('Task')

    const parsed = taskInputSchema.partial().safeParse(await readJson(request))
    if (!parsed.success) return validationError(parsed.error.issues)

    const updated = updateTask(id, parsed.data)
    if (!updated) return notFound('Task')
    return NextResponse.json(updated)
  } catch (cause) {
    return serverError(cause)
  }
}

export async function DELETE(_request: Request, { params }: Context) {
  try {
    const { id } = await params
    if (!deleteTask(id)) return notFound('Task')
    return new NextResponse(null, { status: 204 })
  } catch (cause) {
    return serverError(cause)
  }
}
