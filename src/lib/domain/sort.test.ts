import { describe, expect, it } from 'vitest'
import { nearestDeadlineTime, sortHackathons } from './sort'
import type { Hackathon } from './types'

function hackathon(overrides: Partial<Hackathon>): Hackathon {
  return {
    id: 'h1',
    title: 'Test Hackathon',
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

const now = new Date(2026, 10, 28, 12, 0)

const alpha = hackathon({ id: 'a', title: 'Alpha', startDate: '2027-03-01', priority: 'low' })
const beta = hackathon({ id: 'b', title: 'Beta', startDate: '2026-12-05', priority: 'high' })
const gamma = hackathon({ id: 'c', title: 'Gamma', startDate: '2026-12-01', priority: 'medium' })
const undated = hackathon({ id: 'd', title: 'Undated' })

describe('sortHackathons', () => {
  it('sorts by nearest start', () => {
    const result = sortHackathons([alpha, beta, gamma], 'nearest_start', now)
    expect(result.map((h) => h.id)).toEqual(['c', 'b', 'a'])
  })

  it('puts undated records last', () => {
    const result = sortHackathons([alpha, undated, gamma], 'nearest_start', now)
    expect(result.map((h) => h.id)).toEqual(['c', 'a', 'd'])
  })

  it('sorts by latest start', () => {
    const result = sortHackathons([alpha, beta, gamma], 'latest_start', now)
    expect(result.map((h) => h.id)).toEqual(['a', 'b', 'c'])
  })

  it('sorts by nearest deadline, ignoring past deadlines', () => {
    const soon = hackathon({ id: 's', title: 'Soon', registrationDeadline: '2026-12-02' })
    const later = hackathon({ id: 'l', title: 'Later', registrationDeadline: '2026-12-20' })
    const past = hackathon({
      id: 'p',
      title: 'Past',
      registrationDeadline: '2026-01-01',
      startDate: '2027-05-01',
    })
    const result = sortHackathons([later, past, soon], 'nearest_deadline', now)
    expect(result.map((h) => h.id)).toEqual(['s', 'l', 'p'])
  })

  it('sorts by recently added', () => {
    const old = hackathon({ id: 'old', createdAt: '2026-01-01T00:00:00.000Z' })
    const fresh = hackathon({ id: 'fresh', createdAt: '2026-06-01T00:00:00.000Z' })
    const result = sortHackathons([old, fresh], 'recently_added', now)
    expect(result.map((h) => h.id)).toEqual(['fresh', 'old'])
  })

  it('sorts by priority, breaking ties on start date', () => {
    const result = sortHackathons([alpha, beta, gamma], 'priority', now)
    expect(result.map((h) => h.id)).toEqual(['b', 'c', 'a'])
  })

  it('sorts alphabetically', () => {
    const result = sortHackathons([gamma, alpha, beta], 'alphabetical', now)
    expect(result.map((h) => h.title)).toEqual(['Alpha', 'Beta', 'Gamma'])
  })

  it('does not mutate the input array', () => {
    const input = [alpha, beta, gamma]
    const copy = [...input]
    sortHackathons(input, 'alphabetical', now)
    expect(input).toEqual(copy)
  })
})

describe('nearestDeadlineTime', () => {
  it('returns null when nothing is scheduled', () => {
    expect(nearestDeadlineTime(hackathon({}), now)).toBeNull()
  })

  it('returns the soonest upcoming deadline', () => {
    const h = hackathon({
      registrationDeadline: '2026-12-20',
      projectSubmissionDeadline: '2026-12-10',
    })
    const time = nearestDeadlineTime(h, now)!
    expect(new Date(time).getFullYear()).toBe(2026)
    expect(new Date(time).getMonth()).toBe(11)
    expect(new Date(time).getDate()).toBe(10)
  })
})
