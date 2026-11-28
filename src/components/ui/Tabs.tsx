'use client'

import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export interface TabItem {
  value: string
  label: string
  count?: number
  icon?: ReactNode
}

/**
 * A tab strip. The tabs are real buttons with `role="tab"`, and the active
 * one is marked with `aria-selected`.
 */
export function Tabs({
  items,
  value,
  onChange,
  className,
  size = 'md',
}: {
  items: TabItem[]
  value: string
  onChange: (value: string) => void
  className?: string
  size?: 'sm' | 'md'
}) {
  return (
    <div
      role="tablist"
      className={cn(
        'scrollbar-thin flex gap-1 overflow-x-auto border-b border-hairline',
        className,
      )}
    >
      {items.map((item) => {
        const active = item.value === value
        return (
          <button
            key={item.value}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => onChange(item.value)}
            className={cn(
              'relative inline-flex items-center gap-1.5 whitespace-nowrap font-medium',
              'transition-colors duration-150',
              size === 'sm' ? 'px-2.5 py-2 text-xs' : 'px-3 py-2.5 text-sm',
              active ? 'text-ink' : 'text-ink-3 hover:text-ink-2',
            )}
          >
            {item.icon}
            {item.label}
            {item.count !== undefined ? (
              <span
                className={cn(
                  'rounded-full px-1.5 py-0.5 text-2xs tabular-nums',
                  active ? 'bg-accent-soft text-accent-ink' : 'bg-surface-sunken text-ink-3',
                )}
              >
                {item.count}
              </span>
            ) : null}
            {active ? (
              <span className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-accent" />
            ) : null}
          </button>
        )
      })}
    </div>
  )
}
