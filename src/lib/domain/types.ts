/**
 * Shared domain types. These mirror the SQLite schema exactly — the repo layer
 * maps rows to these shapes, and both the client and server speak them.
 */

export type HackathonStatus = 'future' | 'ongoing' | 'completed'

export type Priority = 'low' | 'medium' | 'high'

export type CompetitionMode = 'online' | 'offline' | 'hybrid'

export type HackathonStage =
  | 'registration'
  | 'team_formation'
  | 'ideation'
  | 'development'
  | 'submission'
  | 'presentation'
  | 'final_result'

export type Result =
  | 'winner'
  | 'first_runner_up'
  | 'second_runner_up'
  | 'finalist'
  | 'participant'
  | 'did_not_qualify'
  | 'disqualified'
  | 'custom'

export type TaskStatus = 'todo' | 'in_progress' | 'completed' | 'blocked'

export type ResourceType =
  | 'github'
  | 'documentation'
  | 'figma'
  | 'slides'
  | 'demo_video'
  | 'deployment'
  | 'other'

export type NotificationType =
  | 'registration'
  | 'starting'
  | 'submission'
  | 'presentation'
  | 'overdue_task'

export type NotificationSeverity = 'info' | 'warning' | 'urgent'

export interface Hackathon {
  id: string
  title: string
  organizer: string | null
  shortDescription: string | null
  description: string | null
  category: string | null
  logoUrl: string | null
  bannerUrl: string | null

  /** Date-only, `YYYY-MM-DD`. */
  startDate: string | null
  endDate: string | null
  registrationStart: string | null
  registrationDeadline: string | null
  teamFormationDeadline: string | null
  ideaSubmissionDeadline: string | null
  preliminaryRound: string | null
  finalRound: string | null
  projectSubmissionDeadline: string | null
  presentationDate: string | null
  resultAnnouncementDate: string | null

  location: string | null
  mode: CompetitionMode | null
  country: string | null
  websiteUrl: string | null
  registrationUrl: string | null
  rulebookUrl: string | null
  communityUrl: string | null
  submissionUrl: string | null
  prizePool: string | null
  participationFee: string | null
  minTeamSize: number | null
  maxTeamSize: number | null

  teamName: string | null
  teamContact: string | null
  teamCommunicationUrl: string | null

  priority: Priority
  currentStage: HackathonStage
  statusOverride: HackathonStatus | null
  notes: string | null
  preparationStatus: string | null
  preparationHours: number | null
  tags: string[]

  result: Result | null
  position: string | null
  projectName: string | null
  projectGithubUrl: string | null
  demoUrl: string | null
  certificateUrl: string | null

  isArchived: boolean
  archivedAt: string | null
  isDraft: boolean
  isDemo: boolean
  createdAt: string
  updatedAt: string
}

export interface Milestone {
  id: string
  hackathonId: string
  title: string
  /** Date-only, `YYYY-MM-DD`. */
  date: string
  /** `HH:mm` 24-hour local time, or null. */
  time: string | null
  description: string | null
  link: string | null
  priority: Priority
  createdAt: string
  updatedAt: string
}

export interface Task {
  id: string
  hackathonId: string | null
  title: string
  description: string | null
  assignedTo: string | null
  /** ISO-8601 with offset, or null. */
  dueDate: string | null
  priority: Priority
  status: TaskStatus
  completedAt: string | null
  createdAt: string
  updatedAt: string
}

export interface Resource {
  id: string
  hackathonId: string
  label: string
  url: string
  type: ResourceType
  createdAt: string
}

export interface TeamMember {
  id: string
  hackathonId: string
  name: string
  role: string | null
  email: string | null
  responsibility: string | null
  createdAt: string
}

export interface AppNotification {
  id: string
  hackathonId: string | null
  type: NotificationType
  title: string
  body: string | null
  severity: NotificationSeverity
  dueAt: string | null
  isRead: boolean
  dismissed: boolean
  createdAt: string
}

export type NotificationPrefs = Record<NotificationType, { enabled: boolean; leadHours: number }>

export interface Settings {
  theme: 'light' | 'dark' | 'system'
  notifications: NotificationPrefs
  demoBannerDismissed: boolean
}

export interface BootstrapData {
  /**
   * The moment the server produced this payload. The client starts its clock
   * from this value so the first render matches the server's HTML exactly.
   */
  now: string
  hackathons: Hackathon[]
  milestones: Milestone[]
  tasks: Task[]
  resources: Resource[]
  teamMembers: TeamMember[]
  notifications: AppNotification[]
  settings: Settings
}

/** A hackathon plus its children — what the details page consumes. */
export interface HackathonBundle extends Hackathon {
  milestones: Milestone[]
  tasks: Task[]
  resources: Resource[]
  teamMembers: TeamMember[]
}

export const HACKATHON_STAGES: HackathonStage[] = [
  'registration',
  'team_formation',
  'ideation',
  'development',
  'submission',
  'presentation',
  'final_result',
]

export const STAGE_LABELS: Record<HackathonStage, string> = {
  registration: 'Registration',
  team_formation: 'Team Formation',
  ideation: 'Ideation',
  development: 'Development',
  submission: 'Submission',
  presentation: 'Presentation',
  final_result: 'Final Result',
}

export const PRIORITIES: Priority[] = ['low', 'medium', 'high']

export const PRIORITY_LABELS: Record<Priority, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
}

export const COMPETITION_MODES: CompetitionMode[] = ['online', 'offline', 'hybrid']

export const MODE_LABELS: Record<CompetitionMode, string> = {
  online: 'Online',
  offline: 'Offline',
  hybrid: 'Hybrid',
}

export const RESULTS: Result[] = [
  'winner',
  'first_runner_up',
  'second_runner_up',
  'finalist',
  'participant',
  'did_not_qualify',
  'disqualified',
  'custom',
]

export const RESULT_LABELS: Record<Result, string> = {
  winner: 'Champion / Winner',
  first_runner_up: '1st Runner-up',
  second_runner_up: '2nd Runner-up',
  finalist: 'Finalist',
  participant: 'Participant',
  did_not_qualify: 'Did Not Qualify',
  disqualified: 'Disqualified',
  custom: 'Custom Result',
}

export const TASK_STATUSES: TaskStatus[] = ['todo', 'in_progress', 'completed', 'blocked']

export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  todo: 'To Do',
  in_progress: 'In Progress',
  completed: 'Completed',
  blocked: 'Blocked',
}

export const RESOURCE_TYPES: ResourceType[] = [
  'github',
  'documentation',
  'figma',
  'slides',
  'demo_video',
  'deployment',
  'other',
]

export const RESOURCE_TYPE_LABELS: Record<ResourceType, string> = {
  github: 'GitHub Repository',
  documentation: 'Documentation',
  figma: 'Figma Design',
  slides: 'Presentation Slides',
  demo_video: 'Demo Video',
  deployment: 'Deployment',
  other: 'Other',
}

export const CATEGORIES = [
  'Healthcare',
  'AI / Machine Learning',
  'Web Development',
  'Mobile Application',
  'FinTech',
  'ClimateTech',
  'Cybersecurity',
  'Robotics',
  'Open Innovation',
  'Other',
] as const
