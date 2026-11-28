import { NextResponse } from 'next/server'
import {
  dismissNotification,
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '@/lib/db/repo/notifications'
import { readSettings, writeSettings } from '@/lib/db/repo/settings'
import { badRequest, notFound, readJson, serverError } from '@/lib/api/response'
import type { Settings } from '@/lib/domain/types'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    return NextResponse.json(listNotifications())
  } catch (cause) {
    return serverError(cause)
  }
}

export async function PATCH(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const body = (await readJson(request)) as {
      settings?: Partial<Settings>
      id?: string
      read?: boolean
      dismiss?: boolean
      all?: boolean
    }

    // Saving preferences.
    if (body.settings) {
      const current = readSettings()
      const saved = writeSettings({
        ...current,
        ...body.settings,
        notifications: {
          ...current.notifications,
          ...(body.settings.notifications ?? {}),
        },
      })
      return NextResponse.json(saved)
    }

    // Mark every notification as read.
    if (body.all || searchParams.get('all') === 'true') {
      markAllNotificationsRead()
      return NextResponse.json(listNotifications())
    }

    const id = body.id ?? searchParams.get('id')
    if (!id) return badRequest('A notification id is required')

    const dismiss = body.dismiss === true || searchParams.get('dismiss') === 'true'
    if (dismiss) {
      const updated = dismissNotification(id)
      if (!updated) return notFound('Notification')
      return NextResponse.json(updated)
    }

    const read = body.read === undefined ? true : body.read
    const updated = markNotificationRead(id, read)
    if (!updated) return notFound('Notification')
    return NextResponse.json(updated)
  } catch (cause) {
    return serverError(cause)
  }
}
