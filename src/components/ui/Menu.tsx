'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { MoreHorizontal } from 'lucide-react'
import { cn } from '@/lib/utils'
import { IconButton } from './IconButton'

export interface MenuItem {
  label: string
  icon?: ReactNode
  onSelect: () => void
  tone?: 'default' | 'danger'
  disabled?: boolean
}

/**
 * A small dropdown menu, used for the three-dot action menu on cards.
 * Closes on outside click or `Esc`.
 */
export function Menu({
  items,
  label = 'More actions',
  align = 'end',
  trigger,
}: {
  items: MenuItem[]
  label?: string
  align?: 'start' | 'end'
  trigger?: ReactNode
}) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return

    const onPointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }

    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  return (
    <div ref={containerRef} className="relative">
      {trigger ?? (
        <IconButton
          label={label}
          size="sm"
          aria-haspopup="menu"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          <MoreHorizontal className="h-4 w-4" strokeWidth={1.75} aria-hidden />
        </IconButton>
      )}

      {open ? (
        <div
          role="menu"
          className={cn(
            'absolute top-full z-30 mt-1 min-w-[11rem] overflow-hidden rounded-[var(--radius-control)]',
            'border border-hairline bg-surface p-1 shadow-[var(--shadow-pop)] animate-fade-in',
            align === 'end' ? 'right-0' : 'left-0',
          )}
        >
          {items.map((item) => (
            <button
              key={item.label}
              role="menuitem"
              type="button"
              disabled={item.disabled}
              onClick={() => {
                setOpen(false)
                item.onSelect()
              }}
              className={cn(
                'flex w-full items-center gap-2.5 rounded-md px-2.5 py-1.5 text-left text-sm',
                'transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50',
                item.tone === 'danger'
                  ? 'text-urgent hover:bg-urgent-soft'
                  : 'text-ink-2 hover:bg-surface-sunken hover:text-ink',
              )}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  )
}
