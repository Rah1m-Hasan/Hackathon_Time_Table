'use client'

import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export function Card({
  children,
  className,
  as: Tag = 'div',
}: {
  children: ReactNode
  className?: string
  as?: 'div' | 'section' | 'article' | 'aside'
}) {
  return (
    <Tag
      className={cn(
        // min-w-0 keeps a card from forcing its grid track wider than the
        // viewport when its content contains long, unbreakable text.
        'min-w-0 rounded-[var(--radius-card)] border border-hairline bg-surface shadow-[var(--shadow-card)]',
        className,
      )}
    >
      {children}
    </Tag>
  )
}

export function CardHeader({
  title,
  description,
  action,
  icon,
  className,
}: {
  title: ReactNode
  description?: ReactNode
  action?: ReactNode
  icon?: ReactNode
  className?: string
}) {
  return (
    <div className={cn('flex items-start justify-between gap-4 px-4 pt-4 pb-3', className)}>
      <div className="min-w-0">
        <h2 className="flex items-center gap-1.5 text-sm font-semibold tracking-tight">
          {icon}
          {title}
        </h2>
        {description ? (
          <p className="mt-0.5 text-xs text-ink-3">{description}</p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  )
}

export function CardBody({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('px-4 pb-4', className)}>{children}</div>
}
