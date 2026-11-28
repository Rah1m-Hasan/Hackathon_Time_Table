'use client'

import { useEffect, useState } from 'react'
import { AlertTriangle } from 'lucide-react'
import { Modal } from './Modal'
import { Button } from './Button'

/**
 * A confirmation step for actions that cannot be undone. The destructive
 * action is deliberately not the default focus target.
 */
export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = 'Delete',
  armedLabel = 'Yes, delete permanently',
  busy = false,
}: {
  open: boolean
  onClose: () => void
  onConfirm: () => void
  title: string
  description: string
  confirmLabel?: string
  armedLabel?: string
  busy?: boolean
}) {
  const [armed, setArmed] = useState(false)

  // Re-arm every time the dialog is opened.
  useEffect(() => {
    if (open) setArmed(false)
  }, [open])

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button
            variant={armed ? 'danger' : 'primary'}
            onClick={() => {
              if (!armed) {
                // First click arms the button, so a stray click cannot delete.
                setArmed(true)
                return
              }
              onConfirm()
            }}
            disabled={busy}
          >
            {busy ? 'Working…' : armed ? confirmLabel : armedLabel}
          </Button>
        </>
      }
    >
      <div className="flex gap-3">
        <span
          className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-urgent-soft text-urgent"
          aria-hidden
        >
          <AlertTriangle className="h-4 w-4" strokeWidth={1.75} />
        </span>
        <p className="text-sm text-ink-2">{description}</p>
      </div>
    </Modal>
  )
}
