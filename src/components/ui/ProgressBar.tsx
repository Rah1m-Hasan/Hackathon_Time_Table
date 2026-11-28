'use client'

import { cn } from '@/lib/utils'

export function ProgressBar({
  value,
  tone = 'accent',
  className,
  label,
}: {
  value: number
  tone?: 'accent' | 'ongoing' | 'completed' | 'urgent' | 'future'
  className?: string
  label?: string
}) {
  const clamped = Math.min(100, Math.max(0, Math.round(value)))
  const tones = {
    accent: 'bg-accent',
    ongoing: 'bg-ongoing',
    completed: 'bg-completed',
    urgent: 'bg-urgent',
    future: 'bg-future',
  }

  return (
    <div
      className={cn('h-1.5 w-full overflow-hidden rounded-full bg-surface-sunken', className)}
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
    >
      <div
        className={cn('h-full rounded-full transition-[width] duration-300', tones[tone])}
        style={{ width: `${clamped}%` }}
      />
    </div>
  )
}
