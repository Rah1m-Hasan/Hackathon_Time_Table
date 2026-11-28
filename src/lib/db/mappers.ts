import type {
  AppNotification,
  Hackathon,
  Milestone,
  Resource,
  Task,
  TeamMember,
} from '@/lib/domain/types'

/**
 * Row ↔ domain mappers. SQLite has no boolean type, so 0/1 integers are
 * converted here and nowhere else.
 */

type Row = Record<string, unknown>

const str = (value: unknown): string | null => (value === null || value === undefined ? null : String(value))
const bool = (value: unknown): boolean => Number(value) === 1

export function mapHackathon(row: Row): Hackathon {
  let tags: string[] = []
  try {
    const parsed = JSON.parse(String(row.tags ?? '[]'))
    if (Array.isArray(parsed)) tags = parsed.map(String)
  } catch {
    tags = []
  }

  return {
    id: String(row.id),
    title: String(row.title),
    organizer: str(row.organizer),
    shortDescription: str(row.short_description),
    description: str(row.description),
    category: str(row.category),
    logoUrl: str(row.logo_url),
    bannerUrl: str(row.banner_url),

    startDate: str(row.start_date),
    endDate: str(row.end_date),
    registrationStart: str(row.registration_start),
    registrationDeadline: str(row.registration_deadline),
    teamFormationDeadline: str(row.team_formation_deadline),
    ideaSubmissionDeadline: str(row.idea_submission_deadline),
    preliminaryRound: str(row.preliminary_round),
    finalRound: str(row.final_round),
    projectSubmissionDeadline: str(row.project_submission_deadline),
    presentationDate: str(row.presentation_date),
    resultAnnouncementDate: str(row.result_announcement_date),

    location: str(row.location),
    mode: (str(row.mode) as Hackathon['mode']) ?? null,
    country: str(row.country),
    websiteUrl: str(row.website_url),
    registrationUrl: str(row.registration_url),
    rulebookUrl: str(row.rulebook_url),
    communityUrl: str(row.community_url),
    submissionUrl: str(row.submission_url),
    prizePool: str(row.prize_pool),
    participationFee: str(row.participation_fee),
    minTeamSize: row.min_team_size === null ? null : Number(row.min_team_size),
    maxTeamSize: row.max_team_size === null ? null : Number(row.max_team_size),

    teamName: str(row.team_name),
    teamContact: str(row.team_contact),
    teamCommunicationUrl: str(row.team_communication_url),

    priority: (str(row.priority) as Hackathon['priority']) ?? 'medium',
    currentStage: (str(row.current_stage) as Hackathon['currentStage']) ?? 'registration',
    statusOverride: (str(row.status_override) as Hackathon['statusOverride']) ?? null,
    notes: str(row.notes),
    preparationStatus: str(row.preparation_status),
    preparationHours:
      row.preparation_hours === null ? null : Number(row.preparation_hours),
    tags,

    result: (str(row.result) as Hackathon['result']) ?? null,
    position: str(row.position),
    projectName: str(row.project_name),
    projectGithubUrl: str(row.project_github_url),
    demoUrl: str(row.demo_url),
    certificateUrl: str(row.certificate_url),

    isArchived: bool(row.is_archived),
    archivedAt: str(row.archived_at),
    isDraft: bool(row.is_draft),
    isDemo: bool(row.is_demo),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  }
}

export function mapMilestone(row: Row): Milestone {
  return {
    id: String(row.id),
    hackathonId: String(row.hackathon_id),
    title: String(row.title),
    date: String(row.date),
    time: str(row.time),
    description: str(row.description),
    link: str(row.link),
    priority: (str(row.priority) as Milestone['priority']) ?? 'medium',
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  }
}

export function mapTask(row: Row): Task {
  return {
    id: String(row.id),
    hackathonId: str(row.hackathon_id),
    title: String(row.title),
    description: str(row.description),
    assignedTo: str(row.assigned_to),
    dueDate: str(row.due_date),
    priority: (str(row.priority) as Task['priority']) ?? 'medium',
    status: (str(row.status) as Task['status']) ?? 'todo',
    completedAt: str(row.completed_at),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  }
}

export function mapResource(row: Row): Resource {
  return {
    id: String(row.id),
    hackathonId: String(row.hackathon_id),
    label: String(row.label),
    url: String(row.url),
    type: (str(row.type) as Resource['type']) ?? 'other',
    createdAt: String(row.created_at),
  }
}

export function mapTeamMember(row: Row): TeamMember {
  return {
    id: String(row.id),
    hackathonId: String(row.hackathon_id),
    name: String(row.name),
    role: str(row.role),
    email: str(row.email),
    responsibility: str(row.responsibility),
    createdAt: String(row.created_at),
  }
}

export function mapNotification(row: Row): AppNotification {
  return {
    id: String(row.id),
    hackathonId: str(row.hackathon_id),
    type: String(row.type) as AppNotification['type'],
    title: String(row.title),
    body: str(row.body),
    severity: (str(row.severity) as AppNotification['severity']) ?? 'info',
    dueAt: str(row.due_at),
    isRead: bool(row.is_read),
    dismissed: bool(row.dismissed),
    createdAt: String(row.created_at),
  }
}
