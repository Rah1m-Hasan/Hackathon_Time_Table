import { NextResponse } from 'next/server'
import { deleteResource, getResource, updateResource } from '@/lib/db/repo/resources'
import { resourceInputSchema } from '@/lib/validation/schemas'
import { notFound, readJson, serverError, validationError } from '@/lib/api/response'

export const dynamic = 'force-dynamic'

type Context = { params: Promise<{ id: string }> }

export async function PATCH(request: Request, { params }: Context) {
  try {
    const { id } = await params
    if (!getResource(id)) return notFound('Resource')

    const parsed = resourceInputSchema.partial().safeParse(await readJson(request))
    if (!parsed.success) return validationError(parsed.error.issues)

    const updated = updateResource(id, parsed.data)
    if (!updated) return notFound('Resource')
    return NextResponse.json(updated)
  } catch (cause) {
    return serverError(cause)
  }
}

export async function DELETE(_request: Request, { params }: Context) {
  try {
    const { id } = await params
    if (!deleteResource(id)) return notFound('Resource')
    return new NextResponse(null, { status: 204 })
  } catch (cause) {
    return serverError(cause)
  }
}
