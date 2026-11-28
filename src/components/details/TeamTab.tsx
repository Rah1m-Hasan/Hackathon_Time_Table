'use client'

import { useState } from 'react'
import { Mail, Pencil, Plus, Trash2, UserRound } from 'lucide-react'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { IconButton } from '@/components/ui/IconButton'
import { useToast } from '@/components/ui/Toast'
import { useApp } from '@/lib/store/useApp'
import type { Hackathon, TeamMember } from '@/lib/domain/types'
import {
  TeamMemberFormModal,
  type TeamMemberFormValues,
} from '@/components/forms/TeamMemberFormModal'

export function TeamTab({
  hackathon,
  members,
}: {
  hackathon: Hackathon
  members: TeamMember[]
}) {
  const { actions } = useApp()
  const toast = useToast()
  const [editing, setEditing] = useState<TeamMember | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const openCreate = () => {
    setEditing(null)
    setFormError(null)
    setFormOpen(true)
  }

  const handleSubmit = async (values: TeamMemberFormValues) => {
    setBusy(true)
    setFormError(null)
    try {
      const payload = {
        hackathonId: hackathon.id,
        name: values.name,
        role: values.role,
        email: values.email,
        responsibility: values.responsibility,
      }
      if (editing) {
        await actions.updateTeamMember(editing.id, payload)
        toast.success('Team member updated', values.name)
      } else {
        await actions.createTeamMember(payload)
        toast.success('Team member added', values.name)
      }
      setFormOpen(false)
    } catch (cause) {
      setFormError(cause instanceof Error ? cause.message : 'Could not save the member')
    } finally {
      setBusy(false)
    }
  }

  const remove = async (member: TeamMember) => {
    if (!window.confirm(`Remove ${member.name} from the team?`)) return
    try {
      await actions.deleteTeamMember(member.id)
      toast.success('Team member removed')
    } catch (cause) {
      toast.error(
        'Could not remove the team member',
        cause instanceof Error ? cause.message : undefined,
      )
    }
  }

  return (
    <Card>
      <CardHeader
        title="Team"
        description={
          hackathon.teamName
            ? `${hackathon.teamName} · ${members.length} member${members.length === 1 ? '' : 's'}`
            : `${members.length} member${members.length === 1 ? '' : 's'}`
        }
        action={
          <Button size="sm" variant="primary" onClick={openCreate}>
            <Plus className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
            Add member
          </Button>
        }
      />
      <CardBody>
        {members.length === 0 ? (
          <EmptyState
            icon={<UserRound className="h-5 w-5" strokeWidth={1.75} aria-hidden />}
            title="No team members"
            description="Track who is working on this hackathon and what they own."
            action={
              <Button size="sm" variant="primary" onClick={openCreate}>
                Add the first member
              </Button>
            }
          />
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {members.map((member) => (
              <li
                key={member.id}
                className="rounded-control border border-hairline p-3.5 transition-colors hover:bg-surface-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent-soft text-xs font-semibold text-accent-ink">
                      {member.name.trim().slice(0, 2).toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-ink">
                        {member.name}
                      </p>
                      <p className="truncate text-xs text-ink-3">
                        {member.role ?? 'No role set'}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <IconButton
                      label={`Edit ${member.name}`}
                      size="sm"
                      onClick={() => {
                        setEditing(member)
                        setFormError(null)
                        setFormOpen(true)
                      }}
                    >
                      <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
                    </IconButton>
                    <IconButton
                      label={`Remove ${member.name}`}
                      size="sm"
                      tone="danger"
                      onClick={() => void remove(member)}
                    >
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
                    </IconButton>
                  </div>
                </div>

                {member.responsibility ? (
                  <p className="mt-2.5 text-xs leading-relaxed text-ink-2">
                    {member.responsibility}
                  </p>
                ) : null}

                {member.email ? (
                  <a
                    href={`mailto:${member.email}`}
                    className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-accent hover:underline"
                  >
                    <Mail className="h-3 w-3" strokeWidth={1.75} aria-hidden />
                    {member.email}
                  </a>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </CardBody>

      <TeamMemberFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={handleSubmit}
        busy={busy}
        error={formError}
        member={editing}
      />
    </Card>
  )
}
