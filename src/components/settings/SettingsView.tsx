'use client'

import { useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import {
  ArchiveRestore,
  BellRing,
  Database,
  Download,
  FileJson,
  FileSpreadsheet,
  Pencil,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Checkbox } from '@/components/ui/Field'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { EmptyState } from '@/components/ui/EmptyState'
import { IconButton } from '@/components/ui/IconButton'
import { useToast } from '@/components/ui/Toast'
import { ThemeToggle } from '@/components/layout/ThemeToggle'
import { useApp } from '@/lib/store/useApp'
import { useHackathonForm } from '@/components/hackathons/HackathonFormProvider'
import {
  buildCsv,
  buildExport,
  downloadCsv,
  downloadJson,
} from '@/lib/domain/io'
import { NOTIFICATION_LABELS, NOTIFICATION_TYPES } from '@/lib/domain/notifications'
import { formatDate } from '@/lib/domain/dates'
import type { Hackathon, NotificationType } from '@/lib/domain/types'

type Section = 'general' | 'notifications' | 'data' | 'archived' | 'drafts'

const SECTIONS: { value: Section; label: string }[] = [
  { value: 'general', label: 'General' },
  { value: 'notifications', label: 'Notifications' },
  { value: 'data', label: 'Data' },
  { value: 'archived', label: 'Archived' },
  { value: 'drafts', label: 'Drafts' },
]

export function SettingsView() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { data, actions } = useApp()
  const toast = useToast()
  const { openEdit } = useHackathonForm()
  const fileInput = useRef<HTMLInputElement>(null)

  const section = (searchParams.get('section') as Section) ?? 'general'
  const [importMode, setImportMode] = useState<'merge' | 'replace'>('merge')
  const [busy, setBusy] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)
  const [pendingDelete, setPendingDelete] = useState<Hackathon | null>(null)

  const archived = useMemo(
    () => data.hackathons.filter((h) => h.isArchived),
    [data.hackathons],
  )
  const drafts = useMemo(
    () => data.hackathons.filter((h) => h.isDraft && !h.isArchived),
    [data.hackathons],
  )

  const setSection = (next: Section) => {
    const params = new URLSearchParams(searchParams.toString())
    params.set('section', next)
    router.replace(`/settings?${params.toString()}`, { scroll: false })
  }

  const exportJson = () => {
    const envelope = buildExport(
      data.hackathons,
      data.milestones,
      data.tasks,
      data.resources,
      data.teamMembers,
    )
    downloadJson(`hackathon-command-center-${stamp()}.json`, envelope)
    toast.success('Export downloaded', `${envelope.hackathons.length} hackathons exported.`)
  }

  const exportCsv = () => {
    const csv = buildCsv(data.hackathons)
    downloadCsv(`hackathon-command-center-${stamp()}.csv`, csv)
    toast.success('CSV downloaded', 'One row per hackathon.')
  }

  const handleFile = async (file: File) => {
    setBusy(true)
    try {
      const text = await file.text()
      let payload: unknown
      try {
        payload = JSON.parse(text)
      } catch {
        toast.error('That file is not valid JSON')
        return
      }
      const result = await actions.importData(payload, importMode)
      if (result.errors.length > 0) {
        toast.error(
          `Imported with ${result.errors.length} problem${result.errors.length === 1 ? '' : 's'}`,
          result.errors.slice(0, 2).join(' · '),
        )
      } else {
        toast.success(
          'Import complete',
          `${result.imported} imported, ${result.skipped} skipped.`,
        )
      }
    } catch (cause) {
      toast.error(
        'Import failed',
        cause instanceof Error ? cause.message : undefined,
      )
    } finally {
      setBusy(false)
      if (fileInput.current) fileInput.current.value = ''
    }
  }

  const resetSample = async () => {
    setBusy(true)
    try {
      await actions.resetSampleData()
      toast.success('Sample data reset')
    } catch (cause) {
      toast.error(
        'Could not reset the sample data',
        cause instanceof Error ? cause.message : undefined,
      )
    } finally {
      setBusy(false)
    }
  }

  const updatePref = async (type: NotificationType, patch: { enabled?: boolean; leadHours?: number }) => {
    const current = data.settings.notifications[type]
    const next = { ...current, ...patch }
    try {
      await actions.saveSettings({
        notifications: { ...data.settings.notifications, [type]: next },
      })
    } catch (cause) {
      toast.error(
        'Could not save the preference',
        cause instanceof Error ? cause.message : undefined,
      )
    }
  }

  return (
    <div className="mx-auto max-w-[1400px] space-y-5">
      <header>
        <h1 className="text-xl font-semibold tracking-tight">Settings</h1>
        <p className="mt-1 text-sm text-ink-3">
          Appearance, notifications and your data.
        </p>
      </header>

      <nav aria-label="Settings sections" className="flex flex-wrap gap-1 border-b border-hairline">
        {SECTIONS.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => setSection(item.value)}
            aria-current={section === item.value ? 'page' : undefined}
            className={
              section === item.value
                ? '-mb-px border-b-2 border-accent px-3 py-2 text-sm font-medium text-ink'
                : '-mb-px border-b-2 border-transparent px-3 py-2 text-sm font-medium text-ink-3 transition-colors hover:text-ink'
            }
          >
            {item.label}
            {item.value === 'archived' && archived.length > 0 ? (
              <span className="ml-1.5 text-2xs text-ink-3">{archived.length}</span>
            ) : null}
            {item.value === 'drafts' && drafts.length > 0 ? (
              <span className="ml-1.5 text-2xs text-ink-3">{drafts.length}</span>
            ) : null}
          </button>
        ))}
      </nav>

      {section === 'general' ? (
        <Card>
          <CardHeader
            title="Appearance"
            description="Light and dark themes are available; the choice is remembered on this device."
          />
          <CardBody>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-ink">Colour theme</p>
                <p className="mt-0.5 text-xs text-ink-3">
                  “System” follows your operating system setting.
                </p>
              </div>
              <ThemeToggle />
            </div>
          </CardBody>
        </Card>
      ) : null}

      {section === 'notifications' ? (
        <Card>
          <CardHeader
            title="Notification preferences"
            description="Choose which reminders appear, and how far ahead they fire."
          />
          <CardBody>
            <ul className="divide-y divide-hairline">
              {NOTIFICATION_TYPES.map((type) => {
                const pref = data.settings.notifications[type]
                return (
                  <li
                    key={type}
                    className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-ink">
                        {NOTIFICATION_LABELS[type]}
                      </p>
                      <p className="mt-0.5 text-xs text-ink-3">
                        {pref.enabled
                          ? `Fires ${pref.leadHours} hour${pref.leadHours === 1 ? '' : 's'} before the deadline.`
                          : 'Muted.'}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <label className="flex items-center gap-2 text-xs text-ink-2">
                        <Checkbox
                          label="Enabled"
                          checked={pref.enabled}
                          onChange={(event) =>
                            void updatePref(type, { enabled: event.target.checked })
                          }
                        />
                      </label>

                      <label className="flex items-center gap-2 text-xs text-ink-2">
                        <input
                          type="number"
                          min={0}
                          max={720}
                          value={pref.leadHours}
                          disabled={!pref.enabled}
                          onChange={(event) =>
                            void updatePref(type, {
                              leadHours: Math.max(0, Math.min(720, Number(event.target.value) || 0)),
                            })
                          }
                          aria-label={`Lead time for ${NOTIFICATION_LABELS[type]}`}
                          className="h-8 w-20 rounded-control border border-hairline bg-surface px-2 text-sm tabular-nums disabled:opacity-50"
                        />
                        hours before
                      </label>
                    </div>
                  </li>
                )
              })}
            </ul>
          </CardBody>
        </Card>
      ) : null}

      {section === 'data' ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader
              title="Export"
              description="Take your records with you — everything is generated in the browser."
            />
            <CardBody className="space-y-3">
              <Button variant="primary" onClick={exportJson} className="w-full justify-start">
                <FileJson className="h-4 w-4" strokeWidth={1.75} aria-hidden />
                Export as JSON
              </Button>
              <Button onClick={exportCsv} className="w-full justify-start">
                <FileSpreadsheet className="h-4 w-4" strokeWidth={1.75} aria-hidden />
                Export as CSV
              </Button>
              <p className="text-xs text-ink-3">
                JSON keeps every task, milestone, resource and team member. CSV
                is one row per hackathon, ready for a spreadsheet.
              </p>
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="Import"
              description="Bring records in from a JSON export. Every record is validated before it is written."
            />
            <CardBody className="space-y-3">
              <fieldset>
                <legend className="text-xs font-medium text-ink-2">Import mode</legend>
                <div className="mt-2 space-y-2">
                  <label className="flex items-start gap-2 text-sm text-ink-2">
                    <input
                      type="radio"
                      name="import-mode"
                      checked={importMode === 'merge'}
                      onChange={() => setImportMode('merge')}
                      className="mt-1 accent-[var(--color-accent)]"
                    />
                    <span>
                      <span className="font-medium text-ink">Merge</span> — keep what you
                      have and add anything new. Duplicate titles with the same start
                      date are skipped.
                    </span>
                  </label>
                  <label className="flex items-start gap-2 text-sm text-ink-2">
                    <input
                      type="radio"
                      name="import-mode"
                      checked={importMode === 'replace'}
                      onChange={() => setImportMode('replace')}
                      className="mt-1 accent-[var(--color-accent)]"
                    />
                    <span>
                      <span className="font-medium text-ink">Replace</span> — the file
                      becomes your entire dataset. Everything currently stored is
                      deleted first.
                    </span>
                  </label>
                </div>
              </fieldset>

              <input
                ref={fileInput}
                type="file"
                accept="application/json,.json"
                className="hidden"
                onChange={(event) => {
                  const file = event.target.files?.[0]
                  if (file) void handleFile(file)
                }}
              />

              <Button
                variant="primary"
                onClick={() => fileInput.current?.click()}
                disabled={busy}
                className="w-full justify-start"
              >
                <Upload className="h-4 w-4" strokeWidth={1.75} aria-hidden />
                {busy ? 'Importing…' : 'Choose a JSON file'}
              </Button>

              <div className="rounded-control border border-hairline bg-surface-2 p-3">
                <p className="flex items-center gap-1.5 text-xs font-medium text-ink">
                  <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
                  Sample data
                </p>
                <p className="mt-1 text-xs text-ink-3">
                  The eight example records are flagged as samples. Resetting
                  restores them to their original state.
                </p>
                <Button size="sm" onClick={() => setConfirmReset(true)} disabled={busy} className="mt-2">
                  <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
                  Reset sample data
                </Button>
              </div>
            </CardBody>
          </Card>

          <Card className="lg:col-span-2">
            <CardHeader title="Storage" />
            <CardBody>
              <div className="flex flex-wrap items-center gap-6 text-sm">
                <span className="inline-flex items-center gap-2 text-ink-2">
                  <Database className="h-4 w-4 text-ink-3" strokeWidth={1.75} aria-hidden />
                  {data.hackathons.length} hackathons
                </span>
                <span className="inline-flex items-center gap-2 text-ink-2">
                  <Download className="h-4 w-4 text-ink-3" strokeWidth={1.75} aria-hidden />
                  {data.tasks.length} tasks
                </span>
                <span className="inline-flex items-center gap-2 text-ink-2">
                  <BellRing className="h-4 w-4 text-ink-3" strokeWidth={1.75} aria-hidden />
                  {data.notifications.filter((n) => !n.isRead && !n.dismissed).length} unread
                  notifications
                </span>
              </div>
              <p className="mt-3 text-xs text-ink-3">
                Everything is stored in a local SQLite database that ships with the
                app, so your data survives a refresh and a restart.
              </p>
            </CardBody>
          </Card>
        </div>
      ) : null}

      {section === 'archived' ? (
        <Card>
          <CardHeader
            title="Archived hackathons"
            description="Hidden from every list and the calendar. Restore them at any time."
          />
          <CardBody>
            {archived.length === 0 ? (
              <EmptyState
                icon={<ArchiveRestore className="h-5 w-5" strokeWidth={1.75} aria-hidden />}
                title="Nothing archived"
                description="Archive a hackathon from its card menu when you are done with it."
              />
            ) : (
              <ul className="divide-y divide-hairline">
                {archived.map((hackathon) => (
                  <li
                    key={hackathon.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <Link
                        href={`/hackathons/${hackathon.id}`}
                        className="text-sm font-medium text-ink hover:text-accent hover:underline"
                      >
                        {hackathon.title}
                      </Link>
                      <p className="mt-0.5 text-xs text-ink-3">
                        {hackathon.organizer ?? 'No organizer'}
                        {hackathon.startDate ? ` · ${formatDate(hackathon.startDate)}` : ''}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      {hackathon.isDemo ? <Badge tone="neutral">Sample</Badge> : null}
                      <Button
                        size="sm"
                        onClick={() => void actions.setArchived(hackathon.id, false)}
                      >
                        <ArchiveRestore className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
                        Restore
                      </Button>
                      <IconButton
                        label={`Delete ${hackathon.title}`}
                        size="sm"
                        tone="danger"
                        onClick={() => setPendingDelete(hackathon)}
                      >
                        <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
                      </IconButton>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardBody>
        </Card>
      ) : null}

      <ConfirmDialog
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        onConfirm={() => {
          setConfirmReset(false)
          void resetSample()
        }}
        title="Reset the sample data?"
        description="Every record marked as sample data will be restored to its original state, and the eight example hackathons will be put back. Records you created yourself are left alone."
        confirmLabel="Reset sample data"
        armedLabel="Yes, reset the sample data"
      />

      <ConfirmDialog
        open={pendingDelete !== null}
        onClose={() => setPendingDelete(null)}
        onConfirm={() => {
          const target = pendingDelete
          setPendingDelete(null)
          if (target) void actions.deleteHackathon(target.id)
        }}
        title="Delete permanently?"
        description={
          pendingDelete
            ? `"${pendingDelete.title}" will be removed permanently, along with its tasks, milestones, resources and team members.`
            : ''
        }
      />

      {section === 'drafts' ? (
        <Card>
          <CardHeader
            title="Drafts"
            description="Started but not finished. Drafts stay out of the main tabs and the stats."
          />
          <CardBody>
            {drafts.length === 0 ? (
              <EmptyState
                icon={<Pencil className="h-5 w-5" strokeWidth={1.75} aria-hidden />}
                title="No drafts"
                description="Use “Save as Draft” in the add-hackathon form to park a record."
              />
            ) : (
              <ul className="divide-y divide-hairline">
                {drafts.map((hackathon) => (
                  <li
                    key={hackathon.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-ink">{hackathon.title}</p>
                      <p className="mt-0.5 text-xs text-ink-3">
                        {hackathon.organizer ?? 'No organizer'}
                        {hackathon.startDate ? ` · starts ${formatDate(hackathon.startDate)}` : ''}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <Button size="sm" onClick={() => openEdit(hackathon.id)}>
                        <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
                        Finish
                      </Button>
                      <IconButton
                        label={`Delete draft ${hackathon.title}`}
                        size="sm"
                        tone="danger"
                        onClick={() => setPendingDelete(hackathon)}
                      >
                        <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
                      </IconButton>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardBody>
        </Card>
      ) : null}
    </div>
  )
}

function stamp(): string {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate(),
  ).padStart(2, '0')}`
}
