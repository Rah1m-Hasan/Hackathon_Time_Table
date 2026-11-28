import { NextResponse } from 'next/server'
import { createTask, listTasks } from '@/lib/db/repo/tasks'
import { taskInputSchema } from '@/lib/validation/schemas'
import { readJson, serverError, validationError } from '@/lib/api/response'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const hackathonId = searchParams.get('hackathonId') ?? undefined
    return NextResponse.json(listTasks(hackathonId))
  } catch (cause) {
    return serverError(cause)
  }
}

export async function POST(request: Request) {
  try {
    const parsed = taskInputSchema.safeParse(await readJson(request))
    if (!parsed.success) return validationError(parsed.error.issues)

    const created = createTask(parsed.data)
    return NextResponse.json(created, { status: 201 })
  } catch (cause) {
    return serverError(cause)
  }
}
