import { NextResponse } from 'next/server'
import { getHackathon, setArchived } from '@/lib/db/repo/hackathons'
import { badRequest, notFound, readJson, serverError } from '@/lib/api/response'

export const dynamic = 'force-dynamic'

type Context = { params: Promise<{ id: string }> }

export async function POST(request: Request, { params }: Context) {
  try {
    const { id } = await params
    if (!getHackathon(id)) return notFound('Hackathon')

    const body = (await readJson(request)) as { action?: string }
    if (body.action !== 'archive' && body.action !== 'restore') {
      return badRequest('The action must be either "archive" or "restore"')
    }

    const updated = setArchived(id, body.action === 'archive')
    return NextResponse.json(updated)
  } catch (cause) {
    return serverError(cause)
  }
}
