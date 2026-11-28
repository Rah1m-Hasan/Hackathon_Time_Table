'use client'

import { cn } from '@/lib/utils'

export interface SegmentedOption<T extends string> {
  value: T
  label: string
  icon?: React.ReactNode
}

/**
 * A compact set of mutually exclusive options — used for the grid/list
 * layout toggle and the calendar month/week switch.
 */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  className,
  ariaLabel,
}: {
  options: SegmentedOption<T>[]
  value: T
  onChange: (value: T) => void
  className?: string
  ariaLabel?: string
}) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={cn(
        'inline-flex items-center gap-0.5 rounded-[var(--radius-control)] border border-hairline bg-surface-sunken p-0.5',
        className,
      )}
    >
      {options.map((option) => {
        const active = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            title={option.label}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-[7px] px-2 py-1 text-xs font-medium',
              'transition-colors duration-150',
              active
                ? 'bg-surface text-ink shadow-[0_1px_2px_rgb(16_24_40/0.06)]'
                : 'text-ink-3 hover:text-ink-2',
            )}
          >
            {option.icon}
            <span className="hidden sm:inline">{option.label}</span>
          </button>
        )
      })}
    </div>
  )
}
