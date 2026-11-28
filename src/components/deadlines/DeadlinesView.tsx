'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { AlertTriangle, BellRing, CheckCircle2, Clock, Flag } from 'lucide-react'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { EmptyState } from '@/components/ui/EmptyState'
import { useApp } from '@/lib/store/useApp'
import { markOverdue, resolveDeadlines, type Deadline } from '@/lib/domain/deadlines'
import { daysUntil, formatDate, formatTime, msUntil } from '@/lib/domain/dates'
import type { DeadlineFilter } from '@/lib/domain/filters'

const FILTERS: { value: DeadlineFilter; label: string }[] = [
  { value: 'today', label: 'Today' },
  { value: 'tomorrow', label: 'Tomorrow' },
  { value: 'this_week', label: 'Next 7 days' },
  { value: 'this_month', label: 'This month' },
  { value: 'overdue', label: 'Overdue' },
  { value: 'completed', label: 'Completed' },
]

export function DeadlinesView() {
  const { data, now } = useApp()
  const [filters, setFilters] = useState<DeadlineFilter[]>([])

  const active = useMemo(
    () => data.hackathons.filter((h) => !h.isArchived && !h.isDraft),
    [data.hackathons],
  )

  const deadlines = useMemo(
    () => resolveDeadlines(active, data.milestones, now),
    [active, data.milestones, now],
  )

  // A deadline that has passed is "overdue" only when nothing is still open
  // against it, so the Overdue and Completed filters stay distinct.
  const flagged = useMemo(
    () => markOverdue(deadlines, data.tasks),
    [deadlines, data.tasks],
  )

  const upcoming = useMemo(
    () => flagged.filter((deadline) => new Date(deadline.at).getTime() >= now.getTime()),
    [flagged, now],
  )

  const visible = useMemo(() => {
    if (filters.length === 0) return upcoming

    return flagged.filter((deadline) => {
      const at = new Date(deadline.at).getTime()
      const passed = at < now.getTime()
      const delta = daysUntil(deadline.date, now)

      return filters.every((filter) => {
        switch (filter) {
          case 'today':
            return !passed && delta === 0
          case 'tomorrow':
            return !passed && delta === 1
          case 'this_week':
            return !passed && delta >= 0 && delta < 7
          case 'this_month':
            return !passed && deadline.date.startsWith(todayStamp(now))
          case 'overdue':
            return passed && deadline.overdue
          case 'completed':
            return passed
          default:
            return true
        }
      })
    })
  }, [flagged, filters, now])

  const toggle = (filter: DeadlineFilter) =>
    setFilters((current) =>
      current.includes(filter)
        ? current.filter((value) => value !== filter)
        : [...current, filter],
    )

  const counts = {
    today: upcoming.filter((d) => daysUntil(d.date, now) === 0).length,
    tomorrow: upcoming.filter((d) => daysUntil(d.date, now) === 1).length,
    overdue: flagged.filter(
      (d) => new Date(d.at).getTime() < now.getTime() && d.overdue,
    ).length,
  }

  return (
    <div className="mx-auto max-w-[1400px] space-y-5">
      <header>
        <h1 className="text-xl font-semibold tracking-tight">Important Deadlines</h1>
        <p className="mt-1 text-sm text-ink-3">
          Every deadline across every hackathon, in one chronological list.
        </p>
      </header>

      <Card>
        <CardHeader
          title="Filters"
          action={
            filters.length > 0 ? (
              <button
                type="button"
                onClick={() => setFilters([])}
                className="text-xs font-medium text-accent hover:underline"
              >
                Clear filters
              </button>
            ) : null
          }
        />
        <CardBody>
          <div className="flex flex-wrap gap-2">
            {FILTERS.map((filter) => {
              const active_ = filters.includes(filter.value)
              const count = counts[filter.value as keyof typeof counts]
              return (
                <button
                  key={filter.value}
                  type="button"
                  onClick={() => toggle(filter.value)}
                  aria-pressed={active_}
                  className={
                    active_
                      ? 'inline-flex items-center gap-1.5 rounded-full border border-accent bg-accent-soft px-3 py-1 text-xs font-medium text-accent-ink transition-colors'
                      : 'inline-flex items-center gap-1.5 rounded-full border border-hairline bg-surface px-3 py-1 text-xs font-medium text-ink-2 transition-colors hover:bg-surface-sunken hover:text-ink'
                  }
                >
                  {filter.label}
                  {count !== undefined ? (
                    <span className="text-ink-3" data-numeric>
                      {count}
                    </span>
                  ) : null}
                </button>
              )
            })}
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader
          title={filters.length === 0 ? 'Next up' : 'Matching deadlines'}
          description={`${visible.length} deadline${visible.length === 1 ? '' : 's'}`}
        />
        <CardBody>
          {visible.length === 0 ? (
            <EmptyState
              icon={<BellRing className="h-5 w-5" strokeWidth={1.75} aria-hidden />}
              title={filters.length === 0 ? 'No upcoming deadlines' : 'Nothing matches'}
              description={
                filters.length === 0
                  ? 'Deadlines appear here as soon as a hackathon has dates on it.'
                  : 'Try a wider filter to see more of the list.'
              }
              action={
                filters.length > 0 ? (
                  <button
                    type="button"
                    onClick={() => setFilters([])}
                    className="text-xs font-medium text-accent hover:underline"
                  >
                    Clear filters
                  </button>
                ) : null
              }
            />
          ) : (
            <ul className="divide-y divide-hairline">
              {visible.map((deadline) => (
                <DeadlineRow key={deadline.id} deadline={deadline} now={now} />
              ))}
            </ul>
          )}
        </CardBody>
      </Card>
    </div>
  )
}

