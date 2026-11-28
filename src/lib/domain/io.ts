import { toCsv } from './csv'
import type {
  Hackathon,
  Milestone,
  Resource,
  Task,
  TeamMember,
} from './types'
import { EXPORT_VERSION } from '@/lib/validation/schemas'

export interface ExportedHackathon extends Hackathon {
  milestones: Milestone[]
  tasks: Task[]
  resources: Resource[]
  teamMembers: TeamMember[]
}

export interface ExportEnvelope {
  version: number
  exportedAt: string
  hackathons: ExportedHackathon[]
}

/** Nest each hackathon's children so the export is self-contained. */
export function buildExport(
  hackathons: Hackathon[],
  milestones: Milestone[],
  tasks: Task[],
  resources: Resource[],
  teamMembers: TeamMember[],
): ExportEnvelope {
  const byHackathon = <T extends { hackathonId: string | null }>(rows: T[]) => {
    const map = new Map<string, T[]>()
    for (const row of rows) {
      if (!row.hackathonId) continue
      const list = map.get(row.hackathonId) ?? []
      list.push(row)
      map.set(row.hackathonId, list)
    }
    return map
  }

  const milestoneMap = byHackathon(milestones)
  const taskMap = byHackathon(tasks)
  const resourceMap = byHackathon(resources)
  const memberMap = byHackathon(teamMembers)

  return {
    version: EXPORT_VERSION,
    exportedAt: new Date().toISOString(),
    hackathons: hackathons.map((hackathon) => ({
      ...hackathon,
      milestones: milestoneMap.get(hackathon.id) ?? [],
      tasks: taskMap.get(hackathon.id) ?? [],
      resources: resourceMap.get(hackathon.id) ?? [],
      teamMembers: memberMap.get(hackathon.id) ?? [],
    })),
  }
}

export function serializeExport(envelope: ExportEnvelope): string {
  return JSON.stringify(envelope, null, 2)
}

/** Flat, one-row-per-hackathon CSV — opens cleanly in a spreadsheet. */
export function buildCsv(hackathons: Hackathon[]): string {
  const headers = [
    'Title',
    'Organizer',
    'Category',
    'Mode',
    'Location',
    'Country',
    'Status',
    'Priority',
    'Stage',
    'Start Date',
    'End Date',
    'Registration Deadline',
    'Submission Deadline',
    'Presentation Date',
    'Result Date',
    'Team Name',
    'Result',
    'Position',
    'Project Name',
    'Tags',
    'Website',
    'Registration URL',
    'Submission URL',
    'Project GitHub',
    'Demo URL',
    'Certificate URL',
    'Created At',
    'Is Demo',
  ]

  const rows = hackathons.map((h) => [
    h.title,
    h.organizer ?? '',
    h.category ?? '',
    h.mode ?? '',
    h.location ?? '',
    h.country ?? '',
    h.statusOverride ?? 'auto',
    h.priority,
    h.currentStage,
    h.startDate ?? '',
    h.endDate ?? '',
    h.registrationDeadline ?? '',
    h.projectSubmissionDeadline ?? '',
    h.presentationDate ?? '',
    h.resultAnnouncementDate ?? '',
    h.teamName ?? '',
    h.result ?? '',
    h.position ?? '',
    h.projectName ?? '',
    (h.tags ?? []).join('; '),
    h.websiteUrl ?? '',
    h.registrationUrl ?? '',
    h.submissionUrl ?? '',
    h.projectGithubUrl ?? '',
    h.demoUrl ?? '',
    h.certificateUrl ?? '',
    h.createdAt,
    h.isDemo ? 'yes' : 'no',
  ])

  return toCsv(headers, rows)
}

/** Two records are considered the same event when title and start date match. */
export function isDuplicate(
  candidate: { title: string; startDate: string | null },
  existing: Hackathon[],
): Hackathon | null {
  const title = candidate.title.trim().toLowerCase()
  const start = candidate.startDate ?? null
  return (
    existing.find((h) => {
      if (h.title.trim().toLowerCase() !== title) return false
      return (h.startDate ?? null) === start
    }) ?? null
  )
}

/** Trigger a browser download for text content. */
export function downloadText(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: `${mimeType};charset=utf-8` })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  document.body.removeChild(anchor)
  // Give the browser a tick to start the download before revoking.
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function downloadJson(filename: string, envelope: ExportEnvelope): void {
  downloadText(filename, serializeExport(envelope), 'application/json')
}

export function downloadCsv(filename: string, csv: string): void {
  downloadText(filename, csv, 'text/csv')
}
