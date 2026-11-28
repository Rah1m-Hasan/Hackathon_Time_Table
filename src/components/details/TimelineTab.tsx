'use client'

import { useMemo, useState } from 'react'
import {
  AlertTriangle,
  Check,
  Circle,
  Clock,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { EmptyState } from '@/components/ui/EmptyState'
import { IconButton } from '@/components/ui/IconButton'
import { useToast } from '@/components/ui/Toast'
import { useApp } from '@/lib/store/useApp'
import { resolveDeadlines } from '@/lib/domain/deadlines'
import { formatDate, formatTime } from '@/lib/domain/dates'
import type { Hackathon, Milestone } from '@/lib/domain/types'
import {
  MilestoneFormModal,
  type MilestoneFormValues,
} from '@/components/forms/MilestoneFormModal'

export function TimelineTab({
  hackathon,
  milestones,
}: {
  hackathon: Hackathon
  milestones: Milestone[]
}) {
  const { data, actions, now } = useApp()
  const toast = useToast()
  const [editing, setEditing] = useState<Milestone | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const timeline = useMemo(
    () =>
      resolveDeadlines([hackathon], data.milestones, now).filter(
        (deadline) => deadline.hackathonId === hackathon.id,
      ),
    [hackathon, data.milestones, now],
  )

  const openCreate = () => {
    setEditing(null)
    setFormError(null)
    setFormOpen(true)
  }

  const openEdit = (milestone: Milestone) => {
    setEditing(milestone)
    setFormError(null)
    setFormOpen(true)
  }

  const handleSubmit = async (values: MilestoneFormValues) => {
    setBusy(true)
    setFormError(null)
    try {
      const payload = {
        hackathonId: hackathon.id,
        title: values.title,
        date: values.date,
        time: values.time === '' ? null : values.time,
        description: values.description,
        link: values.link,
        priority: values.priority,
      }
      if (editing) {
        await actions.updateMilestone(editing.id, payload)
        toast.success('Milestone updated', values.title)
      } else {
        await actions.createMilestone(payload)
        toast.success('Milestone added', values.title)
      }
      setFormOpen(false)
    } catch (cause) {
      setFormError(cause instanceof Error ? cause.message : 'Could not save the milestone')
    } finally {
      setBusy(false)
    }
  }

  const remove = async (milestone: Milestone) => {
    if (!window.confirm(`Delete the milestone "${milestone.title}"?`)) return
    try {
      await actions.deleteMilestone(milestone.id)
      toast.success('Milestone deleted')
    } catch (cause) {
      toast.error(
        'Could not delete the milestone',
        cause instanceof Error ? cause.message : undefined,
      )
    }
  }

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <Card className="lg:col-span-2">
        <CardHeader
          title="Event timeline"
          description="Every named deadline and custom milestone, in order."
          action={
            <Button size="sm" onClick={openCreate}>
              <Plus className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
              Milestone
            </Button>
          }
        />
        <CardBody>
          {timeline.length === 0 ? (
            <EmptyState
              icon={<Clock className="h-5 w-5" strokeWidth={1.75} aria-hidden />}
              title="No dates yet"
              description="Add a start and end date, or create a custom milestone."
            />
          ) : (
            <ol className="relative space-y-0">
              {timeline.map((deadline, index) => {
                const upcoming = new Date(deadline.at).getTime() >= now.getTime()
                const urgent =
                  upcoming &&
                  new Date(deadline.at).getTime() - now.getTime() <= 24 * 3_600_000
                return (
                  <li key={deadline.id} className="relative flex gap-3 pb-5 last:pb-0">
                    {index < timeline.length - 1 ? (
                      <span
                        className="absolute top-6 left-[11px] h-[calc(100%-12px)] w-px bg-hairline"
                        aria-hidden
                      />
                    ) : null}

                    <span
                      className={
                        upcoming
                          ? 'relative z-10 mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-surface bg-surface shadow-[var(--shadow-card)] ' +
                            (urgent ? 'text-urgent' : 'text-future')
                          : 'relative z-10 mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-surface bg-surface shadow-[var(--shadow-card)] text-ongoing'
                      }
                      aria-hidden
                    >
                      {upcoming ? (
                        urgent ? (
                          <AlertTriangle className="h-3.5 w-3.5" strokeWidth={2} />
                        ) : (
                          <Circle className="h-2.5 w-2.5 fill-current" strokeWidth={0} />
                        )
                      ) : (
                        <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                      )}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p
                          className={
                            upcoming
                              ? 'text-sm font-medium text-ink'
                              : 'text-sm font-medium text-ink-3'
                          }
                        >
                          {deadline.title}
                        </p>
                        {deadline.priority === 'high' ? (
                          <Badge tone="urgent">High priority</Badge>
                        ) : null}
                        {urgent ? <Badge tone="urgent">Within 24h</Badge> : null}
                        {!upcoming ? <Badge tone="neutral">Passed</Badge> : null}
                      </div>
                      <p className="mt-0.5 text-xs text-ink-3" data-numeric>
                        {formatDate(deadline.date)}
                        {deadline.hasTime ? ` · ${formatTime(deadline.at)}` : ''}
                        {deadline.source === 'milestone' ? ' · custom milestone' : ''}
                      </p>
                      {deadline.link ? (
                        <a
                          href={deadline.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-1 inline-block text-xs font-medium text-accent hover:underline"
                        >
                          Open link
                        </a>
                      ) : null}
                    </div>
                  </li>
                )
              })}
            </ol>
          )}
        </CardBody>
      </Card>

      <Card>
        <CardHeader
          title="Custom milestones"
          description={`${milestones.length} added`}
          action={
            <Button size="sm" variant="secondary" onClick={openCreate}>
              <Plus className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
              Add
            </Button>
          }
        />
        <CardBody>
          {milestones.length === 0 ? (
            <p className="text-sm text-ink-3">
              No custom milestones yet. Use them for rehearsals, reviews and
              internal checkpoints.
            </p>
          ) : (
            <ul className="space-y-2">
              {milestones.map((milestone) => (
                <li
                  key={milestone.id}
                  className="rounded-control border border-hairline p-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-ink">{milestone.title}</p>
                      <p className="mt-0.5 text-xs text-ink-3" data-numeric>
                        {formatDate(milestone.date)}
                        {milestone.time ? ` · ${milestone.time}` : ''}
                      </p>
                    </div>
                    <div className="flex shrink-0 gap-1">
                      <IconButton
                        label="Edit milestone"
                        size="sm"
                        onClick={() => openEdit(milestone)}
                      >
                        <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
                      </IconButton>
                      <IconButton
                        label="Delete milestone"
                        size="sm"
                        tone="danger"
                        onClick={() => void remove(milestone)}
                      >
                        <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
                      </IconButton>
                    </div>
                  </div>
                  {milestone.description ? (
                    <p className="mt-1.5 text-xs text-ink-2">{milestone.description}</p>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </CardBody>
      </Card>

      <MilestoneFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={handleSubmit}
        busy={busy}
        error={formError}
        milestone={editing}
      />
    </div>
  )
}
