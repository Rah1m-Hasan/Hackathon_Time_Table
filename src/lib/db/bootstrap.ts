import { seedIfNeeded } from './seed'
import { listHackathons } from './repo/hackathons'
import { listMilestones } from './repo/milestones'
import { listTasks } from './repo/tasks'
import { listResources } from './repo/resources'
import { listTeamMembers } from './repo/teamMembers'
import { listNotifications, syncNotifications } from './repo/notifications'
import { readSettings } from './repo/settings'
import { deriveNotifications, mergeNotifications } from '@/lib/domain/notifications'
import type { BootstrapData } from '@/lib/domain/types'

/**
 * Read the whole dataset in one pass, seeding the sample data on first boot
 * and refreshing the derived notifications.
 */
export function loadBootstrap(now: Date = new Date()): BootstrapData {
  seedIfNeeded(now)

  const settings = readSettings()
  const hackathons = listHackathons({ includeArchived: true })
  const milestones = listMilestones()
  const tasks = listTasks()
  const resources = listResources()
  const teamMembers = listTeamMembers()

  const seeds = deriveNotifications(hackathons, tasks, settings.notifications, now)
  const persisted = listNotifications()
  const merged = mergeNotifications(persisted, seeds, now)
  const notifications = syncNotifications(merged)

  return {
    now: now.toISOString(),
    hackathons,
    milestones,
    tasks,
    resources,
    teamMembers,
    notifications,
    settings,
  }
}
