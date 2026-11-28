'use client'

import { useState } from 'react'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { Field, Input, Select, Textarea } from '@/components/ui/Field'
import { PRIORITIES, PRIORITY_LABELS, type Milestone, type Priority } from '@/lib/domain/types'

/** The raw form state — every field is a string while it is being edited. */
interface MilestoneFormState {
  title: string
  date: string
  time: string
  description: string
  link: string
  priority: Priority
}

/** The values handed back to the caller, ready to be persisted. */
export interface MilestoneFormValues {
  title: string
  date: string
  time: string | null
  description: string | null
  link: string | null
  priority: Priority
}

export function toMilestoneFormValues(milestone: Milestone | null): MilestoneFormState {
  return {
    title: milestone?.title ?? '',
    date: milestone?.date ?? '',
    time: milestone?.time ?? '',
    description: milestone?.description ?? '',
    link: milestone?.link ?? '',
    priority: milestone?.priority ?? 'medium',
  }
}

export function MilestoneFormModal({
  open,
  onClose,
  onSubmit,
  busy,
  error,
  milestone,
}: {
  open: boolean
  onClose: () => void
  onSubmit: (values: MilestoneFormValues) => void
  busy: boolean
  error: string | null
  milestone: Milestone | null
}) {
  const [values, setValues] = useState<MilestoneFormState>(() =>
    toMilestoneFormValues(milestone),
  )
  const [localError, setLocalError] = useState<string | null>(null)

  const [seed, setSeed] = useState(() => milestone?.id ?? 'new')
  if (seed !== (milestone?.id ?? 'new')) {
    setSeed(milestone?.id ?? 'new')
    setValues(toMilestoneFormValues(milestone))
    setLocalError(null)
  }

  const set = <K extends keyof MilestoneFormState>(
    key: K,
    value: MilestoneFormState[K],
  ) => setValues((current) => ({ ...current, [key]: value }))

  const handleSubmit = () => {
    if (!values.title.trim()) {
      setLocalError('Give the milestone a title.')
      return
    }
    if (!values.date) {
      setLocalError('Pick a date for the milestone.')
      return
    }
    setLocalError(null)
    onSubmit({
      ...values,
      title: values.title.trim(),
      time: values.time.trim(),
      description: values.description.trim() || null,
      link: values.link.trim() || null,
    })
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={milestone ? 'Edit milestone' : 'New milestone'}
      description="A custom checkpoint for this hackathon."
      size="md"
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSubmit} disabled={busy}>
            {busy ? 'Saving…' : milestone ? 'Save milestone' : 'Add milestone'}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        {localError || error ? (
          <p className="rounded-control border border-urgent/20 bg-urgent-soft px-3 py-2 text-sm text-urgent">
            {localError ?? error}
          </p>
        ) : null}

        <Field label="Title" required htmlFor="milestone-title">
          <Input
            id="milestone-title"
            value={values.title}
            onChange={(event) => set('title', event.target.value)}
            placeholder="Rehearse the pitch"
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Date" required htmlFor="milestone-date">
            <Input
              id="milestone-date"
              type="date"
              value={values.date}
              onChange={(event) => set('date', event.target.value)}
            />
          </Field>

          <Field label="Time" htmlFor="milestone-time" hint="Optional, in your local time.">
            <Input
              id="milestone-time"
              type="time"
              value={values.time}
              onChange={(event) => set('time', event.target.value)}
            />
          </Field>
        </div>

        <Field label="Description" htmlFor="milestone-description">
          <Textarea
            id="milestone-description"
            rows={3}
            value={values.description}
            onChange={(event) => set('description', event.target.value)}
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Link" htmlFor="milestone-link">
            <Input
              id="milestone-link"
              type="url"
              value={values.link}
              onChange={(event) => set('link', event.target.value)}
              placeholder="https://…"
            />
          </Field>

          <Field label="Priority" htmlFor="milestone-priority">
            <Select
              id="milestone-priority"
              value={values.priority}
              onChange={(event) => set('priority', event.target.value as Priority)}
            >
              {PRIORITIES.map((priority) => (
                <option key={priority} value={priority}>
                  {PRIORITY_LABELS[priority]}
                </option>
              ))}
            </Select>
          </Field>
        </div>
      </div>
    </Modal>
  )
}
