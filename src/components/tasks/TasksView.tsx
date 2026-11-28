'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import {
  Check,
  CheckSquare,
  Circle,
  Clock,
  ListChecks,
  Pencil,
  Plus,
  Search,
  Square,
  Trash2,
} from 'lucide-react'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { EmptyState } from '@/components/ui/EmptyState'
import { IconButton } from '@/components/ui/IconButton'
import { Input, Select } from '@/components/ui/Field'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { useToast } from '@/components/ui/Toast'
import { useApp } from '@/lib/store/useApp'
import { preparationProgress, taskCounts } from '@/lib/domain/status'
import { formatDateTime } from '@/lib/domain/dates'
import { taskDaysLeft } from '@/lib/domain/sort'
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
import {
  TaskFormModal,
  type TaskFormValues,
} from '@/components/forms/TaskFormModal'

type Layout = 'board' | 'list'

const STATUS_ICONS: Record<TaskStatus, typeof Circle> = {
  todo: Square,
  in_progress: Circle,
  completed: CheckSquare,
  blocked: Clock,
}

export function TasksView() {
  const { data, actions, now } = useApp()
  const toast = useToast()
  const [layout, setLayout] = useState<Layout>('board')
  const [query, setQuery] = useState('')
  const [hackathonId, setHackathonId] = useState('all')
  const [priority, setPriority] = useState<Priority | 'all'>('all')
  const [editing, setEditing] = useState<Task | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [dragging, setDragging] = useState<string | null>(null)

  const hackathons = useMemo(
    () => data.hackathons.filter((h) => !h.isArchived && !h.isDraft),
    [data.hackathons],
  )

  const tasks = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return data.tasks.filter((task) => {
      if (hackathonId === 'global' && task.hackathonId !== null) return false
      if (hackathonId !== 'all' && hackathonId !== 'global' && task.hackathonId !== hackathonId) {
        return false
      }
      if (priority !== 'all' && task.priority !== priority) return false
      if (!needle) return true
      return (
        task.title.toLowerCase().includes(needle) ||
        (task.description ?? '').toLowerCase().includes(needle) ||
        (task.assignedTo ?? '').toLowerCase().includes(needle)
      )
    })
  }, [data.tasks, query, hackathonId, priority])

  const counts = taskCounts(tasks)
  const titleOf = (id: string | null) =>
    id ? (data.hackathons.find((h) => h.id === id)?.title ?? 'Unknown') : 'General'

  const openCreate = () => {
    setEditing(null)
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

  const move = async (task: Task, status: TaskStatus) => {
    if (task.status === status) return
    try {
      await actions.updateTask(task.id, { status })
    } catch (cause) {
      toast.error(
        'Could not move the task',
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

  const byHackathon = useMemo(() => {
    const map = new Map<string, Task[]>()
    for (const task of tasks) {
      if (!task.hackathonId) continue
      const list = map.get(task.hackathonId) ?? []
      list.push(task)
      map.set(task.hackathonId, list)
    }
    return map
  }, [tasks])

  return (
    <div className="mx-auto max-w-[1400px] space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Preparation Tasks</h1>
          <p className="mt-1 text-sm text-ink-3">
            {counts.total} task{counts.total === 1 ? '' : 's'} · {counts.completed} done ·{' '}
            {counts.blocked} blocked
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <SegmentedControl
            options={[
              { value: 'board', label: 'Board' },
              { value: 'list', label: 'List' },
            ]}
            value={layout}
            onChange={setLayout}
            ariaLabel="Task layout"
          />
          <Button size="sm" variant="primary" onClick={openCreate}>
            <Plus className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
            Add task
          </Button>
        </div>
      </header>

      <Card>
        <CardBody>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-ink-3"
                strokeWidth={1.75}
                aria-hidden
              />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search tasks"
                aria-label="Search tasks"
                className="pl-8"
              />
            </div>

            <Select
              value={hackathonId}
              onChange={(event) => setHackathonId(event.target.value)}
              aria-label="Filter by hackathon"
            >
              <option value="all">All hackathons</option>
              <option value="global">General tasks only</option>
              {hackathons.map((hackathon) => (
                <option key={hackathon.id} value={hackathon.id}>
                  {hackathon.title}
                </option>
              ))}
            </Select>

            <Select
              value={priority}
              onChange={(event) => setPriority(event.target.value as Priority | 'all')}
              aria-label="Filter by priority"
            >
              <option value="all">Any priority</option>
              {PRIORITIES.map((value) => (
                <option key={value} value={value}>
                  {PRIORITY_LABELS[value]}
                </option>
              ))}
            </Select>
          </div>
        </CardBody>
      </Card>

      {tasks.length === 0 ? (
        <EmptyState
          icon={<ListChecks className="h-5 w-5" strokeWidth={1.75} aria-hidden />}
          title="No tasks match"
          description="Adjust the filters, or add a preparation task to get going."
          action={
            <Button size="sm" variant="primary" onClick={openCreate}>
              Add task
            </Button>
          }
        />
      ) : layout === 'board' ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {TASK_STATUSES.map((status) => {
            const columnTasks = tasks.filter((task) => task.status === status)
            const Icon = STATUS_ICONS[status]
            return (
              <section
                key={status}
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => {
                  event.preventDefault()
                  const id = event.dataTransfer.getData('text/plain') || dragging
                  const task = tasks.find((t) => t.id === id)
                  if (task) void move(task, status)
                  setDragging(null)
                }}
                className="rounded-card border border-hairline bg-surface-2 p-3"
              >
                <header className="mb-3 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink">
                    <Icon className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
                    {TASK_STATUS_LABELS[status]}
                  </span>
                  <span className="text-2xs text-ink-3" data-numeric>
                    {columnTasks.length}
                  </span>
                </header>

                <ul className="space-y-2">
                  {columnTasks.map((task) => (
                    <li key={task.id}>
                      <TaskCard
                        task={task}
                        hackathonTitle={titleOf(task.hackathonId)}
                        now={now}
                        dragging={dragging === task.id}
                        onDragStart={() => setDragging(task.id)}
                        onEdit={() => {
                          setEditing(task)
                          setFormError(null)
                          setFormOpen(true)
                        }}
                        onDelete={() => void remove(task)}
                        onToggle={() =>
                          void move(task, task.status === 'completed' ? 'todo' : 'completed')
                        }
                      />
                    </li>
                  ))}
                </ul>

                {columnTasks.length === 0 ? (
                  <p className="rounded-control border border-dashed border-hairline-strong px-3 py-4 text-center text-2xs text-ink-3">
                    Drop tasks here
                  </p>
                ) : null}
              </section>
            )
          })}
        </div>
      ) : (
        <Card>
          <CardHeader title="Tasks" description={`${tasks.length} in view`} />
          <CardBody>
            <ul className="divide-y divide-hairline">
              {tasks.map((task) => (
                <li key={task.id} className="flex flex-wrap items-start gap-3 py-3 first:pt-0 last:pb-0">
                  <button
                    type="button"
                    onClick={() => void move(task, task.status === 'completed' ? 'todo' : 'completed')}
                    aria-label={
                      task.status === 'completed'
                        ? `Mark "${task.title}" as not done`
                        : `Mark "${task.title}" as done`
                    }
                    className={
                      task.status === 'completed'
                        ? 'mt-0.5 text-ongoing'
                        : 'mt-0.5 text-ink-3 hover:text-ink'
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
                    <p className="mt-0.5 text-xs text-ink-3">
                      <Link
                        href={task.hackathonId ? `/hackathons/${task.hackathonId}` : '/tasks'}
                        className="hover:text-accent hover:underline"
                      >
                        {titleOf(task.hackathonId)}
                      </Link>
                      {task.assignedTo ? ` · ${task.assignedTo}` : ''}
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      <Badge tone="neutral">{TASK_STATUS_LABELS[task.status]}</Badge>
                      {task.priority !== 'medium' ? (
                        <Badge tone={task.priority === 'high' ? 'urgent' : 'neutral'}>
                          {PRIORITY_LABELS[task.priority]}
                        </Badge>
                      ) : null}
                      {task.dueDate ? (
                        <Badge
                          tone={
                            task.status !== 'completed' &&
                            (taskDaysLeft(task.dueDate, now) ?? 1) < 0
                              ? 'urgent'
                              : 'neutral'
                          }
                        >
                          {formatDateTime(task.dueDate)}
                        </Badge>
                      ) : null}
                    </div>
                  </div>

                  <div className="flex shrink-0 gap-1">
                    <IconButton
                      label="Edit task"
                      size="sm"
                      onClick={() => {
                        setEditing(task)
                        setFormError(null)
                        setFormOpen(true)
                      }}
                    >
                      <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
                    </IconButton>
                    <IconButton label="Delete task" size="sm" tone="danger" onClick={() => void remove(task)}>
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
                    </IconButton>
                  </div>
                </li>
              ))}
            </ul>
          </CardBody>
        </Card>
      )}

      {byHackathon.size > 0 ? (
        <Card>
          <CardHeader
            title="Preparation by hackathon"
            description="How ready each hackathon is, based on its tasks."
          />
          <CardBody>
            <ul className="space-y-3">
              {[...byHackathon.entries()].map(([id, list]) => {
                const hackathon = data.hackathons.find((h) => h.id === id)
                const progress = preparationProgress(list)
                return (
                  <li key={id}>
                    <div className="flex items-baseline justify-between gap-3">
                      <Link
                        href={`/hackathons/${id}`}
                        className="truncate text-sm font-medium text-ink hover:text-accent hover:underline"
                      >
                        {hackathon?.title ?? 'Unknown hackathon'}
                      </Link>
                      <span className="shrink-0 text-xs font-medium tabular-nums" data-numeric>
                        {progress}%
                      </span>
                    </div>
                    <ProgressBar value={progress} tone="accent" className="mt-1.5" />
                  </li>
                )
              })}
            </ul>
          </CardBody>
        </Card>
      ) : null}

      <TaskFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={handleSubmit}
        busy={busy}
        error={formError}
        task={editing}
        defaultHackathonId=""
        hackathons={hackathons}
      />
    </div>
  )
}

function TaskCard({
  task,
  hackathonTitle,
  now,
  dragging,
  onDragStart,
  onEdit,
  onDelete,
  onToggle,
}: {
  task: Task
  hackathonTitle: string
  now: Date
  dragging: boolean
  onDragStart: () => void
  onEdit: () => void
  onDelete: () => void
  onToggle: () => void
}) {
  const daysLeft = taskDaysLeft(task.dueDate, now)
  const overdue = task.status !== 'completed' && daysLeft !== null && daysLeft < 0

  return (
    <div
      draggable
      onDragStart={(event) => {
        event.dataTransfer.setData('text/plain', task.id)
        event.dataTransfer.effectAllowed = 'move'
        onDragStart()
      }}
      className={
        dragging
          ? 'rounded-control border border-accent bg-surface p-2.5 opacity-60 shadow-[var(--shadow-card)]'
          : 'cursor-grab rounded-control border border-hairline bg-surface p-2.5 shadow-[var(--shadow-card)] transition-shadow hover:shadow-[var(--shadow-pop)]'
      }
    >
      <div className="flex items-start gap-2">
        <button
          type="button"
          onClick={onToggle}
          aria-label={task.status === 'completed' ? 'Mark as not done' : 'Mark as done'}
          className={
            task.status === 'completed'
              ? 'mt-0.5 shrink-0 text-ongoing'
              : 'mt-0.5 shrink-0 text-ink-3 hover:text-ink'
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
                ? 'text-xs font-medium text-ink-3 line-through'
                : 'text-xs font-medium text-ink'
            }
          >
            {task.title}
          </p>
          <p className="mt-0.5 truncate text-2xs text-ink-3">{hackathonTitle}</p>

          <div className="mt-1.5 flex flex-wrap items-center gap-1">
            {task.priority !== 'medium' ? (
              <Badge tone={task.priority === 'high' ? 'urgent' : 'neutral'}>
                {PRIORITY_LABELS[task.priority]}
              </Badge>
            ) : null}
            {task.assignedTo ? <Badge tone="neutral">{task.assignedTo}</Badge> : null}
            {task.dueDate ? (
              <Badge tone={overdue ? 'urgent' : 'neutral'}>
                <Clock className="h-3 w-3" strokeWidth={1.75} aria-hidden />
                {formatDateTime(task.dueDate)}
              </Badge>
            ) : null}
          </div>
        </div>

        <div className="flex shrink-0 flex-col gap-1">
          <IconButton label="Edit task" size="sm" onClick={onEdit}>
            <Pencil className="h-3 w-3" strokeWidth={1.75} aria-hidden />
          </IconButton>
          <IconButton label="Delete task" size="sm" tone="danger" onClick={onDelete}>
            <Trash2 className="h-3 w-3" strokeWidth={1.75} aria-hidden />
          </IconButton>
        </div>
      </div>
    </div>
  )
}