function DeadlineRow({ deadline, now }: { deadline: Deadline; now: Date }) {
  const remaining = msUntil(deadline.at, now)
  const passed = remaining < 0
  const urgent = !passed && remaining <= 24 * 3_600_000

  return (
    <li className="flex flex-wrap items-start gap-3 py-3 first:pt-0 last:pb-0">
      <span
        className={
          passed
            ? 'mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-surface-sunken text-ink-3'
            : urgent
              ? 'mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-urgent-soft text-urgent'
              : 'mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-future-soft text-future'
        }
        aria-hidden
      >
        {passed ? (
          <CheckCircle2 className="h-4 w-4" strokeWidth={1.75} />
        ) : urgent ? (
          <AlertTriangle className="h-4 w-4" strokeWidth={1.75} />
        ) : (
          <Flag className="h-4 w-4" strokeWidth={1.75} />
        )}
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm font-medium text-ink">{deadline.title}</p>
          {deadline.priority === 'high' ? (
            <Badge tone="urgent">High priority</Badge>
          ) : null}
          {urgent ? <Badge tone="urgent">Within 24 hours</Badge> : null}
          {passed ? <Badge tone="neutral">Passed</Badge> : null}
          {deadline.source === 'milestone' ? (
            <Badge tone="neutral">Custom</Badge>
          ) : null}
        </div>

        <p className="mt-0.5 text-xs text-ink-3">
          <Link
            href={`/hackathons/${deadline.hackathonId}`}
            className="font-medium text-ink-2 hover:text-accent hover:underline"
          >
            {deadline.hackathonTitle}
          </Link>
          <span className="mx-1.5" aria-hidden>
            ·
          </span>
          <span data-numeric>
            {formatDate(deadline.date)}
            {deadline.hasTime ? ` · ${formatTime(deadline.at)}` : ''}
          </span>
        </p>
      </div>

      <div className="shrink-0 text-right">
        <p
          className={
            passed
              ? 'text-xs font-medium text-ink-3'
              : urgent
                ? 'text-xs font-semibold text-urgent'
                : 'text-xs font-medium text-ink-2'
          }
          data-numeric
        >
          {passed ? 'Passed' : remainingLabel(remaining)}
        </p>
        <p className="mt-0.5 inline-flex items-center gap-1 text-2xs text-ink-3">
          <Clock className="h-3 w-3" strokeWidth={1.75} aria-hidden />
          {deadline.source === 'milestone' ? 'Milestone' : 'Deadline'}
        </p>
      </div>
    </li>
  )
}

function remainingLabel(ms: number): string {
  const minutes = Math.floor(ms / 60_000)
  if (minutes < 60) return `${minutes} min left`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ${minutes % 60}m left`
  const days = Math.floor(hours / 24)
  return `${days}d ${hours % 24}h left`
}

function todayStamp(now: Date): string {
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  return `${year}-${month}`
}
