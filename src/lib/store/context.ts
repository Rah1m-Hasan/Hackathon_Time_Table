'use client'

import { createContext } from 'react'
import type {
  AppNotification,
  BootstrapData,
  Hackathon,
  Milestone,
  Resource,
  Settings,
  Task,
  TeamMember,
} from '@/lib/domain/types'

export interface AppActions {
  createHackathon: (input: Partial<Hackathon>) => Promise<Hackathon>
  updateHackathon: (id: string, input: Partial<Hackathon>) => Promise<Hackathon>
  deleteHackathon: (id: string) => Promise<void>
  setArchived: (id: string, archived: boolean) => Promise<Hackathon>
  duplicateHackathon: (id: string) => Promise<Hackathon>

  createMilestone: (input: Partial<Milestone>) => Promise<Milestone>
  updateMilestone: (id: string, input: Partial<Milestone>) => Promise<Milestone>
  deleteMilestone: (id: string) => Promise<void>

  createTask: (input: Partial<Task>) => Promise<Task>
  updateTask: (id: string, input: Partial<Task>) => Promise<Task>
  deleteTask: (id: string) => Promise<void>

  createResource: (input: Partial<Resource>) => Promise<Resource>
  updateResource: (id: string, input: Partial<Resource>) => Promise<Resource>
  deleteResource: (id: string) => Promise<void>

  createTeamMember: (input: Partial<TeamMember>) => Promise<TeamMember>
  updateTeamMember: (id: string, input: Partial<TeamMember>) => Promise<TeamMember>
  deleteTeamMember: (id: string) => Promise<void>

  markNotificationRead: (id: string, isRead: boolean) => Promise<void>
  dismissNotification: (id: string) => Promise<void>
  markAllNotificationsRead: () => Promise<void>

  saveSettings: (settings: Partial<Settings>) => Promise<Settings>
  importData: (payload: unknown, mode: 'merge' | 'replace') => Promise<ImportResult>
  resetSampleData: () => Promise<void>
  refresh: () => Promise<void>
}

export interface ImportResult {
  imported: number
  skipped: number
  errors: string[]
}

export interface AppContextValue {
  data: BootstrapData
  actions: AppActions
  /** A shared 1s tick so every countdown updates without its own timer. */
  tick: number
  now: Date
  loading: boolean
  error: string | null
}

export const AppContext = createContext<AppContextValue | null>(null)

export type { AppNotification }
