import { describe, expect, it } from 'vitest'
import { escapeCsvValue, toCsv } from './csv'
import { buildCsv, buildExport, isDuplicate } from './io'
import type { Hackathon, Milestone, Resource, Task, TeamMember } from './types'

function hackathon(overrides: Partial<Hackathon> = {}): Hackathon {
  return {
    id: 'h1',
    title: 'Test, Hackathon',
    organizer: 'Org "Ltd"',
    shortDescription: null,
    description: null,
    category: 'Healthcare',
    logoUrl: null,
    bannerUrl: null,
    startDate: '2026-12-05',
    endDate: '2026-12-07',
    registrationStart: null,
    registrationDeadline: null,
    teamFormationDeadline: null,
    ideaSubmissionDeadline: null,
    preliminaryRound: null,
    finalRound: null,
    projectSubmissionDeadline: null,
    presentationDate: null,
    resultAnnouncementDate: null,
    location: null,
    mode: 'online',
    country: null,
    websiteUrl: null,
    registrationUrl: null,
    rulebookUrl: null,
    communityUrl: null,
    submissionUrl: null,
    prizePool: null,
    participationFee: null,
    minTeamSize: null,
    maxTeamSize: null,
    teamName: null,
    teamContact: null,
    teamCommunicationUrl: null,
    priority: 'medium',
    currentStage: 'registration',
    statusOverride: null,
    notes: null,
    preparationStatus: null,
    preparationHours: null,
    tags: ['ai', 'health'],
    result: null,
    position: null,
    projectName: null,
    projectGithubUrl: null,
    demoUrl: null,
    certificateUrl: null,
    isArchived: false,
    archivedAt: null,
    isDraft: false,
    isDemo: false,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  }
}

const milestone = (id: string, hackathonId: string): Milestone => ({
  id,
  hackathonId,
  title: 'Milestone',
  date: '2026-12-01',
  time: null,
  description: null,
  link: null,
  priority: 'medium',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
})

const task = (id: string, hackathonId: string): Task => ({
  id,
  hackathonId,
  title: 'Task',
  description: null,
  assignedTo: null,
  dueDate: null,
  priority: 'medium',
  status: 'todo',
  completedAt: null,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
})

const resource = (id: string, hackathonId: string): Resource => ({
  id,
  hackathonId,
  label: 'Repo',
  url: 'https://example.org/repo',
  type: 'github',
  createdAt: '2026-01-01T00:00:00.000Z',
})

const member = (id: string, hackathonId: string): TeamMember => ({
  id,
  hackathonId,
  name: 'Member',
  role: 'Dev',
  email: null,
  responsibility: null,
  createdAt: '2026-01-01T00:00:00.000Z',
})

describe('CSV escaping', () => {
  it('quotes values containing commas, quotes or newlines', () => {
    expect(escapeCsvValue('plain')).toBe('plain')
    expect(escapeCsvValue('a,b')).toBe('"a,b"')
    expect(escapeCsvValue('say "hi"')).toBe('"say ""hi"""')
    expect(escapeCsvValue('line1\nline2')).toBe('"line1\nline2"')
  })

  it('renders null and undefined as empty', () => {
    expect(escapeCsvValue(null)).toBe('')
    expect(escapeCsvValue(undefined)).toBe('')
  })

  it('builds a document with a BOM and CRLF endings', () => {
    const csv = toCsv(['a', 'b'], [['1', '2']])
    expect(csv.startsWith('﻿')).toBe(true)
    expect(csv).toContain('\r\n')
    expect(csv.split('\r\n')[0]).toBe('﻿a,b')
    expect(csv.replace('﻿', '').split('\r\n')[0]).toBe('a,b')
  })
})

describe('buildCsv', () => {
  it('emits one row per hackathon with a header', () => {
    const csv = buildCsv([hackathon(), hackathon({ id: 'h2', title: 'Second' })])
    const lines = csv.replace('﻿', '').trim().split('\r\n')
    expect(lines).toHaveLength(3)
    expect(lines[0]).toContain('Title')
    expect(lines[1]).toContain('"Test, Hackathon"')
  })

  it('joins tags with a semicolon', () => {
    const csv = buildCsv([hackathon()])
    expect(csv).toContain('ai; health')
  })
})

describe('buildExport', () => {
  it('nests children under their hackathon', () => {
    const envelope = buildExport(
      [hackathon({ id: 'h1' })],
      [milestone('m1', 'h1'), milestone('m2', 'h2')],
      [task('t1', 'h1')],
      [resource('r1', 'h1')],
      [member('m1', 'h1')],
    )

    expect(envelope.version).toBe(1)
    expect(envelope.hackathons).toHaveLength(1)
    const exported = envelope.hackathons[0]
    expect(exported.milestones.map((m) => m.id)).toEqual(['m1'])
    expect(exported.tasks.map((t) => t.id)).toEqual(['t1'])
    expect(exported.resources.map((r) => r.id)).toEqual(['r1'])
    expect(exported.teamMembers.map((m) => m.id)).toEqual(['m1'])
  })

  it('produces JSON that round-trips', () => {
    const envelope = buildExport([hackathon()], [], [], [], [])
    const parsed = JSON.parse(JSON.stringify(envelope))
    expect(parsed.hackathons[0].title).toBe('Test, Hackathon')
    expect(parsed.hackathons[0].tags).toEqual(['ai', 'health'])
  })
})

describe('isDuplicate', () => {
  it('matches on title and start date', () => {
    const existing = [hackathon({ id: 'h1', title: 'Smart India', startDate: '2026-12-05' })]
    expect(isDuplicate({ title: 'smart india', startDate: '2026-12-05' }, existing)).not.toBeNull()
  })

  it('does not match a different start date', () => {
    const existing = [hackathon({ id: 'h1', title: 'Smart India', startDate: '2026-12-05' })]
    expect(isDuplicate({ title: 'Smart India', startDate: '2026-12-06' }, existing)).toBeNull()
  })

  it('does not match a different title', () => {
    const existing = [hackathon({ id: 'h1', title: 'Smart India', startDate: '2026-12-05' })]
    expect(isDuplicate({ title: 'Other Event', startDate: '2026-12-05' }, existing)).toBeNull()
  })
})
