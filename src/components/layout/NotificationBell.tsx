'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { Bell, BellOff, CheckCheck, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useApp } from '@/lib/store/useApp'
import { formatDateTime } from '@/lib/domain/dates'

const SEVERITY_STYLES = {
  info: 'bg-future',
  warning: 'bg-warn',
  urgent: 'bg-urgent',
} as const

export function NotificationBell() {
  const { data, actions } = useApp()
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  const visible = data.notifications.filter((n) => !n.dismissed)
  const unread = visible.filter((n) => !n.isRead).length

  useEffect(() => {
    if (!open) return

    const onPointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }

    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={
          unread > 0 ? `Notifications, ${unread} unread` : 'Notifications'
        }
        aria-expanded={open}
        aria-haspopup="dialog"
        className={cn(
          'relative inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-control)]',
          'text-ink-2 transition-colors duration-150 hover:bg-surface-sunken hover:text-ink',
          open && 'bg-surface-sunken text-ink',
        )}
      >
        <Bell className="h-4 w-4" strokeWidth={1.75} aria-hidden />
        {unread > 0 ? (
          <span className="absolute top-0.5 right-0.5 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-urgent px-1 text-[9px] font-semibold text-white">
            {unread > 9 ? '9+' : unread}
          </span>
        ) : null}
      </button>

      {open ? (
        <div
          role="dialog"
          aria-label="Notifications"
          className={cn(
            'absolute right-0 z-40 mt-1 w-[min(22rem,calc(100vw-2rem))] overflow-hidden',
            'rounded-[var(--radius-card)] border border-hairline bg-surface shadow-[var(--shadow-pop)] animate-fade-in',
          )}
        >
          <div className="flex items-center justify-between border-b border-hairline px-4 py-2.5">
            <h2 className="text-sm font-semibold tracking-tight">Notifications</h2>
            {unread > 0 ? (
              <button
                type="button"
                onClick={() => void actions.markAllNotificationsRead()}
                className="inline-flex items-center gap-1.5 text-xs text-ink-3 transition-colors hover:text-accent"
              >
                <CheckCheck className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
                Mark all read
              </button>
            ) : null}
          </div>

          <div className="scrollbar-thin max-h-[22rem] overflow-y-auto">
            {visible.length === 0 ? (
              <div className="flex flex-col items-center gap-2 px-4 py-8 text-center">
                <BellOff className="h-5 w-5 text-ink-3" strokeWidth={1.75} aria-hidden />
                <p className="text-xs text-ink-3">Nothing needs your attention right now.</p>
              </div>
            ) : (
              <ul className="divide-y divide-hairline">
                {visible.map((notification) => (
                  <li
                    key={notification.id}
                    className={cn(
                      'group relative px-4 py-3 transition-colors',
                      notification.isRead ? 'bg-surface' : 'bg-surface-2',
                    )}
                  >
                    <div className="flex items-start gap-2.5">
                      <span
                        className={cn(
                          'mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full',
                          SEVERITY_STYLES[notification.severity],
                        )}
                        aria-hidden
                      />
                      <div className="min-w-0 flex-1">
                        <p
                          className={cn(
                            'text-xs leading-snug',
                            notification.isRead ? 'text-ink-2' : 'font-medium text-ink',
                          )}
                        >
                          {notification.title}
                        </p>
                        {notification.body ? (
                          <p className="mt-0.5 text-xs text-ink-3">{notification.body}</p>
                        ) : null}
                        <div className="mt-1.5 flex items-center gap-2">
                          {notification.dueAt ? (
                            <span className="text-2xs text-ink-3 tabular-nums">
                              {formatDateTime(notification.dueAt)}
                            </span>
                          ) : null}
                          {notification.hackathonId ? (
                            <Link
                              href={`/hackathons/${notification.hackathonId}`}
                              onClick={() => setOpen(false)}
                              className="text-2xs text-accent hover:underline"
                            >
                              View
                            </Link>
                          ) : null}
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
                        {!notification.isRead ? (
                          <button
                            type="button"
                            aria-label={`Mark "${notification.title}" as read`}
                            onClick={() => void actions.markNotificationRead(notification.id, true)}
                            className="rounded p-1 text-ink-3 transition-colors hover:bg-surface-sunken hover:text-ink"
                          >
                            <CheckCheck className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
                          </button>
                        ) : null}
                        <button
                          type="button"
                          aria-label={`Dismiss "${notification.title}"`}
                          onClick={() => void actions.dismissNotification(notification.id)}
                          className="rounded p-1 text-ink-3 transition-colors hover:bg-surface-sunken hover:text-ink"
                        >
                          <X className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      ) : null}
    </div>
  )
}
