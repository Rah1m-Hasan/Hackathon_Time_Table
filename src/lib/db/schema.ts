import type Database from 'better-sqlite3'

/**
 * The full schema. Every statement is idempotent, so it can run on every
 * connection without checking what already exists.
 */
const SCHEMA = `
CREATE TABLE IF NOT EXISTS hackathons (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  organizer TEXT,
  short_description TEXT,
  description TEXT,
  category TEXT,
  logo_url TEXT,
  banner_url TEXT,

  start_date TEXT,
  end_date TEXT,
  registration_start TEXT,
  registration_deadline TEXT,
  team_formation_deadline TEXT,
  idea_submission_deadline TEXT,
  preliminary_round TEXT,
  final_round TEXT,
  project_submission_deadline TEXT,
  presentation_date TEXT,
  result_announcement_date TEXT,

  location TEXT,
  mode TEXT,
  country TEXT,
  website_url TEXT,
  registration_url TEXT,
  rulebook_url TEXT,
  community_url TEXT,
  submission_url TEXT,
  prize_pool TEXT,
  participation_fee TEXT,
  min_team_size INTEGER,
  max_team_size INTEGER,

  team_name TEXT,
  team_contact TEXT,
  team_communication_url TEXT,

  priority TEXT NOT NULL DEFAULT 'medium',
  current_stage TEXT NOT NULL DEFAULT 'registration',
  status_override TEXT,
  notes TEXT,
  preparation_status TEXT,
  preparation_hours REAL,
  tags TEXT NOT NULL DEFAULT '[]',

  result TEXT,
  position TEXT,
  project_name TEXT,
  project_github_url TEXT,
  demo_url TEXT,
  certificate_url TEXT,

  is_archived INTEGER NOT NULL DEFAULT 0,
  archived_at TEXT,
  is_draft INTEGER NOT NULL DEFAULT 0,
  is_demo INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS milestones (
  id TEXT PRIMARY KEY,
  hackathon_id TEXT NOT NULL REFERENCES hackathons(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  date TEXT NOT NULL,
  time TEXT,
  description TEXT,
  link TEXT,
  priority TEXT NOT NULL DEFAULT 'medium',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS tasks (
  id TEXT PRIMARY KEY,
  hackathon_id TEXT REFERENCES hackathons(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  assigned_to TEXT,
  due_date TEXT,
  priority TEXT NOT NULL DEFAULT 'medium',
  status TEXT NOT NULL DEFAULT 'todo',
  completed_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS resources (
  id TEXT PRIMARY KEY,
  hackathon_id TEXT NOT NULL REFERENCES hackathons(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  url TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'other',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS team_members (
  id TEXT PRIMARY KEY,
  hackathon_id TEXT NOT NULL REFERENCES hackathons(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  role TEXT,
  email TEXT,
  responsibility TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS notifications (
  id TEXT PRIMARY KEY,
  hackathon_id TEXT REFERENCES hackathons(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT,
  severity TEXT NOT NULL DEFAULT 'info',
  due_at TEXT,
  is_read INTEGER NOT NULL DEFAULT 0,
  dismissed INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_hackathons_status ON hackathons(is_archived, is_draft, start_date);
CREATE INDEX IF NOT EXISTS idx_hackathons_created ON hackathons(created_at);
CREATE INDEX IF NOT EXISTS idx_milestones_hack ON milestones(hackathon_id, date);
CREATE INDEX IF NOT EXISTS idx_tasks_hack ON tasks(hackathon_id, status);
CREATE INDEX IF NOT EXISTS idx_tasks_due ON tasks(due_date);
CREATE INDEX IF NOT EXISTS idx_resources_hack ON resources(hackathon_id);
CREATE INDEX IF NOT EXISTS idx_members_hack ON team_members(hackathon_id);
CREATE INDEX IF NOT EXISTS idx_notifications_due ON notifications(due_at);
`

export function applySchema(db: Database.Database): void {
  db.exec(SCHEMA)
}
