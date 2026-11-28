'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Menu as MenuIcon, PanelLeftClose, PanelLeftOpen, Plus, Search } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { IconButton } from '@/components/ui/IconButton'
import { ThemeToggle } from './ThemeToggle'
import { NotificationBell } from './NotificationBell'
import { useHackathonForm } from '@/components/hackathons/HackathonFormProvider'
import { cn } from '@/lib/utils'

export function Topbar({
  collapsed,
  onToggleCollapse,
  onOpenDrawer,
}: {
  collapsed: boolean
  onToggleCollapse: () => void
  onOpenDrawer: () => void
}) {
  const router = useRouter()
  const { openCreate } = useHackathonForm()
  const [query, setQuery] = useState('')

  const submitSearch = (event: React.FormEvent) => {
    event.preventDefault()
    const term = query.trim()
    router.push(term ? `/hackathons?search=${encodeURIComponent(term)}` : '/hackathons')
  }

  // Keep the field in step with the URL when the page changes.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    setQuery(params.get('search') ?? '')
  }, [])

  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-2 border-b border-hairline bg-surface/85 px-3 backdrop-blur-md sm:px-5">
      <IconButton
        label="Open navigation"
        className="lg:hidden"
        onClick={onOpenDrawer}
      >
        <MenuIcon className="h-4.5 w-4.5" strokeWidth={1.75} aria-hidden />
      </IconButton>

      <IconButton
        label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        className="hidden lg:inline-flex"
        onClick={onToggleCollapse}
      >
        {collapsed ? (
          <PanelLeftOpen className="h-4 w-4" strokeWidth={1.75} aria-hidden />
        ) : (
          <PanelLeftClose className="h-4 w-4" strokeWidth={1.75} aria-hidden />
        )}
      </IconButton>

      <form onSubmit={submitSearch} role="search" className="relative min-w-0 flex-1 max-w-md">
        <Search
          className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-ink-3"
          strokeWidth={1.75}
          aria-hidden
        />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search hackathons, tags, teams…"
          aria-label="Search hackathons"
          className={cn(
            'h-8 w-full rounded-[var(--radius-control)] border border-hairline bg-surface-sunken pr-2.5 pl-8',
            'text-sm text-ink placeholder:text-ink-3 transition-colors duration-150',
            'hover:border-hairline-strong focus:border-accent focus:bg-surface focus:outline-none focus:ring-2 focus:ring-accent/20',
          )}
        />
      </form>

      <div className="ml-auto flex items-center gap-1.5">
        <ThemeToggle className="hidden sm:inline-flex" />
        <NotificationBell />
        <Button variant="primary" size="sm" onClick={() => openCreate()}>
          <Plus className="h-3.5 w-3.5" strokeWidth={2} aria-hidden />
          <span className="hidden sm:inline">Add Hackathon</span>
          <span className="sr-only sm:hidden">Add hackathon</span>
        </Button>
      </div>
    </header>
  )
}
