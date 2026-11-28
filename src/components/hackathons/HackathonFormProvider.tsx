'use client'

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { Modal } from '@/components/ui/Modal'
import { useToast } from '@/components/ui/Toast'
import { useApp } from '@/lib/store/useApp'
import { HackathonForm, type HackathonFormPayload } from './HackathonForm'
import type { Hackathon, Milestone } from '@/lib/domain/types'

interface HackathonFormContextValue {
  /** Open the form to create a new hackathon. */
  openCreate: (seed?: Partial<Hackathon>) => void
  /** Open the form to edit an existing hackathon. */
  openEdit: (id: string) => void
}

const HackathonFormContext = createContext<HackathonFormContextValue | null>(null)

export function HackathonFormProvider({ children }: { children: ReactNode }) {
  const { data, actions } = useApp()
  const toast = useToast()
  const [open, setOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [seed, setSeed] = useState<Partial<Hackathon> | undefined>(undefined)
  const [busy, setBusy] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const openCreate = useCallback((initial?: Partial<Hackathon>) => {
    setEditingId(null)
    setSeed(initial)
    setFormError(null)
    setOpen(true)
  }, [])

  const openEdit = useCallback((id: string) => {
    setEditingId(id)
    setSeed(undefined)
    setFormError(null)
    setOpen(true)
  }, [])

  const close = useCallback(() => {
    setOpen(false)
    setEditingId(null)
    setSeed(undefined)
    setFormError(null)
  }, [])

  const editing = editingId ? (data.hackathons.find((h) => h.id === editingId) ?? null) : null
  const editingMilestones: Milestone[] = editingId
    ? data.milestones.filter((m) => m.hackathonId === editingId)
    : []

  const handleSubmit = async (payload: HackathonFormPayload, asDraft: boolean) => {
    setBusy(true)
    setFormError(null)

    try {
      const values = { ...payload.values, isDraft: asDraft }

      if (editingId) {
        await actions.updateHackathon(editingId, values)
        toast.success('Hackathon updated', editing?.title ?? undefined)
      } else {
        await actions.createHackathon(values)
        toast.success(
          asDraft ? 'Saved as draft' : 'Hackathon added',
          asDraft
            ? 'It stays out of the main tabs until you finish it.'
            : values.title,
        )
      }

      close()
    } catch (cause) {
      setFormError(cause instanceof Error ? cause.message : 'Could not save the hackathon')
    } finally {
      setBusy(false)
    }
  }

  const value = useMemo<HackathonFormContextValue>(
    () => ({ openCreate, openEdit }),
    [openCreate, openEdit],
  )

  return (
    <HackathonFormContext.Provider value={value}>
      {children}

      <Modal
        open={open}
        onClose={close}
        size="xl"
        title={editingId ? 'Edit hackathon' : 'Add hackathon'}
        description={
          editingId
            ? 'Update the details for this hackathon.'
            : 'Only the title is required — you can fill in the rest later.'
        }
      >
        <HackathonForm
          key={editingId ?? 'new'}
          hackathon={editing ?? (seed ? ({ ...seed } as Hackathon) : null)}
          milestones={editingMilestones}
          busy={busy}
          formError={formError}
          onSubmit={handleSubmit}
          onCancel={close}
        />
      </Modal>
    </HackathonFormContext.Provider>
  )
}

export function useHackathonForm(): HackathonFormContextValue {
  const context = useContext(HackathonFormContext)
  if (!context) {
    throw new Error('useHackathonForm must be used inside <HackathonFormProvider>')
  }
  return context
}
