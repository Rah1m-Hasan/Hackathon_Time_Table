'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  Archive,
  ArchiveRestore,
  ArrowLeft,
  Copy,
  ExternalLink,
  Pencil,
  Trash2,
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { Badge } from '@/components/ui/Badge'
import { Tabs, type TabItem } from '@/components/ui/Tabs'
import { EmptyState } from '@/components/ui/EmptyState'
import { useToast } from '@/components/ui/Toast'
import { useApp } from '@/lib/store/useApp'
import { useHackathonForm } from '@/components/hackathons/HackathonFormProvider'
import { resolveStatus } from '@/lib/domain/status'
import { formatDate } from '@/lib/domain/dates'
import { DemoBadge, ModeBadge, PriorityBadge, ResultBadge, StageBadge, StatusBadge } from '@/components/hackathons/badges'
import { OverviewTab } from './OverviewTab'
import { TimelineTab } from './TimelineTab'
import { TasksTab } from './TasksTab'
import { TeamTab } from './TeamTab'
import { ResourcesTab } from './ResourcesTab'
import { NotesTab } from './NotesTab'

const TAB_VALUES = ['overview', 'timeline', 'tasks', 'team', 'resources', 'notes'] as const
type TabValue = (typeof TAB_VALUES)[number]

export function DetailsView({ id }: { id: string }) {
  const router = useRouter()
  const { data, actions, now } = useApp()
  const { openEdit } = useHackathonForm()
  const toast = useToast()
  const [tab, setTab] = useState<TabValue>('overview')
  const [busy, setBusy] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)

  const hackathon = useMemo(
    () => data.hackathons.find((h) => h.id === id) ?? null,
    [data.hackathons, id],
  )

  if (!hackathon) {
    return (
      <div className="mx-auto max-w-[1400px]">
        <EmptyState
          icon={<Archive className="h-5 w-5" strokeWidth={1.75} aria-hidden />}
          title="Hackathon not found"
          description="It may have been deleted, or the link is out of date."
          action={
            <Button size="sm" variant="primary" onClick={() => router.push('/hackathons')}>
              Back to all hackathons
            </Button>
          }
        />
      </div>
    )
  }

  const status = resolveStatus(hackathon, now)
  const milestones = data.milestones.filter((m) => m.hackathonId === hackathon.id)
  const tasks = data.tasks.filter((t) => t.hackathonId === hackathon.id)
  const members = data.teamMembers.filter((m) => m.hackathonId === hackathon.id)
  const resources = data.resources.filter((r) => r.hackathonId === hackathon.id)

  const tabs: TabItem[] = [
    { value: 'overview', label: 'Overview' },
    { value: 'timeline', label: 'Timeline', count: milestones.length },
    { value: 'tasks', label: 'Tasks', count: tasks.length },
    { value: 'team', label: 'Team', count: members.length },
    { value: 'resources', label: 'Resources', count: resources.length },
    { value: 'notes', label: 'Notes' },
  ]

  const withBusy = async (run: () => Promise<unknown>) => {
    setBusy(true)
    try {
      await run()
    } catch (cause) {
      toast.error(
        'Something went wrong',
        cause instanceof Error ? cause.message : 'Please try again.',
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto max-w-[1400px] space-y-5">
      <div>
        <Link
          href="/hackathons"
          className="inline-flex items-center gap-1.5 text-xs text-ink-3 transition-colors hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
          All hackathons
        </Link>
      </div>

      <header className="relative overflow-hidden rounded-card border border-hairline bg-surface p-5 shadow-card">
        {status === 'future' ? <span className="status-rail bg-future" /> : null}
        {status === 'ongoing' ? <span className="status-rail bg-ongoing" /> : null}
        {status === 'completed' ? <span className="status-rail bg-completed" /> : null}

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={status} />
              <PriorityBadge priority={hackathon.priority} />
              <ModeBadge mode={hackathon.mode} />
              {status === 'ongoing' ? <StageBadge stage={hackathon.currentStage} /> : null}
              {hackathon.result ? <ResultBadge result={hackathon.result} /> : null}
              {hackathon.isDemo ? <DemoBadge /> : null}
              {hackathon.isDraft ? <Badge tone="warn">Draft</Badge> : null}
              {hackathon.isArchived ? <Badge tone="neutral">Archived</Badge> : null}
            </div>

            <h1 className="mt-2.5 text-2xl font-semibold tracking-tight">
              {hackathon.title}
            </h1>
            {hackathon.organizer ? (
              <p className="mt-1 text-sm text-ink-2">{hackathon.organizer}</p>
            ) : null}
            {hackathon.shortDescription ? (
              <p className="mt-2 max-w-2xl text-sm text-ink-2">
                {hackathon.shortDescription}
              </p>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {hackathon.websiteUrl ? (
              <a
                href={hackathon.websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-8 items-center gap-1.5 rounded-control border border-hairline px-2.5 text-xs font-medium text-ink-2 transition-colors hover:bg-surface-sunken hover:text-ink"
              >
                <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
                Website
              </a>
            ) : null}

            <Button size="sm" onClick={() => openEdit(hackathon.id)}>
              <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
              Edit
            </Button>

            <Button
              size="sm"
              onClick={() =>
                withBusy(async () => {
                  const copy = await actions.duplicateHackathon(hackathon.id)
                  toast.success('Duplicated', `${copy.title} is ready to edit.`)
                  router.push(`/hackathons/${copy.id}`)
                })
              }
              disabled={busy}
            >
              <Copy className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
              Duplicate
            </Button>

            <Button
              size="sm"
              onClick={() =>
                withBusy(async () => {
                  await actions.setArchived(hackathon.id, !hackathon.isArchived)
                  toast.success(
                    hackathon.isArchived ? 'Restored' : 'Archived',
                    hackathon.isArchived
                      ? 'The hackathon is back in your lists.'
                      : 'Find it under Settings → Archive.',
                  )
                })
              }
              disabled={busy}
            >
              {hackathon.isArchived ? (
                <ArchiveRestore className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
              ) : (
                <Archive className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
              )}
              {hackathon.isArchived ? 'Restore' : 'Archive'}
            </Button>

            <Button
              size="sm"
              variant="danger"
              onClick={() => setConfirmDelete(true)}
              disabled={busy}
            >
              <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
              Delete
            </Button>
          </div>
        </div>

        <dl className="mt-5 grid gap-x-6 gap-y-3 border-t border-hairline pt-4 sm:grid-cols-2 lg:grid-cols-4">
          <Fact label="Starts" value={formatDate(hackathon.startDate)} />
          <Fact label="Ends" value={formatDate(hackathon.endDate)} />
          <Fact
            label="Registration closes"
            value={formatDate(hackathon.registrationDeadline)}
          />
          <Fact
            label="Submission"
            value={formatDate(hackathon.projectSubmissionDeadline)}
          />
        </dl>
      </header>

      <Tabs items={tabs} value={tab} onChange={(value) => setTab(value as TabValue)} />

      {tab === 'overview' ? (
        <OverviewTab hackathon={hackathon} tasks={tasks} members={members} />
      ) : null}
      {tab === 'timeline' ? (
        <TimelineTab hackathon={hackathon} milestones={milestones} />
      ) : null}
      {tab === 'tasks' ? <TasksTab hackathon={hackathon} tasks={tasks} /> : null}
      {tab === 'team' ? <TeamTab hackathon={hackathon} members={members} /> : null}
      {tab === 'resources' ? (
        <ResourcesTab hackathon={hackathon} resources={resources} />
      ) : null}
      {tab === 'notes' ? <NotesTab hackathon={hackathon} /> : null}

      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={() => {
          setConfirmDelete(false)
          void withBusy(async () => {
            await actions.deleteHackathon(hackathon.id)
            toast.success('Deleted', 'The hackathon and its records are gone.')
            router.push('/hackathons')
          })
        }}
        title="Delete this hackathon?"
        description={`"${hackathon.title}" will be removed permanently, along with its tasks, milestones, resources and team members. Archive it instead if you want to keep the record.`}
      />
    </div>
  )
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-2xs font-medium uppercase tracking-wide text-ink-3">
        {label}
      </dt>
      <dd className="mt-0.5 text-sm font-medium text-ink" data-numeric>
        {value}
      </dd>
    </div>
  )
}
