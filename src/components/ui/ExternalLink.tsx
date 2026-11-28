'use client'

import { cn } from '@/lib/utils'

/**
 * A link that opens in a new tab, with the standard accessibility attributes
 * and a visible external-link affordance.
 */
export function ExternalLink({
  href,
  children,
  className,
  icon,
}: {
  href: string | null | undefined
  children: React.ReactNode
  className?: string
  icon?: React.ReactNode
}) {
  if (!href) return null

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        'inline-flex items-center gap-1.5 text-ink-2 transition-colors duration-150',
        'hover:text-accent',
        className,
      )}
    >
      {children}
      {icon}
    </a>
  )
}
