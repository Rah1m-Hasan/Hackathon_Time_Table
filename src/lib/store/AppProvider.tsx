'use client'

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { AppContext, type AppActions, type AppContextValue, type ImportResult } from './context'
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

/** Perform a JSON request and surface the server's error message on failure. */
async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  })

  if (!response.ok) {
    let message = `Request failed (${response.status})`
    try {
      const body = await response.json()
      if (body?.error?.message) message = body.error.message
    } catch {
      // The response was not JSON — keep the generic message.
    }
    throw new Error(message)
  }

  if (response.status === 204) return undefined as T
  return (await response.json()) as T
}

export function AppProvider({
  initial,
  children,
}: {
  initial: BootstrapData
  children: ReactNode
}) {
  const [data, setData] = useState<BootstrapData>(initial)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  // Start from the server's clock so the first client render is byte-identical
  // to the server-rendered HTML; otherwise every countdown is a hydration
  // mismatch waiting to happen.
  const [tick, setTick] = useState(() => initial.now ? new Date(initial.now).getTime() : Date.now())
  const [now, setNow] = useState(() => (initial.now ? new Date(initial.now) : new Date()))

  // One timer for the whole app, rather than one per countdown card.
  useEffect(() => {
    const interval = setInterval(() => {
      const value = Date.now()
      setTick(value)
      setNow(new Date(value))
    }, 1000)
    return () => clearInterval(interval)
  }, [])

  const dataRef = useRef(data)
  dataRef.current = data

  const refresh = useCallback(async () => {
    setLoading(true)
    try {
      const next = await request<BootstrapData>('/api/bootstrap')
      setData(next)
      setError(null)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not load the data')
    } finally {
      setLoading(false)
    }
  }, [])

  const actions = useMemo<AppActions>(() => {
    const replaceHackathon = (next: Hackathon) =>
      setData((current) => {
        const exists = current.hackathons.some((h) => h.id === next.id)
        return {
          ...current,
          hackathons: exists
            ? current.hackathons.map((h) => (h.id === next.id ? next : h))
            : [next, ...current.hackathons],
        }
      })

    const replaceMilestone = (next: Milestone) =>
      setData((current) => ({
        ...current,
        milestones: current.milestones.some((m) => m.id === next.id)
          ? current.milestones.map((m) => (m.id === next.id ? next : m))
          : [...current.milestones, next],
      }))

    const replaceTask = (next: Task) =>
      setData((current) => ({
        ...current,
        tasks: current.tasks.some((t) => t.id === next.id)
          ? current.tasks.map((t) => (t.id === next.id ? next : t))
          : [...current.tasks, next],
      }))

    const replaceResource = (next: Resource) =>
      setData((current) => ({
        ...current,
        resources: current.resources.some((r) => r.id === next.id)
          ? current.resources.map((r) => (r.id === next.id ? next : r))
          : [...current.resources, next],
      }))

    const replaceMember = (next: TeamMember) =>
      setData((current) => ({
        ...current,
        teamMembers: current.teamMembers.some((m) => m.id === next.id)
          ? current.teamMembers.map((m) => (m.id === next.id ? next : m))
          : [...current.teamMembers, next],
      }))

    const replaceNotification = (next: AppNotification) =>
      setData((current) => ({
        ...current,
        notifications: current.notifications.map((n) => (n.id === next.id ? next : n)),
      }))

    return {
      createHackathon: async (input) => {
        const created = await request<Hackathon>('/api/hackathons', {
          method: 'POST',
          body: JSON.stringify(input),
        })
        replaceHackathon(created)
        return created
      },

      updateHackathon: async (id, input) => {
        const updated = await request<Hackathon>(`/api/hackathons/${id}`, {
          method: 'PATCH',
          body: JSON.stringify(input),
        })
        replaceHackathon(updated)
        return updated
      },

      deleteHackathon: async (id) => {
        await request<void>(`/api/hackathons/${id}`, { method: 'DELETE' })
        setData((current) => ({
          ...current,
          hackathons: current.hackathons.filter((h) => h.id !== id),
          milestones: current.milestones.filter((m) => m.hackathonId !== id),
          tasks: current.tasks.filter((t) => t.hackathonId !== id),
          resources: current.resources.filter((r) => r.hackathonId !== id),
          teamMembers: current.teamMembers.filter((m) => m.hackathonId !== id),
        }))
      },

      setArchived: async (id, archived) => {
        const updated = await request<Hackathon>(`/api/hackathons/${id}/archive`, {
          method: 'POST',
          body: JSON.stringify({ action: archived ? 'archive' : 'restore' }),
        })
        replaceHackathon(updated)
        return updated
      },

      duplicateHackathon: async (id) => {
        const copy = await request<Hackathon>(`/api/hackathons/${id}/duplicate`, {
          method: 'POST',
        })
        replaceHackathon(copy)
        return copy
      },

      createMilestone: async (input) => {
        const created = await request<Milestone>('/api/milestones', {
          method: 'POST',
          body: JSON.stringify(input),
        })
        replaceMilestone(created)
        return created
      },

      updateMilestone: async (id, input) => {
        const updated = await request<Milestone>(`/api/milestones/${id}`, {
          method: 'PATCH',
          body: JSON.stringify(input),
        })
        replaceMilestone(updated)
        return updated
      },

      deleteMilestone: async (id) => {
        await request<void>(`/api/milestones/${id}`, { method: 'DELETE' })
        setData((current) => ({
          ...current,
          milestones: current.milestones.filter((m) => m.id !== id),
        }))
      },

      createTask: async (input) => {
        const created = await request<Task>('/api/tasks', {
          method: 'POST',
          body: JSON.stringify(input),
        })
        replaceTask(created)
        return created
      },

      updateTask: async (id, input) => {
        const updated = await request<Task>(`/api/tasks/${id}`, {
          method: 'PATCH',
          body: JSON.stringify(input),
        })
        replaceTask(updated)
        return updated
      },

      deleteTask: async (id) => {
        await request<void>(`/api/tasks/${id}`, { method: 'DELETE' })
        setData((current) => ({
          ...current,
          tasks: current.tasks.filter((t) => t.id !== id),
        }))
      },

      createResource: async (input) => {
        const created = await request<Resource>('/api/resources', {
          method: 'POST',
          body: JSON.stringify(input),
        })
        replaceResource(created)
        return created
      },

      updateResource: async (id, input) => {
        const updated = await request<Resource>(`/api/resources/${id}`, {
          method: 'PATCH',
          body: JSON.stringify(input),
        })
        replaceResource(updated)
        return updated
      },

      deleteResource: async (id) => {
        await request<void>(`/api/resources/${id}`, { method: 'DELETE' })
        setData((current) => ({
          ...current,
          resources: current.resources.filter((r) => r.id !== id),
        }))
      },

      createTeamMember: async (input) => {
        const created = await request<TeamMember>('/api/team-members', {
          method: 'POST',
          body: JSON.stringify(input),
        })
        replaceMember(created)
        return created
      },

      updateTeamMember: async (id, input) => {
        const updated = await request<TeamMember>(`/api/team-members/${id}`, {
          method: 'PATCH',
          body: JSON.stringify(input),
        })
        replaceMember(updated)
        return updated
      },

      deleteTeamMember: async (id) => {
        await request<void>(`/api/team-members/${id}`, { method: 'DELETE' })
        setData((current) => ({
          ...current,
          teamMembers: current.teamMembers.filter((m) => m.id !== id),
        }))
      },

      markNotificationRead: async (id, isRead) => {
        const updated = await request<AppNotification>(`/api/notifications?id=${id}&read=${isRead}`, {
          method: 'PATCH',
        })
        replaceNotification(updated)
      },

      dismissNotification: async (id) => {
        const updated = await request<AppNotification>(`/api/notifications?id=${id}&dismiss=true`, {
          method: 'PATCH',
        })
        replaceNotification(updated)
      },

      markAllNotificationsRead: async () => {
        await request<void>('/api/notifications?all=true', { method: 'PATCH' })
        setData((current) => ({
          ...current,
          notifications: current.notifications.map((n) => ({ ...n, isRead: true })),
        }))
      },

      saveSettings: async (partial) => {
        const next = { ...dataRef.current.settings, ...partial }
        const saved = await request<Settings>('/api/notifications', {
          method: 'PATCH',
          body: JSON.stringify({ settings: next }),
        })
        setData((current) => ({ ...current, settings: saved }))
        return saved
      },

      importData: async (payload, mode) => {
        const result = await request<ImportResult>('/api/import', {
          method: 'POST',
          body: JSON.stringify({ payload, mode }),
        })
        await refresh()
        return result
      },

      resetSampleData: async () => {
        await request<void>('/api/import', {
          method: 'POST',
          body: JSON.stringify({ action: 'resetDemo' }),
        })
        await refresh()
      },

      refresh,
    }
  }, [refresh])

  const value = useMemo<AppContextValue>(
    () => ({ data, actions, tick, now, loading, error }),
    [data, actions, tick, now, loading, error],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}
