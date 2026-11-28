'use client'

import { useEffect, useMemo, useState } from 'react'
import { Eye, FileText, Pencil, Save } from 'lucide-react'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Textarea } from '@/components/ui/Field'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { useToast } from '@/components/ui/Toast'
import { useApp } from '@/lib/store/useApp'
import { renderMarkdown } from '@/lib/domain/markdown'
import type { Hackathon } from '@/lib/domain/types'

type Mode = 'edit' | 'preview'

export function NotesTab({ hackathon }: { hackathon: Hackathon }) {
  const { actions } = useApp()
  const toast = useToast()
  const [mode, setMode] = useState<Mode>('edit')
  const [draft, setDraft] = useState(hackathon.notes ?? '')
  const [busy, setBusy] = useState(false)

  // Reset the draft when a different hackathon is opened.
  useEffect(() => {
    setDraft(hackathon.notes ?? '')
  }, [hackathon.id, hackathon.notes])

  const html = useMemo(() => renderMarkdown(draft), [draft])
  const dirty = draft !== (hackathon.notes ?? '')

  const save = async () => {
    setBusy(true)
    try {
      await actions.updateHackathon(hackathon.id, { notes: draft })
      toast.success('Notes saved')
    } catch (cause) {
      toast.error(
        'Could not save the notes',
        cause instanceof Error ? cause.message : undefined,
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <Card>
      <CardHeader
        title="Notes"
        description="Markdown supported — headings, lists, checklists, links and quotes."
        action={
          <div className="flex items-center gap-2">
            <SegmentedControl
              options={[
                { value: 'edit', label: 'Edit', icon: <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden /> },
                { value: 'preview', label: 'Preview', icon: <Eye className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden /> },
              ]}
              value={mode}
              onChange={setMode}
              ariaLabel="Note editor mode"
            />
            <Button size="sm" variant="primary" onClick={save} disabled={busy || !dirty}>
              <Save className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
              {busy ? 'Saving…' : 'Save'}
            </Button>
          </div>
        }
      />
      <CardBody>
        {mode === 'edit' ? (
          <Textarea
            rows={18}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder={'# Preparation notes\n\n- [ ] Book the venue\n- [ ] Draft the pitch\n\n> Judge criteria: impact, execution, demo.'}
            aria-label="Hackathon notes"
            className="font-mono text-[13px] leading-relaxed"
          />
        ) : draft.trim() ? (
          <div
            className="markdown-body"
            // The renderer escapes all input and only emits a fixed subset of
            // tags, so this is safe to inject.
            dangerouslySetInnerHTML={{ __html: html }}
          />
        ) : (
          <p className="py-8 text-center text-sm text-ink-3">
            Nothing to preview yet — switch to Edit and start writing.
          </p>
        )}

        {dirty && mode === 'edit' ? (
          <p className="mt-2 text-xs text-warn">
            You have unsaved changes.
          </p>
        ) : null}
      </CardBody>
    </Card>
  )
}
