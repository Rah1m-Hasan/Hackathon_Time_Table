import { describe, expect, it } from 'vitest'
import { eventProgress, preparationProgress, resolveStatus, taskCounts } from './status'
import type { Hackathon, Task } from './types'

function hackathon(overrides: Partial<Hackathon>): Hackathon {
  return {
    id: 'h1',
    title: 'Test',
    organizer: null,
    shortDescription: null,
    description: null,
    category: null,
    logoUrl: null,
    bannerUrl: null,
    startDate: null,
    endDate: null,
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
    mode: null,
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
    tags: [],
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

describe('resolveStatus', () => {
  const now = new Date(2026, 10, 28, 12, 0) // 28 Nov 2026, local

  it('classifies a future event', () => {
    const h = hackathon({ startDate: '2026-12-05', endDate: '2026-12-07' })
    expect(resolveStatus(h, now)).toBe('future')
  })

  it('classifies an ongoing event', () => {
    const h = hackathon({ startDate: '2026-11-20', endDate: '2027-01-05' })
    expect(resolveStatus(h, now)).toBe('ongoing')
  })

  it('classifies a completed event', () => {
    const h = hackathon({ startDate: '2026-11-01', endDate: '2026-11-10' })
    expect(resolveStatus(h, now)).toBe('completed')
  })

  it('treats the end date as inclusive', () => {
    const h = hackathon({ startDate: '2026-11-20', endDate: '2026-11-28' })
    expect(resolveStatus(h, now)).toBe('ongoing')

    const later = new Date(2026, 10, 28, 23, 59, 59, 999)
    expect(resolveStatus(h, later)).toBe('ongoing')

    const nextDay = new Date(2026, 10, 29, 0, 0, 0, 0)
    expect(resolveStatus(h, nextDay)).toBe('completed')
  })

  it('treats the start date as inclusive', () => {
    const h = hackathon({ startDate: '2026-11-28', endDate: '2027-01-05' })
    expect(resolveStatus(h, now)).toBe('ongoing')
  })

  it('honours a manual override', () => {
    const h = hackathon({
      startDate: '2026-12-05',
      endDate: '2026-12-07',
      statusOverride: 'completed',
    })
    expect(resolveStatus(h, now)).toBe('completed')
  })

  it('handles missing dates', () => {
    expect(resolveStatus(hackathon({}), now)).toBe('future')
    expect(resolveStatus(hackathon({ endDate: '2027-01-01' }), now)).toBe('ongoing')
    expect(resolveStatus(hackathon({ endDate: '2026-01-01' }), now)).toBe('completed')
    expect(resolveStatus(hackathon({ startDate: '2027-01-01' }), now)).toBe('future')
    expect(resolveStatus(hackathon({ startDate: '2026-01-01' }), now)).toBe('completed')
  })

  it('falls back to future for an invalid range', () => {
    const h = hackathon({ startDate: '2026-12-10', endDate: '2026-12-01' })
    expect(resolveStatus(h, now)).toBe('future')
  })
})

describe('eventProgress', () => {
  it('reports the elapsed share of an event', () => {
    const h = hackathon({ startDate: '2026-11-20', endDate: '2026-11-30' })
    // 5.5 of 11 days elapsed.
    expect(eventProgress(h, new Date(2026, 10, 25, 12, 0))).toBe(50)
  })

  it('clamps to 0 and 100', () => {
    const h = hackathon({ startDate: '2026-12-20', endDate: '2026-12-30' })
    expect(eventProgress(h, new Date(2026, 10, 1))).toBe(0)
    expect(eventProgress(h, new Date(2027, 0, 15))).toBe(100)
  })

  it('is zero without both dates', () => {
    expect(eventProgress(hackathon({ startDate: '2026-12-20' }), new Date())).toBe(0)
  })
})

describe('preparationProgress', () => {
  const task = (status: Task['status']): Task => ({
    id: status,
    hackathonId: 'h1',
    title: status,
    description: null,
    assignedTo: null,
    dueDate: null,
    priority: 'medium',
    status,
    completedAt: null,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  })

  it('is zero with no tasks', () => {
    expect(preparationProgress([])).toBe(0)
  })

  it('counts completed tasks', () => {
    expect(
      preparationProgress([task('completed'), task('todo'), task('blocked'), task('completed')]),
    ).toBe(50)
  })

  it('breaks tasks down by status', () => {
    const counts = taskCounts([
      task('completed'),
      task('todo'),
      task('todo'),
      task('in_progress'),
    ])
    expect(counts).toEqual({ total: 4, todo: 2, inProgress: 1, completed: 1, blocked: 0 })
  })
})
