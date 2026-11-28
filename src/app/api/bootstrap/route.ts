import { NextResponse } from 'next/server'
import { loadBootstrap } from '@/lib/db/bootstrap'
import { serverError } from '@/lib/api/response'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    return NextResponse.json(loadBootstrap())
  } catch (cause) {
    return serverError(cause)
  }
}
