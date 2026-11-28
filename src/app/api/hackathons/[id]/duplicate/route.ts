import { NextResponse } from 'next/server'
import { duplicateHackathon, getHackathon } from '@/lib/db/repo/hackathons'
import { notFound, serverError } from '@/lib/api/response'

export const dynamic = 'force-dynamic'

type Context = { params: Promise<{ id: string }> }

export async function POST(_request: Request, { params }: Context) {
  try {
    const { id } = await params
    if (!getHackathon(id)) return notFound('Hackathon')

    const copy = duplicateHackathon(id)
    if (!copy) return notFound('Hackathon')

    return NextResponse.json(copy, { status: 201 })
  } catch (cause) {
    return serverError(cause)
  }
}
