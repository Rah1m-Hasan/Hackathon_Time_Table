'use client'

import { useState } from 'react'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { Field, Input, Select, Textarea } from '@/components/ui/Field'
import { isoToLocalInput, localInputToIso } from '@/lib/domain/dates'
import {
  PRIORITIES,
  PRIORITY_LABELS,
  TASK_STATUSES,
  TASK_STATUS_LABELS,
  type Hackathon,
  type Priority,
  type Task,
  type TaskStatus,
} from '@/lib/domain/types'

/** The raw form state — every field is a string while it is being edited. */
interface TaskFormState {
  title: string
  description: string
  assignedTo: string
  dueDate: string
  priority: Priority
  status: TaskStatus
  hackathonId: string
}

/** The values handed back to the caller, ready to be persisted. */
export interface TaskFormValues {
  title: string
  description: string | null
  assignedTo: string | null
  dueDate: string | null
  priority: Priority
  status: TaskStatus
  hackathonId: string
}

export function toTaskFormValues(
  task: Task | null,
  fallbackHackathonId: string,
): TaskFormState {
  return {
    title: task?.title ?? '',
    description: task?.description ?? '',
    assignedTo: task?.assignedTo ?? '',
    dueDate: isoToLocalInput(task?.dueDate ?? null),
    priority: task?.priority ?? 'medium',
    status: task?.status ?? 'todo',
    hackathonId: task?.hackathonId ?? fallbackHackathonId,
  }
}

export function TaskFormModal({
  open,
  onClose,
  onSubmit,
  busy,
  error,
  task,
  defaultHackathonId,
  hackathons,
}: {
  open: boolean
  onClose: () => void
  onSubmit: (values: TaskFormValues) => void
  busy: boolean
  error: string | null
  task: Task | null
  defaultHackathonId: string
  hackathons: Hackathon[]
}) {
  const [values, setValues] = useState<TaskFormState>(() =>
    toTaskFormValues(task, defaultHackathonId),
  )
  const [localError, setLocalError] = useState<string | null>(null)

  // Re-seed the form whenever the modal opens with a different subject.
  const [seed, setSeed] = useState(() => `${task?.id ?? 'new'}:${defaultHackathonId}`)
  const currentSeed = `${task?.id ?? 'new'}:${defaultHackathonId}`
  if (seed !== currentSeed) {
    setSeed(currentSeed)
    setValues(toTaskFormValues(task, defaultHackathonId))
    setLocalError(null)
  }

  const set = <K extends keyof TaskFormValues>(key: K, value: TaskFormValues[K]) =>
    setValues((current) => ({ ...current, [key]: value }))

  const handleSubmit = () => {
    if (!values.title.trim()) {
      setLocalError('Give the task a title.')
      return
    }
    setLocalError(null)
    onSubmit({
      ...values,
      title: values.title.trim(),
      description: values.description.trim() || null,
      assignedTo: values.assignedTo.trim() || null,
      dueDate: localInputToIso(values.dueDate),
    })
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={task ? 'Edit task' : 'New task'}
      description="Preparation work you are tracking for this hackathon."
      size="md"
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSubmit} disabled={busy}>
            {busy ? 'Saving…' : task ? 'Save task' : 'Add task'}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        {localError ? (
          <p className="rounded-control border border-urgent/20 bg-urgent-soft px-3 py-2 text-sm text-urgent">
            {localError}
          </p>
        ) : null}
        {error ? (
          <p className="rounded-control border border-urgent/20 bg-urgent-soft px-3 py-2 text-sm text-urgent">
            {error}
          </p>
        ) : null}

        <Field label="Title" required htmlFor="task-title">
          <Input
            id="task-title"
            value={values.title}
            onChange={(event) => set('title', event.target.value)}
            placeholder="Draft the problem statement"
          />
        </Field>

        <Field label="Description" htmlFor="task-description">
          <Textarea
            id="task-description"
            rows={3}
            value={values.description}
            onChange={(event) => set('description', event.target.value)}
            placeholder="Anything the assignee needs to know"
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Assignee" htmlFor="task-assignee">
            <Input
              id="task-assignee"
              value={values.assignedTo}
              onChange={(event) => set('assignedTo', event.target.value)}
              placeholder="Who is picking this up?"
            />
          </Field>

          <Field label="Due date" htmlFor="task-due">
            <Input
              id="task-due"
              type="datetime-local"
              value={values.dueDate}
              onChange={(event) => set('dueDate', event.target.value)}
            />
          </Field>

          <Field label="Priority" htmlFor="task-priority">
            <Select
              id="task-priority"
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

          <Field label="Status" htmlFor="task-status">
            <Select
              id="task-status"
              value={values.status}
              onChange={(event) => set('status', event.target.value as TaskStatus)}
            >
              {TASK_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {TASK_STATUS_LABELS[status]}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        <Field label="Hackathon" htmlFor="task-hackathon" hint="Leave empty for a general task.">
          <Select
            id="task-hackathon"
            value={values.hackathonId}
            onChange={(event) => set('hackathonId', event.target.value)}
          >
            <option value="">— General task —</option>
            {hackathons.map((hackathon) => (
              <option key={hackathon.id} value={hackathon.id}>
                {hackathon.title}
              </option>
            ))}
          </Select>
        </Field>
      </div>
    </Modal>
  )
}
