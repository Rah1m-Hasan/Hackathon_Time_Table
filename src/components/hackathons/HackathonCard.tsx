'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  Archive,
  ArchiveRestore,
  CalendarDays,
  ClipboardList,
  Copy,
  ExternalLink,
  GitBranch,
  MapPin,
  Pencil,
  Trash2,
  Users,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/Badge'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { Menu, type MenuItem } from '@/components/ui/Menu'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { useApp } from '@/lib/store/useApp'
import { useHackathonForm } from './HackathonFormProvider'
import { useToast } from '@/components/ui/Toast'
import { CountdownPill } from './CountdownPill'
import { DemoBadge, ModeBadge, PriorityBadge, ResultBadge, StageBadge, StatusBadge } from './badges'
import {
  eventProgress,
  preparationProgress,
  resolveStatus,
  taskCounts,
} from '@/lib/domain/status'
import { formatDate, formatRelativePhrase } from '@/lib/domain/dates'
import { isRegistrationClosingSoon, isRegistrationOpen } from '@/lib/domain/filters'
import type { Hackathon, HackathonStatus } from '@/lib/domain/types'

const RAIL_COLORS: Record<HackathonStatus, string> = {
  future: 'bg-future',
  ongoing: 'bg-ongoing',
  completed: 'bg-completed',
}

