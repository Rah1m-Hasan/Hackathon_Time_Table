import Database from 'better-sqlite3'
import fs from 'node:fs'
import path from 'node:path'
import { applySchema } from './schema'

const DATA_DIR = path.join(process.cwd(), 'data')
const DB_PATH = path.join(DATA_DIR, 'hackathon.db')

declare global {
  // eslint-disable-next-line no-var
  var __hackathonDb: Database.Database | undefined
}

function createConnection(): Database.Database {
  fs.mkdirSync(DATA_DIR, { recursive: true })

  const db = new Database(DB_PATH)

  // Foreign keys are off by default in SQLite and must be enabled per
  // connection, otherwise the ON DELETE CASCADE rules never fire.
  db.pragma('foreign_keys = ON')
  db.pragma('journal_mode = WAL')
  db.pragma('busy_timeout = 5000')

  applySchema(db)
  return db
}

/**
 * A single connection, cached on `globalThis` so Next.js's dev-mode module
 * reloading does not leak handles or fight over the file lock.
 */
export function getDb(): Database.Database {
  if (!globalThis.__hackathonDb) {
    globalThis.__hackathonDb = createConnection()
  }
  return globalThis.__hackathonDb
}

/** The on-disk database path, exposed for diagnostics. */
export const databasePath = DB_PATH
