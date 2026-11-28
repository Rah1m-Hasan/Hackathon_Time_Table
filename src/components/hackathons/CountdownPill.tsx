'use client'

import { useApp } from '@/lib/store/useApp'
import { formatRemaining, msUntil, parseLocalDateTime } from '@/lib/domain/dates'
import { cn } from '@/lib/utils'

/**
 * A live countdown. It reads the shared tick from the app store, so a page
 * full of countdowns still runs a single timer.
 */
export function CountdownPill({
  date,
  time,
  prefix,
  className,
  urgentHours = 24,
}: {
  date: string | null
  time?: string | null
  prefix?: string
  className?: string
  urgentHours?: number
}) {
  const { now } = useApp()

  if (!date) return null

  const at = parseLocalDateTime(date, time ?? null)
  const remaining = msUntil(at, now)
  if (Number.isNaN(remaining)) return null

  const hours = remaining / 3_600_000
  const urgent = remaining >= 0 && hours <= urgentHours
  const passed = remaining < 0

  return (
    <span
      data-numeric
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-2xs font-medium tabular-nums',
        passed
          ? 'bg-surface-sunken text-ink-3'
          : urgent
            ? 'bg-urgent-soft text-urgent'
            : 'bg-surface-sunken text-ink-2',
        className,
      )}
    >
      {prefix ? <span className="text-ink-3">{prefix}</span> : null}
      {formatRemaining(remaining)}
    </span>
  )
}
