import { describe, expect, it } from 'vitest'
import {
  applyAchievementFilters,
  applyFutureFilters,
  availableYears,
  isRegistrationClosingSoon,
  isRegistrationOpen,
  isThisMonth,
  isThisWeek,
  matchesSearch,
} from './filters'
import type { Hackathon } from './types'

function hackathon(overrides: Partial<Hackathon>): Hackathon {
  return {
    id: 'h1',
    title: 'Test Hackathon',
    organizer: 'Test Org',
    shortDescription: null,
    description: null,
    category: 'Healthcare',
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

const now = new Date(2026, 10, 28, 12, 0) // 28 Nov 2026

describe('isThisWeek', () => {
  it('covers today plus the next six days', () => {
    expect(isThisWeek('2026-11-28', now)).toBe(true)
    expect(isThisWeek('2026-12-04', now)).toBe(true)
    expect(isThisWeek('2026-12-05', now)).toBe(false)
    expect(isThisWeek('2026-11-27', now)).toBe(false)
  })
})

describe('isThisMonth', () => {
  it('covers the remainder of the current month only', () => {
    expect(isThisMonth('2026-11-28', now)).toBe(true)
    expect(isThisMonth('2026-11-30', now)).toBe(true)
    expect(isThisMonth('2026-12-01', now)).toBe(false)
    expect(isThisMonth('2026-11-27', now)).toBe(false)
  })
})

describe('registration window', () => {
  it('is open between the start and deadline', () => {
    const h = hackathon({
      registrationStart: '2026-11-20',
      registrationDeadline: '2026-12-05',
    })
    expect(isRegistrationOpen(h, now)).toBe(true)
    expect(isRegistrationOpen(h, new Date(2026, 10, 19, 12, 0))).toBe(false)
    expect(isRegistrationOpen(h, new Date(2026, 11, 6, 12, 0))).toBe(false)
  })

  it('needs both dates to be open', () => {
    expect(isRegistrationOpen(hackathon({ registrationDeadline: '2026-12-05' }), now)).toBe(false)
    expect(isRegistrationOpen(hackathon({ registrationStart: '2026-11-20' }), now)).toBe(false)
  })

  it('treats the deadline day as still open', () => {
    const h = hackathon({
      registrationStart: '2026-11-20',
      registrationDeadline: '2026-11-28',
    })
    expect(isRegistrationOpen(h, new Date(2026, 10, 28, 23, 59, 59, 999))).toBe(true)
  })

  it('is closing soon within seven days', () => {
    const soon = hackathon({
      registrationStart: '2026-11-01',
      registrationDeadline: '2026-12-03',
    })
    expect(isRegistrationClosingSoon(soon, now)).toBe(true)

    const later = hackathon({
      registrationStart: '2026-11-01',
      registrationDeadline: '2026-12-20',
    })
    expect(isRegistrationClosingSoon(later, now)).toBe(false)

    const closed = hackathon({
      registrationStart: '2026-10-01',
      registrationDeadline: '2026-11-01',
    })
    expect(isRegistrationClosingSoon(closed, now)).toBe(false)
  })
})

describe('matchesSearch', () => {
  const h = hackathon({
    title: 'Smart India Hackathon',
    organizer: 'TechNova Foundation',
    category: 'Open Innovation',
    teamName: 'Byte Squad',
    tags: ['ai', 'fintech'],
  })

  it('matches title, organizer, category, team name and tags', () => {
    expect(matchesSearch(h, 'smart india')).toBe(true)
    expect(matchesSearch(h, 'technova')).toBe(true)
    expect(matchesSearch(h, 'open innovation')).toBe(true)
    expect(matchesSearch(h, 'byte squad')).toBe(true)
    expect(matchesSearch(h, 'fintech')).toBe(true)
  })

  it('is case insensitive', () => {
    expect(matchesSearch(h, 'TECHNOVA')).toBe(true)
  })

  it('rejects a non-match', () => {
    expect(matchesSearch(h, 'robotics')).toBe(false)
  })

  it('matches everything on an empty query', () => {
    expect(matchesSearch(h, '   ')).toBe(true)
  })
})

describe('applyFutureFilters', () => {
  const online = hackathon({ id: 'a', mode: 'online', priority: 'high', startDate: '2026-12-01' })
  const offline = hackathon({ id: 'b', mode: 'offline', priority: 'low', startDate: '2027-01-10' })

  it('filters by mode', () => {
    expect(applyFutureFilters([online, offline], ['online'], now)).toEqual([online])
    expect(applyFutureFilters([online, offline], ['offline'], now)).toEqual([offline])
  })

  it('filters by priority', () => {
    expect(applyFutureFilters([online, offline], ['high_priority'], now)).toEqual([online])
  })

  it('combines filters with AND', () => {
    expect(applyFutureFilters([online, offline], ['online', 'high_priority'], now)).toEqual([online])
    // Neither record has a registration window, so the AND excludes both.
    expect(
      applyFutureFilters([online, offline], ['online', 'registration_open'], now),
    ).toEqual([])
  })

  it('returns everything with no filters', () => {
    expect(applyFutureFilters([online, offline], [], now)).toHaveLength(2)
  })
})

describe('applyAchievementFilters', () => {
  const winner = hackathon({ id: 'w', result: 'winner', endDate: '2026-05-01' })
  const finalist = hackathon({ id: 'f', result: 'finalist', endDate: '2025-05-01' })

  it('filters by result', () => {
    expect(applyAchievementFilters([winner, finalist], ['winner'], null)).toEqual([winner])
    expect(applyAchievementFilters([winner, finalist], ['winner', 'finalist'], null)).toHaveLength(2)
  })

  it('filters by year', () => {
    expect(applyAchievementFilters([winner, finalist], [], 2026)).toEqual([winner])
    expect(applyAchievementFilters([winner, finalist], [], null)).toHaveLength(2)
  })

  it('combines result and year', () => {
    expect(applyAchievementFilters([winner, finalist], ['finalist'], 2026)).toEqual([])
  })
})

describe('availableYears', () => {
  it('collects distinct years, newest first', () => {
    const list = [
      hackathon({ id: 'a', endDate: '2026-05-01' }),
      hackathon({ id: 'b', endDate: '2025-05-01' }),
      hackathon({ id: 'c', startDate: '2024-01-01' }),
    ]
    expect(availableYears(list)).toEqual([2026, 2025, 2024])
  })
})
