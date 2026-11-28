'use client'

import { useMemo } from 'react'
import Link from 'next/link'
import {
  AlertTriangle,
  ArrowUpRight,
  BellRing,
  CalendarClock,
  Flag,
  ListTodo,
  Plus,
  Sparkles,
  Timer,
  Trophy,
  X,
} from 'lucide-react'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { EmptyState } from '@/components/ui/EmptyState'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { useApp } from '@/lib/store/useApp'
import { useHackathonForm } from '@/components/hackathons/HackathonFormProvider'
import { computeStats, nextUpcoming, recentlyAdded } from '@/lib/domain/stats'
import { resolveDeadlines, nextDeadline } from '@/lib/domain/deadlines'
import { resolveStatus, preparationProgress } from '@/lib/domain/status'
import {
  formatDate,
  formatDateTime,
  formatLongDate,
  formatRelativePhrase,
  msUntil,
  todayDateOnly,
} from '@/lib/domain/dates'
import { sortTasks } from '@/lib/domain/sort'
import { DemoBadge } from '@/components/hackathons/badges'
import type { Hackathon, Task } from '@/lib/domain/types'

export function DashboardView() {
  const { data, now, actions } = useApp()
  const { openCreate } = useHackathonForm()

  const active = useMemo(
    () => data.hackathons.filter((h) => !h.isArchived && !h.isDraft),
    [data.hackathons],
  )

  const stats = useMemo(() => computeStats(active, now), [active, now])
  const next = useMemo(() => nextUpcoming(active, now), [active, now])
  const recent = useMemo(() => recentlyAdded(active, 4), [active])

  const deadlines = useMemo(
    () => resolveDeadlines(active, data.milestones, now),
    [active, data.milestones, now],
  )
  const nearest = useMemo(() => nextDeadline(deadlines, now), [deadlines, now])

  const ongoing = useMemo(
    () => active.filter((h) => resolveStatus(h, now) === 'ongoing'),
    [active, now],
  )

  const timeline = useMemo(
    () =>
      deadlines
        .filter((deadline) => new Date(deadline.at).getTime() >= now.getTime())
        .slice(0, 6),
    [deadlines, now],
  )

  const quickTasks = useMemo(() => {
    const open = data.tasks.filter(
      (task) => task.status !== 'completed' && task.status !== 'blocked',
    )
    return sortTasks(open).slice(0, 6)
  }, [data.tasks])

  const demoCount = active.filter((h) => h.isDemo).length

  const cards = [
    { label: 'Total Hackathons', value: stats.total, icon: Timer, tone: 'text-ink' },
    { label: 'Upcoming', value: stats.upcoming, icon: CalendarClock, tone: 'text-future' },
    { label: 'Ongoing', value: stats.ongoing, icon: Sparkles, tone: 'text-ongoing' },
    { label: 'Completed', value: stats.completed, icon: Flag, tone: 'text-completed' },
    { label: 'Total Wins', value: stats.totalWins, icon: Trophy, tone: 'text-completed' },
    { label: 'Finalist Positions', value: stats.totalFinalists, icon: Trophy, tone: 'text-accent' },
  ]

  return (
    <div className="mx-auto max-w-[1400px] space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">
            {greeting(now)} — here is your command center
          </h1>
          <p className="mt-1 text-sm text-ink-3" data-numeric>
            {formatLongDate(todayDateOnly(now))}
          </p>
        </div>
        <Button variant="primary" onClick={() => openCreate()}>
          <Plus className="h-4 w-4" strokeWidth={1.75} aria-hidden />
          Add Hackathon
        </Button>
      </header>

      {demoCount > 0 && !data.settings.demoBannerDismissed ? (
        <div className="flex flex-wrap items-start gap-3 rounded-card border border-dashed border-hairline-strong bg-surface px-4 py-3">
          <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-accent" strokeWidth={1.75} aria-hidden />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-ink">
              {demoCount} of these records are sample data
            </p>
            <p className="mt-0.5 text-xs text-ink-3">
              They are fictional events, marked with a “Sample” badge, so you can
              see how the app works before adding your own. Clear them any time
              from Settings → Data.
            </p>
          </div>
          <button
            type="button"
            aria-label="Dismiss the sample data notice"
            onClick={() => void actions.saveSettings({ demoBannerDismissed: true })}
            className="shrink-0 rounded-control p-1 text-ink-3 transition-colors hover:bg-surface-sunken hover:text-ink"
          >
            <X className="h-4 w-4" strokeWidth={1.75} aria-hidden />
          </button>
        </div>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {cards.map((card) => {
          const Icon = card.icon
          return (
            <Card key={card.label}>
              <CardBody>
                <div className="flex items-center justify-between">
                  <p className="text-2xs font-medium uppercase tracking-wide text-ink-3">
                    {card.label}
                  </p>
                  <Icon className={`h-4 w-4 ${card.tone}`} strokeWidth={1.75} aria-hidden />
                </div>
                <p className="mt-1.5 text-2xl font-semibold tabular-nums" data-numeric>
                  {card.value}
                </p>
              </CardBody>
            </Card>
          )
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader
            title="Next upcoming"
            action={
              <Link
                href="/hackathons?tab=future"
                className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline"
              >
                View all
                <ArrowUpRight className="h-3 w-3" strokeWidth={1.75} aria-hidden />
              </Link>
            }
          />
          <CardBody>
            {next ? (
              <NextUpCard hackathon={next} now={now} />
            ) : (
              <EmptyState
                icon={<Timer className="h-5 w-5" strokeWidth={1.75} aria-hidden />}
                title="Nothing scheduled"
                description="Add a hackathon with a start date to see it here."
                action={
                  <Button size="sm" variant="primary" onClick={() => openCreate()}>
                    Add a hackathon
                  </Button>
                }
              />
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title="Nearest deadline"
            action={
              <Link
                href="/deadlines"
                className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline"
              >
                All deadlines
                <ArrowUpRight className="h-3 w-3" strokeWidth={1.75} aria-hidden />
              </Link>
            }
          />
          <CardBody>
            {nearest ? (
              <div>
                <p className="text-sm font-medium text-ink">{nearest.title}</p>
                <p className="mt-0.5 text-xs text-ink-3">
                  <Link
                    href={`/hackathons/${nearest.hackathonId}`}
                    className="hover:text-accent hover:underline"
                  >
                    {nearest.hackathonTitle}
                  </Link>
                </p>
                <p className="mt-3 text-2xl font-semibold tabular-nums" data-numeric>
                  Due {formatRelativePhrase(nearest.date, now)}
                </p>
                <p className="mt-0.5 text-xs text-ink-3" data-numeric>
                  {formatDate(nearest.date)}
                </p>
                {msUntil(nearest.at, now) <= 24 * 3_600_000 ? (
                  <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-urgent-soft px-2 py-0.5 text-2xs font-medium text-urgent">
                    <AlertTriangle className="h-3 w-3" strokeWidth={2} aria-hidden />
                    Within 24 hours
                  </p>
                ) : null}
              </div>
            ) : (
              <EmptyState
                icon={<BellRing className="h-5 w-5" strokeWidth={1.75} aria-hidden />}
                title="No upcoming deadlines"
                description="Deadlines appear here as soon as a hackathon has dates."
              />
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title="Recently added"
            action={
              <Link
                href="/hackathons?tab=all"
                className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline"
              >
                View all
                <ArrowUpRight className="h-3 w-3" strokeWidth={1.75} aria-hidden />
              </Link>
            }
          />
          <CardBody>
            {recent.length === 0 ? (
              <p className="text-sm text-ink-3">Nothing added yet.</p>
            ) : (
              <ul className="space-y-2.5">
                {recent.map((hackathon) => (
                  <li key={hackathon.id} className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Link
                        href={`/hackathons/${hackathon.id}`}
                        className="block truncate text-sm font-medium text-ink hover:text-accent hover:underline"
                      >
                        {hackathon.title}
                      </Link>
                      <p className="truncate text-xs text-ink-3">
                        {hackathon.organizer ?? 'No organizer'}
                      </p>
                    </div>
                    {hackathon.isDemo ? <DemoBadge /> : null}
                  </li>
                ))}
              </ul>
            )}
          </CardBody>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader
            title="Ongoing right now"
            description="Events in progress, with how far along they are."
            action={
              <Link
                href="/hackathons?tab=ongoing"
                className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline"
              >
                View all
                <ArrowUpRight className="h-3 w-3" strokeWidth={1.75} aria-hidden />
              </Link>
            }
          />
          <CardBody>
            {ongoing.length === 0 ? (
              <EmptyState
                icon={<Sparkles className="h-5 w-5" strokeWidth={1.75} aria-hidden />}
                title="Nothing running"
                description="Hackathons you are in the middle of show up here."
              />
            ) : (
              <ul className="space-y-4">
                {ongoing.map((hackathon) => {
                  const tasks = data.tasks.filter((t) => t.hackathonId === hackathon.id)
                  const prep = preparationProgress(tasks)
                  return (
                    <li key={hackathon.id}>
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <Link
                          href={`/hackathons/${hackathon.id}`}
                          className="text-sm font-medium text-ink hover:text-accent hover:underline"
                        >
                          {hackathon.title}
                        </Link>
                        <span className="text-xs text-ink-3" data-numeric>
                          {hackathon.endDate ? `ends ${formatDate(hackathon.endDate)}` : ''}
                        </span>
                      </div>
                      <div className="mt-2 flex items-center gap-3">
                        <ProgressBar value={prep} tone="ongoing" className="flex-1" />
                        <span className="w-10 text-right text-2xs tabular-nums text-ink-3" data-numeric>
                          {prep}%
                        </span>
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title="Upcoming events"
            action={
              <Link
                href="/calendar"
                className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline"
              >
                Calendar
                <ArrowUpRight className="h-3 w-3" strokeWidth={1.75} aria-hidden />
              </Link>
            }
          />
          <CardBody>
            {timeline.length === 0 ? (
              <p className="text-sm text-ink-3">No upcoming milestones.</p>
            ) : (
              <ol className="space-y-2.5">
                {timeline.map((deadline) => (
                  <li key={deadline.id} className="flex items-start gap-2.5">
                    <span
                      className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                      aria-hidden
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm text-ink">{deadline.title}</p>
                      <p className="truncate text-xs text-ink-3">
                        {deadline.hackathonTitle} ·{' '}
                        <span data-numeric>{formatDate(deadline.date)}</span>
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </CardBody>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader
            title="Quick preparation tasks"
            description="The next things to get done."
            action={
              <Link
                href="/tasks"
                className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline"
              >
                Task manager
                <ArrowUpRight className="h-3 w-3" strokeWidth={1.75} aria-hidden />
              </Link>
            }
          />
          <CardBody>
            {quickTasks.length === 0 ? (
              <EmptyState
                icon={<ListTodo className="h-5 w-5" strokeWidth={1.75} aria-hidden />}
                title="Nothing to prepare"
                description="Add tasks to a hackathon and they will show up here."
              />
            ) : (
              <ul className="divide-y divide-hairline">
                {quickTasks.map((task) => (
                  <li key={task.id} className="flex items-start gap-3 py-2.5 first:pt-0 last:pb-0">
                    <button
                      type="button"
                      aria-label={`Complete "${task.title}"`}
                      onClick={() =>
                        void actions.updateTask(task.id, { status: 'completed' })
                      }
                      className="mt-0.5 shrink-0 rounded-[5px] border border-hairline-strong p-0.5 text-ink-3 transition-colors hover:border-ongoing hover:text-ongoing"
                    >
                      <svg viewBox="0 0 16 16" className="h-3 w-3" aria-hidden>
                        <path
                          d="M3.5 8.5l3 3 6-6"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </button>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm text-ink">{task.title}</p>
                      <p className="truncate text-xs text-ink-3">
                        {hackathonTitle(data.hackathons, task)}
                        {task.dueDate ? ` · due ${formatDateTime(task.dueDate)}` : ''}
                      </p>
                    </div>
                    {task.priority === 'high' ? <Badge tone="urgent">High</Badge> : null}
                  </li>
                ))}
              </ul>
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  )
}

function NextUpCard({ hackathon, now }: { hackathon: Hackathon; now: Date }) {
  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone="future">Starts {formatRelativePhrase(hackathon.startDate!, now)}</Badge>
        {hackathon.isDemo ? <DemoBadge /> : null}
      </div>
      <Link
        href={`/hackathons/${hackathon.id}`}
        className="mt-2 block text-sm font-semibold text-ink hover:text-accent hover:underline"
      >
        {hackathon.title}
      </Link>
      <p className="mt-0.5 text-xs text-ink-3">{hackathon.organizer ?? 'No organizer'}</p>

      <dl className="mt-4 space-y-2 border-t border-hairline pt-3 text-xs">
        <div className="flex items-center justify-between">
          <dt className="text-ink-3">Starts</dt>
          <dd className="font-medium text-ink" data-numeric>
            {formatDate(hackathon.startDate)}
          </dd>
        </div>
        <div className="flex items-center justify-between">
          <dt className="text-ink-3">Ends</dt>
          <dd className="font-medium text-ink" data-numeric>
            {formatDate(hackathon.endDate)}
          </dd>
        </div>
        <div className="flex items-center justify-between">
          <dt className="text-ink-3">Registration closes</dt>
          <dd className="font-medium text-ink" data-numeric>
            {formatDate(hackathon.registrationDeadline)}
          </dd>
        </div>
      </dl>
    </div>
  )
}

function hackathonTitle(hackathons: Hackathon[], task: Task): string {
  if (!task.hackathonId) return 'General task'
  return hackathons.find((h) => h.id === task.hackathonId)?.title ?? 'Unknown hackathon'
}

function greeting(now: Date): string {
  const hour = now.getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}