export function HackathonCard({
  hackathon,
  layout = 'grid',
}: {
  hackathon: Hackathon
  layout?: 'grid' | 'list'
}) {
  const { data, actions, now } = useApp()
  const { openEdit } = useHackathonForm()
  const toast = useToast()
  const [confirmDelete, setConfirmDelete] = useState(false)

  const status = resolveStatus(hackathon, now)
  const tasks = data.tasks.filter((t) => t.hackathonId === hackathon.id)
  const members = data.teamMembers.filter((m) => m.hackathonId === hackathon.id)
  const counts = taskCounts(tasks)
  const progress = status === 'ongoing' ? eventProgress(hackathon, now) : 0
  const prepProgress = preparationProgress(tasks)

  const registrationOpen = isRegistrationOpen(hackathon, now)
  const closingSoon = isRegistrationClosingSoon(hackathon, now)

  const menuItems: MenuItem[] = [
    {
      label: 'Edit',
      icon: <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />,
      onSelect: () => openEdit(hackathon.id),
    },
    {
      label: 'Duplicate',
      icon: <Copy className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />,
      onSelect: async () => {
        const copy = await actions.duplicateHackathon(hackathon.id)
        toast.success('Hackathon duplicated', copy.title)
      },
    },
    hackathon.isArchived
      ? {
          label: 'Restore',
          icon: <ArchiveRestore className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />,
          onSelect: async () => {
            await actions.setArchived(hackathon.id, false)
            toast.success('Restored', hackathon.title)
          },
        }
      : {
          label: 'Archive',
          icon: <Archive className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />,
          onSelect: async () => {
            await actions.setArchived(hackathon.id, true)
            toast.success('Archived', hackathon.title)
          },
        },
    {
      label: 'Delete',
      icon: <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />,
      tone: 'danger',
      onSelect: () => setConfirmDelete(true),
    },
  ]

  const isList = layout === 'list'

  return (
    <article
      className={cn(
        'group relative overflow-hidden rounded-[var(--radius-card)] border border-hairline bg-surface',
        'shadow-[var(--shadow-card)] transition-shadow duration-150 hover:shadow-[var(--shadow-pop)]',
        isList ? 'flex flex-col sm:flex-row sm:items-stretch' : 'flex flex-col',
      )}
    >
      <span className={cn('status-rail', RAIL_COLORS[status])} aria-hidden />

      <div className={cn('min-w-0 flex-1', isList ? 'p-4' : 'p-4 pl-5')}>
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <Link
              href={`/hackathons/${hackathon.id}`}
              className="block truncate text-sm font-semibold tracking-tight text-ink transition-colors hover:text-accent"
            >
              {hackathon.title}
            </Link>
            <p className="mt-0.5 truncate text-xs text-ink-3">
              {hackathon.organizer ?? 'Unknown organizer'}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            {hackathon.isDemo ? <DemoBadge /> : null}
            <Menu items={menuItems} label={`Actions for ${hackathon.title}`} />
          </div>
        </div>

        {/* Description */}
        {hackathon.shortDescription ? (
          <p
            className={cn(
              'mt-2.5 text-xs leading-relaxed text-ink-2',
              isList ? 'line-clamp-2' : 'line-clamp-2',
            )}
          >
            {hackathon.shortDescription}
          </p>
        ) : null}

        {/* Status-specific detail */}
        {status === 'future' ? (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <StatusBadge status={status} />
            <CountdownPill
              date={hackathon.startDate}
              prefix={hackathon.startDate ? `Starts ${formatRelativePhrase(hackathon.startDate, now)}` : undefined}
            />
            {registrationOpen ? <Badge tone="ongoing">Registration open</Badge> : null}
            {closingSoon ? <Badge tone="urgent">Closing soon</Badge> : null}
          </div>
        ) : null}

        {status === 'ongoing' ? (
          <div className="mt-3 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={status} />
              <StageBadge stage={hackathon.currentStage} />
              <CountdownPill date={hackathon.endDate} prefix="Ends in" />
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between text-2xs text-ink-3">
                <span>Event progress</span>
                <span data-numeric className="tabular-nums">
                  {progress}%
                </span>
              </div>
              <ProgressBar
                value={progress}
                tone="ongoing"
                label={`${hackathon.title} progress`}
              />
            </div>

            {tasks.length > 0 ? (
              <div>
                <div className="mb-1 flex items-center justify-between text-2xs text-ink-3">
                  <span>Preparation — {counts.completed}/{counts.total} tasks done</span>
                  <span data-numeric className="tabular-nums">
                    {prepProgress}%
                  </span>
                </div>
                <ProgressBar
                  value={prepProgress}
                  tone="accent"
                  label={`${hackathon.title} preparation`}
                />
              </div>
            ) : null}
          </div>
        ) : null}

        {status === 'completed' ? (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <StatusBadge status={status} />
            <ResultBadge result={hackathon.result} />
            {hackathon.position ? (
              <span className="text-xs text-ink-2">{hackathon.position}</span>
            ) : null}
            {hackathon.projectName ? (
              <span className="truncate text-xs text-ink-3">· {hackathon.projectName}</span>
            ) : null}
          </div>
        ) : null}

        {/* Meta grid */}
        <dl
          className={cn(
            'mt-3.5 grid gap-x-4 gap-y-1.5 text-xs',
            isList ? 'sm:grid-cols-4' : 'grid-cols-2',
          )}
        >
          {status !== 'completed' && hackathon.startDate ? (
            <div className="flex items-center gap-1.5">
              <CalendarDays className="h-3.5 w-3.5 shrink-0 text-ink-3" strokeWidth={1.75} aria-hidden />
              <dt className="sr-only">Start date</dt>
              <dd className="truncate text-ink-2 tabular-nums">{formatDate(hackathon.startDate)}</dd>
            </div>
          ) : null}

          {status === 'completed' && hackathon.endDate ? (
            <div className="flex items-center gap-1.5">
              <CalendarDays className="h-3.5 w-3.5 shrink-0 text-ink-3" strokeWidth={1.75} aria-hidden />
              <dt className="sr-only">Event dates</dt>
              <dd className="truncate text-ink-2 tabular-nums">
                {formatDate(hackathon.startDate)} – {formatDate(hackathon.endDate)}
              </dd>
            </div>
          ) : null}

          {status !== 'completed' && hackathon.registrationDeadline ? (
            <div className="flex items-center gap-1.5">
              <ClipboardList className="h-3.5 w-3.5 shrink-0 text-ink-3" strokeWidth={1.75} aria-hidden />
              <dt className="sr-only">Registration deadline</dt>
              <dd className="truncate text-ink-2 tabular-nums">
                Reg. {formatDate(hackathon.registrationDeadline)}
              </dd>
            </div>
          ) : null}

          {hackathon.location ? (
            <div className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-ink-3" strokeWidth={1.75} aria-hidden />
              <dt className="sr-only">Location</dt>
              <dd className="truncate text-ink-2">{hackathon.location}</dd>
            </div>
          ) : null}

          {members.length > 0 ? (
            <div className="flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5 shrink-0 text-ink-3" strokeWidth={1.75} aria-hidden />
              <dt className="sr-only">Team size</dt>
              <dd className="truncate text-ink-2">
                {members.length} {members.length === 1 ? 'member' : 'members'}
              </dd>
            </div>
          ) : null}

          {status === 'ongoing' && hackathon.projectSubmissionDeadline ? (
            <div className="flex items-center gap-1.5">
              <GitBranch className="h-3.5 w-3.5 shrink-0 text-ink-3" strokeWidth={1.75} aria-hidden />
              <dt className="sr-only">Submission deadline</dt>
              <dd className="truncate text-ink-2 tabular-nums">
                Submit {formatDate(hackathon.projectSubmissionDeadline)}
              </dd>
            </div>
          ) : null}
        </dl>

        {/* Footer */}
        <div className="mt-3.5 flex flex-wrap items-center gap-2 border-t border-hairline pt-3">
          <ModeBadge mode={hackathon.mode} />
          <PriorityBadge priority={hackathon.priority} />
          {hackathon.category ? (
            <Badge tone="neutral" className="max-w-[9rem] truncate">
              {hackathon.category}
            </Badge>
          ) : null}

          <div className="ml-auto flex items-center gap-1.5">
            {hackathon.websiteUrl ? (
              <a
                href={hackathon.websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open the ${hackathon.title} website`}
                title="Event website"
                className="inline-flex h-7 w-7 items-center justify-center rounded-[7px] text-ink-3 transition-colors hover:bg-surface-sunken hover:text-ink"
              >
                <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
              </a>
            ) : null}
            <Link
              href={`/hackathons/${hackathon.id}`}
              className="inline-flex h-8 items-center justify-center rounded-[var(--radius-control)] border border-hairline bg-surface px-3 text-xs font-medium text-ink transition-colors duration-150 hover:bg-surface-sunken"
            >
              Details
            </Link>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={async () => {
          await actions.deleteHackathon(hackathon.id)
          setConfirmDelete(false)
          toast.success('Deleted', hackathon.title)
        }}
        title="Delete this hackathon?"
        description={`"${hackathon.title}" will be removed permanently, along with its tasks, milestones, resources and team members. Archive it instead if you want to keep the record.`}
      />
    </article>
  )
}
