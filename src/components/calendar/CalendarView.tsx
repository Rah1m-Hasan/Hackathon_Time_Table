'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { ChevronLeft, ChevronRight, Flag } from 'lucide-react'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { EmptyState } from '@/components/ui/EmptyState'
import { useApp } from '@/lib/store/useApp'
import { resolveDeadlines, type Deadline } from '@/lib/domain/deadlines'
import { resolveStatus } from '@/lib/domain/status'
import {
  addDaysToDateOnly,
  monthGrid,
  monthLabel,
  partsOfDateOnly,
  weekGrid,
} from '@/lib/domain/calendar'
import { formatDate, formatTime, todayDateOnly } from '@/lib/domain/dates'
import type { Hackathon } from '@/lib/domain/types'
import { categorySwatch, deadlineAccent } from './category-colors'

type CalendarMode = 'month' | 'week'

interface SpanItem {
  kind: 'span'
  id: string
  hackathon: Hackathon
  label: string
  isStart: boolean
  isEnd: boolean
}

interface DeadlineItem {
  kind: 'deadline'
  id: string
  deadline: Deadline
}

type CalendarItem = SpanItem | DeadlineItem

export function CalendarView() {
  const { data, now } = useApp()
  const [mode, setMode] = useState<CalendarMode>('month')
  const [anchor, setAnchor] = useState(() => todayDateOnly())

  const active = useMemo(
    () => data.hackathons.filter((h) => !h.isArchived && !h.isDraft),
    [data.hackathons],
  )

  const deadlines = useMemo(
    () => resolveDeadlines(active, data.milestones, now),
    [active, data.milestones, now],
  )

  /** Every event that falls on a given calendar day. */
  const itemsByDate = useMemo(() => {
    const map = new Map<string, CalendarItem[]>()

    const push = (date: string, item: CalendarItem) => {
      const list = map.get(date) ?? []
      list.push(item)
      map.set(date, list)
    }

    for (const hackathon of active) {
      if (!hackathon.startDate) continue
      const end = hackathon.endDate ?? hackathon.startDate
      const total = daysBetween(hackathon.startDate, end)
      let cursor = hackathon.startDate
      for (let index = 0; index <= total; index += 1) {
        push(cursor, {
          kind: 'span',
          id: `span:${hackathon.id}:${cursor}`,
          hackathon,
          label: hackathon.title,
          isStart: index === 0,
          isEnd: index === total,
        })
        cursor = addDaysToDateOnly(cursor, 1)
      }
    }

    for (const deadline of deadlines) {
      push(deadline.date, { kind: 'deadline', id: deadline.id, deadline })
    }

    for (const list of map.values()) {
      list.sort((a, b) => {
        if (a.kind === 'span' && b.kind === 'deadline') return -1
        if (a.kind === 'deadline' && b.kind === 'span') return 1
        if (a.kind === 'deadline' && b.kind === 'deadline') {
          return a.deadline.at.localeCompare(b.deadline.at)
        }
        if (a.kind === 'span' && b.kind === 'span') {
          return a.label.localeCompare(b.label)
        }
        return 0
      })
    }

    return map
  }, [active, deadlines])

  const { year, month } = partsOfDateOnly(anchor)
  const today = todayDateOnly()

  const shift = (delta: number) => {
    if (mode === 'month') {
      const next = new Date(Date.UTC(year, month - 1 + delta, 1))
      setAnchor(
        `${next.getUTCFullYear()}-${String(next.getUTCMonth() + 1).padStart(2, '0')}-01`,
      )
    } else {
      setAnchor(addDaysToDateOnly(anchor, delta * 7))
    }
  }

  const grid = mode === 'month' ? monthGrid(year, month) : weekGrid(anchor)

  return (
    <div className="mx-auto max-w-[1400px] space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Calendar</h1>
          <p className="mt-1 text-sm text-ink-3">
            {active.length} tracked · {deadlines.length} deadlines
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <SegmentedControl
            options={[
              { value: 'month', label: 'Month' },
              { value: 'week', label: 'Week' },
            ]}
            value={mode}
            onChange={setMode}
            ariaLabel="Calendar view"
          />
          <div className="flex items-center gap-1">
            <Button size="sm" variant="secondary" onClick={() => shift(-1)} aria-label="Previous">
              <ChevronLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden />
            </Button>
            <Button size="sm" variant="secondary" onClick={() => setAnchor(today)}>
              Today
            </Button>
            <Button size="sm" variant="secondary" onClick={() => shift(1)} aria-label="Next">
              <ChevronRight className="h-4 w-4" strokeWidth={1.75} aria-hidden />
            </Button>
          </div>
        </div>
      </header>

      <Card>
        <CardHeader
          title={
            mode === 'month'
              ? monthLabel(year, month)
              : `${formatDate(grid[0])} – ${formatDate(grid[6])}`
          }
          description="Bars are events, diamonds are deadlines."
          action={
            <div className="hidden flex-wrap items-center gap-3 sm:flex">
              <LegendItem className="bg-future" label="Event" />
              <LegendItem className="bg-urgent" label="Deadline" />
            </div>
          }
        />
        <CardBody>
          <div className="overflow-hidden rounded-control border border-hairline">
            <div className="grid grid-cols-7 border-b border-hairline bg-surface-sunken">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                <div
                  key={day}
                  className="px-2 py-1.5 text-center text-2xs font-medium uppercase tracking-wide text-ink-3"
                >
                  <span className="sm:hidden">{day.slice(0, 1)}</span>
                  <span className="hidden sm:inline">{day}</span>
                </div>
              ))}
            </div>

            <div
              className={
                mode === 'month'
                  ? 'grid grid-cols-7 grid-rows-6'
                  : 'grid grid-cols-7 auto-rows-fr'
              }
            >
              {grid.map((date) => {
                const items = itemsByDate.get(date) ?? []
                const outside = mode === 'month' && partsOfDateOnly(date).month !== month
                const isToday = date === today
                return (
                  <div
                    key={date}
                    className={
                      outside
                        ? 'min-h-[92px] border-b border-r border-hairline bg-surface-2 p-1.5 last:border-r-0'
                        : 'min-h-[92px] border-b border-r border-hairline p-1.5 last:border-r-0'
                    }
                  >
                    <div className="flex items-center justify-between">
                      <span
                        data-numeric
                        className={
                          isToday
                            ? 'inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-2xs font-semibold text-white'
                            : outside
                              ? 'text-2xs text-ink-3'
                              : 'text-2xs font-medium text-ink-2'
                        }
                      >
                        {partsOfDateOnly(date).day}
                      </span>
                      {items.length > 2 ? (
                        <span className="text-2xs text-ink-3">{items.length}</span>
                      ) : null}
                    </div>

                    <div className="mt-1 space-y-1">
                      {items.slice(0, 3).map((item) =>
                        item.kind === 'span' ? (
                          <Link
                            key={item.id}
                            href={`/hackathons/${item.hackathon.id}`}
                            className="block truncate rounded-[5px] border border-l-2 bg-surface-sunken px-1.5 py-0.5 text-2xs font-medium text-ink-2 transition-colors hover:bg-accent-soft hover:text-accent-ink"
                            style={{
                              borderLeftColor: categorySwatch(item.hackathon.category).color,
                            }}
                          >
                            {item.label}
                          </Link>
                        ) : (
                          <Link
                            key={item.id}
                            href={`/hackathons/${item.deadline.hackathonId}`}
                            title={`${item.deadline.title} · ${item.deadline.hackathonTitle}`}
                            className={`block truncate rounded-[5px] border border-l-2 bg-surface px-1.5 py-0.5 text-2xs font-medium text-ink transition-colors hover:bg-accent-soft ${deadlineAccent(item.deadline.kind)}`}
                          >
                            <span className="inline-flex items-center gap-1">
                              <Flag
                                className="h-2.5 w-2.5 shrink-0 text-urgent"
                                strokeWidth={2}
                                aria-hidden
                              />
                              {item.deadline.title}
                            </span>
                          </Link>
                        ),
                      )}
                      {items.length > 3 ? (
                        <p className="px-1 text-2xs text-ink-3">
                          +{items.length - 3} more
                        </p>
                      ) : null}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          <p className="mt-3 text-xs text-ink-3">
            Deadlines are marked with a flag; event bars are clickable and open
            the hackathon.
          </p>
        </CardBody>
      </Card>

      {active.length === 0 ? (
        <EmptyState
          icon={<Flag className="h-5 w-5" strokeWidth={1.75} aria-hidden />}
          title="Nothing to show yet"
          description="Add a hackathon with dates and its deadlines will appear here."
        />
      ) : null}
    </div>
  )
}

function daysBetween(start: string, end: string): number {
  let count = 0
  let cursor = start
  // Guard against a runaway loop if the dates are malformed.
  for (let index = 0; index < 400; index += 1) {
    if (cursor === end) return count
    cursor = addDaysToDateOnly(cursor, 1)
    count += 1
  }
  return count
}

function LegendItem({ className, label }: { className: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-2xs text-ink-3">
      <span className={`h-2 w-2 rounded-full ${className}`} aria-hidden />
      {label}
    </span>
  )
}
