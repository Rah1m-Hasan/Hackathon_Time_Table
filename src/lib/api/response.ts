import { NextResponse } from 'next/server'

/** The error envelope every route uses. */
export function apiError(
  status: number,
  code: string,
  message: string,
  details?: unknown,
): NextResponse {
  return NextResponse.json({ error: { code, message, details } }, { status })
}

export function notFound(what = 'Record'): NextResponse {
  return apiError(404, 'not_found', `${what} not found`)
}

export function badRequest(message: string, details?: unknown): NextResponse {
  return apiError(400, 'bad_request', message, details)
}

export function serverError(cause: unknown): NextResponse {
  const message = cause instanceof Error ? cause.message : 'Something went wrong'
  return apiError(500, 'server_error', message)
}

/** A field-level validation problem. */
export interface ValidationIssue {
  path?: PropertyKey[]
  message: string
}

/** Turn a zod failure into a 422 with the field-level issues. */
export function validationError(issues: ValidationIssue[]): NextResponse {
  return apiError(422, 'validation_failed', 'Please correct the highlighted fields', issues)
}

/** Read and parse a JSON body, tolerating an empty one. */
export async function readJson(request: Request): Promise<unknown> {
  try {
    const text = await request.text()
    if (!text.trim()) return {}
    return JSON.parse(text)
  } catch {
    return {}
  }
}
