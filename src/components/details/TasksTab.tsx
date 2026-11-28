'use client'

import { useState } from 'react'
import {
  Check,
  CheckSquare,
  Circle,
  Clock,
  Pencil,
  Plus,
  Square,
  Trash2,
} from 'lucide-react'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { EmptyState } from '@/components/ui/EmptyState'
import { IconButton } from '@/components/ui/IconButton'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { useToast } from '@/components/ui/Toast'
import { useApp } from '@/lib/store/useApp'
import { preparationProgress, taskCounts } from '@/lib/domain/status'
import { formatDateTime } from '@/lib/domain/dates'
import { taskDaysLeft } from '@/lib/domain/sort'
import {
  PRIORITY_LABELS,
  TASK_STATUS_LABELS,
  type Hackathon,
  type Task,
  type TaskStatus,
} from '@/lib/domain/types'
import {
  TaskFormModal,
  type TaskFormValues,
} from '@/components/forms/TaskFormModal'

const STATUS_ICON: Record<TaskStatus, typeof Circle> = {
  todo: Square,
  in_progress: Circle,
  completed: CheckSquare,
  blocked: Clock,
}

export function TasksTab({
  hackathon,
  tasks,
}: {
  hackathon: Hackathon
  tasks: Task[]
}) {
  const { actions, now } = useApp()
  const toast = useToast()
  const [editing, setEditing] = useState<Task | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const counts = taskCounts(tasks)
  const progress = preparationProgress(tasks)

  const openCreate = () => {
    setEditing(null)
    setFormError(null)
    setFormOpen(true)
  }

  const openEdit = (task: Task) => {
    setEditing(task)
    setFormError(null)
    setFormOpen(true)
  }

  const handleSubmit = async (values: TaskFormValues) => {
    setBusy(true)
    setFormError(null)
    try {
      const payload = {
        hackathonId: values.hackathonId || null,
        title: values.title,
        description: values.description,
        assignedTo: values.assignedTo,
        dueDate: values.dueDate,
        priority: values.priority,
        status: values.status,
      }
      if (editing) {
        await actions.updateTask(editing.id, payload)
        toast.success('Task updated', values.title)
      } else {
        await actions.createTask(payload)
        toast.success('Task added', values.title)
      }
      setFormOpen(false)
    } catch (cause) {
      setFormError(cause instanceof Error ? cause.message : 'Could not save the task')
    } finally {
      setBusy(false)
    }
  }

  const toggle = async (task: Task) => {
    const next: TaskStatus = task.status === 'completed' ? 'todo' : 'completed'
    try {
      await actions.updateTask(task.id, { status: next })
    } catch (cause) {
      toast.error(
        'Could not update the task',
        cause instanceof Error ? cause.message : undefined,
      )
    }
  }

  const remove = async (task: Task) => {
    if (!window.confirm(`Delete the task "${task.title}"?`)) return
    try {
      await actions.deleteTask(task.id)
      toast.success('Task deleted')
    } catch (cause) {
      toast.error(
        'Could not delete the task',
        cause instanceof Error ? cause.message : undefined,
      )
    }
  }

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <Card className="lg:col-span-2">
        <CardHeader
          title="Preparation tasks"
          description="Everything that has to happen before and during the event."
          action={
            <Button size="sm" variant="primary" onClick={openCreate}>
              <Plus className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
              Add task
            </Button>
          }
        />
        <CardBody>
          {tasks.length === 0 ? (
            <EmptyState
              icon={<CheckSquare className="h-5 w-5" strokeWidth={1.75} aria-hidden />}
              title="No tasks yet"
              description="Break the preparation into concrete steps you can tick off."
              action={
                <Button size="sm" variant="primary" onClick={openCreate}>
                  Add the first task
                </Button>
              }
            />
          ) : (
            <ul className="space-y-2">
              {tasks.map((task) => {
                const Icon = STATUS_ICON[task.status]
                const daysLeft = taskDaysLeft(task.dueDate, now)
                const overdue =
                  task.status !== 'completed' && daysLeft !== null && daysLeft < 0
                return (
                  <li
                    key={task.id}
                    className="flex items-start gap-3 rounded-control border border-hairline p-3 transition-colors hover:bg-surface-2"
                  >
                    <button
                      type="button"
                      onClick={() => void toggle(task)}
                      aria-label={
                        task.status === 'completed'
                          ? `Mark "${task.title}" as not done`
                          : `Mark "${task.title}" as done`
                      }
                      className={
                        task.status === 'completed'
                          ? 'mt-0.5 text-ongoing transition-colors hover:text-ongoing/80'
                          : 'mt-0.5 text-ink-3 transition-colors hover:text-ink'
                      }
                    >
                      {task.status === 'completed' ? (
                        <Check className="h-4 w-4" strokeWidth={2.5} aria-hidden />
                      ) : (
                        <Square className="h-4 w-4" strokeWidth={1.75} aria-hidden />
                      )}
                    </button>

                    <div className="min-w-0 flex-1">
                      <p
                        className={
                          task.status === 'completed'
                            ? 'text-sm font-medium text-ink-3 line-through'
                            : 'text-sm font-medium text-ink'
                        }
                      >
                        {task.title}
                      </p>
                      {task.description ? (
                        <p className="mt-0.5 text-xs text-ink-2">{task.description}</p>
                      ) : null}

                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                        <Badge tone="neutral">
                          <Icon className="h-3 w-3" strokeWidth={1.75} aria-hidden />
                          {TASK_STATUS_LABELS[task.status]}
                        </Badge>
                        {task.priority !== 'medium' ? (
                          <Badge tone={task.priority === 'high' ? 'urgent' : 'neutral'}>
                            {PRIORITY_LABELS[task.priority]}
                          </Badge>
                        ) : null}
                        {task.assignedTo ? (
                          <Badge tone="neutral">{task.assignedTo}</Badge>
                        ) : null}
                        {task.dueDate ? (
                          <Badge tone={overdue ? 'urgent' : 'neutral'}>
                            <Clock className="h-3 w-3" strokeWidth={1.75} aria-hidden />
                            {formatDateTime(task.dueDate)}
                          </Badge>
                        ) : null}
                      </div>
                    </div>

                    <div className="flex shrink-0 gap-1">
                      <IconButton label="Edit task" size="sm" onClick={() => openEdit(task)}>
                        <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
                      </IconButton>
                      <IconButton
                        label="Delete task"
                        size="sm"
                        tone="danger"
                        onClick={() => void remove(task)}
                      >
                        <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
                      </IconButton>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Preparation" />
        <CardBody>
          <div className="flex items-baseline justify-between">
            <span className="text-xs text-ink-2">Overall progress</span>
            <span className="text-lg font-semibold tabular-nums" data-numeric>
              {progress}%
            </span>
          </div>
          <ProgressBar value={progress} tone="accent" className="mt-2" />

          <dl className="mt-5 space-y-2.5">
            {(['todo', 'in_progress', 'completed', 'blocked'] as TaskStatus[]).map(
              (status) => (
                <div key={status} className="flex items-center justify-between">
                  <dt className="text-xs text-ink-3">{TASK_STATUS_LABELS[status]}</dt>
                  <dd className="text-sm font-medium tabular-nums" data-numeric>
                    {counts[status === 'in_progress' ? 'inProgress' : status]}
                  </dd>
                </div>
              ),
            )}
          </dl>

          <p className="mt-4 border-t border-hairline pt-3 text-xs text-ink-3">
            Preparation progress counts completed tasks only. Blocked and
            in-progress tasks are not done yet.
          </p>
        </CardBody>
      </Card>

      <TaskFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={handleSubmit}
        busy={busy}
        error={formError}
        task={editing}
        defaultHackathonId={hackathon.id}
        hackathons={[hackathon]}
      />
    </div>
  )
}
