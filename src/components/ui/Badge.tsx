'use client'

import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

type Tone = 'neutral' | 'future' | 'ongoing' | 'completed' | 'urgent' | 'warn' | 'accent'

const TONES: Record<Tone, string> = {
  neutral: 'bg-surface-sunken text-ink-2 border-hairline',
  future: 'bg-future-soft text-future border-future/20',
  ongoing: 'bg-ongoing-soft text-ongoing border-ongoing/20',
  completed: 'bg-completed-soft text-completed border-completed/20',
  urgent: 'bg-urgent-soft text-urgent border-urgent/20',
  warn: 'bg-warn-soft text-warn border-warn/20',
  accent: 'bg-accent-soft text-accent-ink border-accent/20',
}

export function Badge({
  tone = 'neutral',
  children,
  className,
  icon,
}: {
  tone?: Tone
  children: ReactNode
  className?: string
  icon?: ReactNode
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-2xs font-medium',
        'whitespace-nowrap',
        TONES[tone],
        className,
      )}
    >
      {icon}
      {children}
    </span>
  )
}
