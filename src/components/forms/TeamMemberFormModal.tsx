'use client'

import { useState } from 'react'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { Field, Input, Textarea } from '@/components/ui/Field'
import type { TeamMember } from '@/lib/domain/types'

/** The raw form state — every field is a string while it is being edited. */
interface TeamMemberFormState {
  name: string
  role: string
  email: string
  responsibility: string
}

/** The values handed back to the caller, ready to be persisted. */
export interface TeamMemberFormValues {
  name: string
  role: string | null
  email: string | null
  responsibility: string | null
}

export function toTeamMemberFormValues(
  member: TeamMember | null,
): TeamMemberFormState {
  return {
    name: member?.name ?? '',
    role: member?.role ?? '',
    email: member?.email ?? '',
    responsibility: member?.responsibility ?? '',
  }
}

export function TeamMemberFormModal({
  open,
  onClose,
  onSubmit,
  busy,
  error,
  member,
}: {
  open: boolean
  onClose: () => void
  onSubmit: (values: TeamMemberFormValues) => void
  busy: boolean
  error: string | null
  member: TeamMember | null
}) {
  const [values, setValues] = useState<TeamMemberFormState>(() =>
    toTeamMemberFormValues(member),
  )
  const [localError, setLocalError] = useState<string | null>(null)

  const [seed, setSeed] = useState(() => member?.id ?? 'new')
  if (seed !== (member?.id ?? 'new')) {
    setSeed(member?.id ?? 'new')
    setValues(toTeamMemberFormValues(member))
    setLocalError(null)
  }

  const set = <K extends keyof TeamMemberFormState>(
    key: K,
    value: TeamMemberFormState[K],
  ) => setValues((current) => ({ ...current, [key]: value }))

  const handleSubmit = () => {
    if (!values.name.trim()) {
      setLocalError('Enter a name.')
      return
    }
    if (values.email.trim() && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(values.email.trim())) {
      setLocalError('Enter a valid email address, or leave it empty.')
      return
    }
    setLocalError(null)
    onSubmit({
      ...values,
      name: values.name.trim(),
      role: values.role.trim() || null,
      email: values.email.trim() || null,
      responsibility: values.responsibility.trim() || null,
    })
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={member ? 'Edit team member' : 'Add team member'}
      description="Who is on this team, and what are they responsible for?"
      size="md"
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSubmit} disabled={busy}>
            {busy ? 'Saving…' : member ? 'Save member' : 'Add member'}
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

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Name" required htmlFor="member-name">
            <Input
              id="member-name"
              value={values.name}
              onChange={(event) => set('name', event.target.value)}
              placeholder="Rafi Ahmed"
            />
          </Field>

          <Field label="Role" htmlFor="member-role">
            <Input
              id="member-role"
              value={values.role}
              onChange={(event) => set('role', event.target.value)}
              placeholder="Backend"
            />
          </Field>
        </div>

        <Field label="Email" htmlFor="member-email">
          <Input
            id="member-email"
            type="email"
            value={values.email}
            onChange={(event) => set('email', event.target.value)}
            placeholder="name@example.com"
          />
        </Field>

        <Field label="Responsibility" htmlFor="member-responsibility">
          <Textarea
            id="member-responsibility"
            rows={3}
            value={values.responsibility}
            onChange={(event) => set('responsibility', event.target.value)}
            placeholder="Owns the API and the deployment pipeline"
          />
        </Field>
      </div>
    </Modal>
  )
}
