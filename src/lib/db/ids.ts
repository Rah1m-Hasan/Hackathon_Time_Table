import { randomUUID } from 'node:crypto'

/** A fresh identifier for a record. */
export function newId(): string {
  return randomUUID()
}

/** The current timestamp in ISO-8601. */
export function nowIso(): string {
  return new Date().toISOString()
}
