'use client'

import { useState } from 'react'
import {
  BookOpen,
  Code2,
  ExternalLink,
  PenTool,
  FileText,
  Link2,
  MonitorPlay,
  Pencil,
  Plus,
  Rocket,
  Trash2,
} from 'lucide-react'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { EmptyState } from '@/components/ui/EmptyState'
import { IconButton } from '@/components/ui/IconButton'
import { useToast } from '@/components/ui/Toast'
import { useApp } from '@/lib/store/useApp'
import {
  RESOURCE_TYPE_LABELS,
  type Hackathon,
  type Resource,
  type ResourceType,
} from '@/lib/domain/types'
import {
  ResourceFormModal,
  type ResourceFormValues,
} from '@/components/forms/ResourceFormModal'

const TYPE_ICONS: Record<ResourceType, typeof Link2> = {
  github: Code2,
  documentation: BookOpen,
  figma: PenTool,
  slides: FileText,
  demo_video: MonitorPlay,
  deployment: Rocket,
  other: Link2,
}

export function ResourcesTab({
  hackathon,
  resources,
}: {
  hackathon: Hackathon
  resources: Resource[]
}) {
  const { actions } = useApp()
  const toast = useToast()
  const [editing, setEditing] = useState<Resource | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const openCreate = () => {
    setEditing(null)
    setFormError(null)
    setFormOpen(true)
  }

  const handleSubmit = async (values: ResourceFormValues) => {
    setBusy(true)
    setFormError(null)
    try {
      const payload = {
        hackathonId: hackathon.id,
        label: values.label,
        url: values.url,
        type: values.type,
      }
      if (editing) {
        await actions.updateResource(editing.id, payload)
        toast.success('Resource updated', values.label)
      } else {
        await actions.createResource(payload)
        toast.success('Resource added', values.label)
      }
      setFormOpen(false)
    } catch (cause) {
      setFormError(cause instanceof Error ? cause.message : 'Could not save the resource')
    } finally {
      setBusy(false)
    }
  }

  const remove = async (resource: Resource) => {
    if (!window.confirm(`Delete the resource "${resource.label}"?`)) return
    try {
      await actions.deleteResource(resource.id)
      toast.success('Resource deleted')
    } catch (cause) {
      toast.error(
        'Could not delete the resource',
        cause instanceof Error ? cause.message : undefined,
      )
    }
  }

  return (
    <Card>
      <CardHeader
        title="Resources"
        description="Repos, docs, designs, slides, demo videos and deployments."
        action={
          <Button size="sm" variant="primary" onClick={openCreate}>
            <Plus className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
            Add resource
          </Button>
        }
      />
      <CardBody>
        {resources.length === 0 ? (
          <EmptyState
            icon={<Link2 className="h-5 w-5" strokeWidth={1.75} aria-hidden />}
            title="No resources linked"
            description="Keep the repository, rulebook, slides and deployment in one place."
            action={
              <Button size="sm" variant="primary" onClick={openCreate}>
                Add the first resource
              </Button>
            }
          />
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {resources.map((resource) => {
              const Icon = TYPE_ICONS[resource.type]
              return (
                <li
                  key={resource.id}
                  className="flex items-start gap-3 rounded-control border border-hairline p-3.5 transition-colors hover:bg-surface-2"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-control bg-surface-sunken text-ink-2">
                    <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden />
                  </span>

                  <div className="min-w-0 flex-1">
                    <a
                      href={resource.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-ink hover:text-accent hover:underline"
                    >
                      <span className="truncate">{resource.label}</span>
                      <ExternalLink className="h-3 w-3 shrink-0" strokeWidth={1.75} aria-hidden />
                    </a>
                    <p className="mt-0.5 truncate text-xs text-ink-3">{resource.url}</p>
                    <Badge tone="neutral" className="mt-1.5">
                      {RESOURCE_TYPE_LABELS[resource.type]}
                    </Badge>
                  </div>

                  <div className="flex shrink-0 gap-1">
                    <IconButton
                      label={`Edit ${resource.label}`}
                      size="sm"
                      onClick={() => {
                        setEditing(resource)
                        setFormError(null)
                        setFormOpen(true)
                      }}
                    >
                      <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
                    </IconButton>
                    <IconButton
                      label={`Delete ${resource.label}`}
                      size="sm"
                      tone="danger"
                      onClick={() => void remove(resource)}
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

      <ResourceFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={handleSubmit}
        busy={busy}
        error={formError}
        resource={editing}
      />
    </Card>
  )
}
