'use client'

import Link from 'next/link'
import type { Route } from 'next'
import { usePathname, useSearchParams } from 'next/navigation'
import { cn } from '@/lib/utils'
import { NAV_GROUPS, type NavItem } from './nav-items'
import { useApp } from '@/lib/store/useApp'
import { resolveStatus } from '@/lib/domain/status'

/** The number of live hackathons in each lifecycle bucket. */
function useCounts() {
  const { data, now } = useApp()

  return data.hackathons.reduce(
    (acc, hackathon) => {
      if (hackathon.isArchived || hackathon.isDraft) return acc
      acc[resolveStatus(hackathon, now)] += 1
      return acc
    },
    { future: 0, ongoing: 0, completed: 0, all: 0 },
  )
}

function isActive(item: NavItem, pathname: string, params: URLSearchParams): boolean {
  const [path, query] = item.href.split('?')
  if (path !== pathname) return false
  if (!query) return true

  const paramsFromQuery = new URLSearchParams(query)
  // A preset tab is active when the query matches.
  for (const [key, value] of paramsFromQuery) {
    if (params.get(key) !== value) return false
  }
  return true
}

export function Sidebar({
  collapsed,
  onNavigate,
}: {
  collapsed: boolean
  onNavigate?: () => void
}) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const counts = useCounts()

  const countFor = (item: NavItem) => {
    if (!item.preset) return undefined
    if (item.preset === 'all') return counts.all
    return counts[item.preset as 'future' | 'ongoing' | 'completed']
  }

  return (
    <div className="flex h-full flex-col bg-surface">
      <div
        className={cn(
          'flex h-14 shrink-0 items-center border-b border-hairline',
          collapsed ? 'justify-center px-2' : 'gap-2.5 px-4',
        )}
      >
        <span
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[7px] bg-accent text-xs font-bold text-white"
          aria-hidden
        >
          HC
        </span>
        {!collapsed ? (
          <span className="min-w-0 truncate text-sm font-semibold tracking-tight">
            Hackathon
            <span className="text-ink-3"> Command</span>
          </span>
        ) : null}
      </div>

      <nav
        aria-label="Main"
        className="scrollbar-thin flex-1 overflow-y-auto px-2 py-3"
      >
        {NAV_GROUPS.map((group) => (
          <div key={group.label} className="mb-4 last:mb-0">
            {!collapsed ? (
              <p className="mb-1 px-2 text-2xs font-semibold tracking-wider text-ink-3 uppercase">
                {group.label}
              </p>
            ) : (
              <div className="mx-2 mb-2 h-px bg-hairline" />
            )}

            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const active = isActive(item, pathname, searchParams)
                const count = countFor(item)
                const Icon = item.icon

                return (
                  <li key={item.href}>
                    <Link
                      href={item.href as Route}
                      onClick={onNavigate}
                      aria-current={active ? 'page' : undefined}
                      title={collapsed ? item.label : undefined}
                      className={cn(
                        'group flex items-center rounded-[var(--radius-control)] text-sm transition-colors duration-150',
                        collapsed ? 'h-9 w-9 justify-center' : 'gap-2.5 px-2.5 py-1.5',
                        active
                          ? 'bg-accent-soft font-medium text-accent-ink'
                          : 'text-ink-2 hover:bg-surface-sunken hover:text-ink',
                      )}
                    >
                      <Icon
                        className="h-4 w-4 shrink-0"
                        strokeWidth={active ? 2 : 1.75}
                        aria-hidden
                      />
                      {!collapsed ? (
                        <>
                          <span className="min-w-0 flex-1 truncate">{item.label}</span>
                          {count !== undefined && count > 0 ? (
                            <span
                              className={cn(
                                'rounded-full px-1.5 py-0.5 text-2xs tabular-nums',
                                active
                                  ? 'bg-accent/15 text-accent-ink'
                                  : 'bg-surface-sunken text-ink-3',
                              )}
                            >
                              {count}
                            </span>
                          ) : null}
                        </>
                      ) : null}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </nav>

      {!collapsed ? (
        <div className="shrink-0 border-t border-hairline px-4 py-3">
          <p className="text-2xs leading-relaxed text-ink-3">
            Sample records are badged. Clear them any time from Settings.
          </p>
        </div>
      ) : null}
    </div>
  )
}
