import { getDb } from '../client'
import { defaultSettings } from '@/lib/domain/notifications'
import type { NotificationPrefs, Settings } from '@/lib/domain/types'

export function getSetting(key: string): string | null {
  const row = getDb().prepare('SELECT value FROM settings WHERE key = ?').get(key) as
    | { value: string }
    | undefined
  return row?.value ?? null
}

export function setSetting(key: string, value: string): void {
  getDb()
    .prepare(
      'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
    )
    .run(key, value)
}

export function deleteSetting(key: string): void {
  getDb().prepare('DELETE FROM settings WHERE key = ?').run(key)
}

/** Read the persisted settings, falling back to the defaults. */
export function readSettings(): Settings {
  const defaults = defaultSettings()

  const theme = getSetting('theme')
  const demoDismissed = getSetting('demoBannerDismissed')
  const prefsRaw = getSetting('notifications')

  let notifications: NotificationPrefs = defaults.notifications
  if (prefsRaw) {
    try {
      const parsed = JSON.parse(prefsRaw)
      if (parsed && typeof parsed === 'object') {
        notifications = { ...defaults.notifications, ...parsed }
      }
    } catch {
      notifications = defaults.notifications
    }
  }

  return {
    theme: theme === 'light' || theme === 'dark' || theme === 'system' ? theme : defaults.theme,
    notifications,
    demoBannerDismissed: demoDismissed === 'true',
  }
}

export function writeSettings(settings: Settings): Settings {
  setSetting('theme', settings.theme)
  setSetting('demoBannerDismissed', String(settings.demoBannerDismissed))
  setSetting('notifications', JSON.stringify(settings.notifications))
  return settings
}

/** Whether the sample data has already been seeded. */
export function hasSeeded(): boolean {
  return getSetting('app.seeded') === 'true'
}

export function markSeeded(): void {
  setSetting('app.seeded', 'true')
}

/** Remove the flag so the next boot re-seeds the sample data. */
export function clearSeeded(): void {
  deleteSetting('app.seeded')
}
