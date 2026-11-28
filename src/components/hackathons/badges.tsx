'use client'

import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/Badge'
import {
  MODE_LABELS,
  PRIORITY_LABELS,
  RESULT_LABELS,
  STAGE_LABELS,
  type CompetitionMode,
  type HackathonStage,
  type HackathonStatus,
  type Priority,
  type Result,
} from '@/lib/domain/types'

const STATUS_TONES: Record<HackathonStatus, 'future' | 'ongoing' | 'completed'> = {
  future: 'future',
  ongoing: 'ongoing',
  completed: 'completed',
}

const STATUS_LABELS: Record<HackathonStatus, string> = {
  future: 'Future',
  ongoing: 'Ongoing',
  completed: 'Completed',
}

export function StatusBadge({
  status,
  className,
}: {
  status: HackathonStatus
  className?: string
}) {
  return (
    <Badge tone={STATUS_TONES[status]} className={className}>
      {STATUS_LABELS[status]}
    </Badge>
  )
}

const PRIORITY_TONES: Record<Priority, 'neutral' | 'warn' | 'urgent'> = {
  low: 'neutral',
  medium: 'warn',
  high: 'urgent',
}

export function PriorityBadge({ priority }: { priority: Priority }) {
  return (
    <Badge tone={PRIORITY_TONES[priority]}>
      {PRIORITY_LABELS[priority]} priority
    </Badge>
  )
}

export function ModeBadge({ mode }: { mode: CompetitionMode | null }) {
  if (!mode) return null
  return <Badge tone="neutral">{MODE_LABELS[mode]}</Badge>
}

export function StageBadge({ stage }: { stage: HackathonStage }) {
  return <Badge tone="accent">{STAGE_LABELS[stage]}</Badge>
}

const RESULT_TONES: Record<Result, 'completed' | 'neutral' | 'urgent' | 'warn' | 'accent'> = {
  winner: 'completed',
  first_runner_up: 'warn',
  second_runner_up: 'warn',
  finalist: 'accent',
  participant: 'neutral',
  did_not_qualify: 'neutral',
  disqualified: 'urgent',
  custom: 'neutral',
}

export function ResultBadge({ result }: { result: Result | null }) {
  if (!result) return null
  return <Badge tone={RESULT_TONES[result]}>{RESULT_LABELS[result]}</Badge>
}

/** A small "Sample" marker so demo data is never mistaken for real records. */
export function DemoBadge({ className }: { className?: string }) {
  return (
    <Badge tone="neutral" className={cn('border-dashed', className)}>
      Sample
    </Badge>
  )
}
