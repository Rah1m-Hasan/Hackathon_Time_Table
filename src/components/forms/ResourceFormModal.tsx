'use client'

import { useState } from 'react'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { Field, Input, Select } from '@/components/ui/Field'
import {
  RESOURCE_TYPES,
  RESOURCE_TYPE_LABELS,
  type Resource,
  type ResourceType,
} from '@/lib/domain/types'

export interface ResourceFormValues {
  label: string
  url: string
  type: ResourceType
}

export function toResourceFormValues(resource: Resource | null): ResourceFormValues {
  return {
    label: resource?.label ?? '',
    url: resource?.url ?? '',
    type: resource?.type ?? 'other',
  }
}

export function ResourceFormModal({
  open,
  onClose,
  onSubmit,
  busy,
  error,
  resource,
}: {
  open: boolean
  onClose: () => void
  onSubmit: (values: ResourceFormValues) => void
  busy: boolean
  error: string | null
  resource: Resource | null
}) {
  const [values, setValues] = useState<ResourceFormValues>(() =>
    toResourceFormValues(resource),
  )
  const [localError, setLocalError] = useState<string | null>(null)

  const [seed, setSeed] = useState(() => resource?.id ?? 'new')
  if (seed !== (resource?.id ?? 'new')) {
    setSeed(resource?.id ?? 'new')
    setValues(toResourceFormValues(resource))
    setLocalError(null)
  }

  const set = <K extends keyof ResourceFormValues>(
    key: K,
    value: ResourceFormValues[K],
  ) => setValues((current) => ({ ...current, [key]: value }))

  const handleSubmit = () => {
    if (!values.label.trim()) {
      setLocalError('Give the resource a label.')
      return
    }
    if (!/^https?:\/\/.+/i.test(values.url.trim())) {
      setLocalError('Enter a URL starting with http:// or https://')
      return
    }
    setLocalError(null)
    onSubmit({
      ...values,
      label: values.label.trim(),
      url: values.url.trim(),
    })
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={resource ? 'Edit resource' : 'Add resource'}
      description="Link the docs, repos and deployments for this hackathon."
      size="md"
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSubmit} disabled={busy}>
            {busy ? 'Saving…' : resource ? 'Save resource' : 'Add resource'}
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

        <Field label="Label" required htmlFor="resource-label">
          <Input
            id="resource-label"
            value={values.label}
            onChange={(event) => set('label', event.target.value)}
            placeholder="Project repository"
          />
        </Field>

        <Field label="URL" required htmlFor="resource-url">
          <Input
            id="resource-url"
            type="url"
            value={values.url}
            onChange={(event) => set('url', event.target.value)}
            placeholder="https://github.com/…"
          />
        </Field>

        <Field label="Type" htmlFor="resource-type">
          <Select
            id="resource-type"
            value={values.type}
            onChange={(event) => set('type', event.target.value as ResourceType)}
          >
            {RESOURCE_TYPES.map((type) => (
              <option key={type} value={type}>
                {RESOURCE_TYPE_LABELS[type]}
              </option>
            ))}
          </Select>
        </Field>
      </div>
    </Modal>
  )
}
