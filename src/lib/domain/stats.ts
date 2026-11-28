import { resolveStatus } from './status'
import type { Hackathon, HackathonStatus } from './types'

export interface DashboardStats {
  total: number
  upcoming: number
  ongoing: number
  completed: number
  totalWins: number
  totalFinalists: number
  totalRunnerUps: number
  participated: number
}

export function computeStats(hackathons: Hackathon[], now: Date = new Date()): DashboardStats {
  const active = hackathons.filter((h) => !h.isArchived && !h.isDraft)

  let upcoming = 0
  let ongoing = 0
  let completed = 0

  for (const hackathon of active) {
    const status: HackathonStatus = resolveStatus(hackathon, now)
    if (status === 'future') upcoming += 1
    else if (status === 'ongoing') ongoing += 1
    else completed += 1
  }

  const completedRecords = active.filter((h) => resolveStatus(h, now) === 'completed')

  const totalWins = completedRecords.filter((h) => h.result === 'winner').length
  const totalFinalists = completedRecords.filter((h) => h.result === 'finalist').length
  const totalRunnerUps = completedRecords.filter(
    (h) => h.result === 'first_runner_up' || h.result === 'second_runner_up',
  ).length
  const participated = completedRecords.filter(
    (h) => h.result !== 'disqualified' && h.result !== 'did_not_qualify',
  ).length

  return {
    total: active.length,
    upcoming,
    ongoing,
    completed,
    totalWins,
    totalFinalists,
    totalRunnerUps,
    participated,
  }
}

/** The soonest upcoming hackathon by start date, or null. */
export function nextUpcoming(hackathons: Hackathon[], now: Date = new Date()): Hackathon | null {
  const candidates = hackathons
    .filter((h) => !h.isArchived && !h.isDraft && resolveStatus(h, now) === 'future' && h.startDate)
    .sort((a, b) => a.startDate!.localeCompare(b.startDate!))
  return candidates[0] ?? null
}

/** The most recently added hackathons, newest first. */
export function recentlyAdded(hackathons: Hackathon[], limit = 5): Hackathon[] {
  return [...hackathons]
    .filter((h) => !h.isArchived && !h.isDraft)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, limit)
}
