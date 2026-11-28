'use client'

import {
  Archive,
  BellRing,
  CalendarDays,
  CheckSquare,
  Gauge,
  ListChecks,
  Settings,
  Sparkles,
  Timer,
} from 'lucide-react'

export interface NavItem {
  label: string
  href: string
  icon: typeof Gauge
  /** A sidebar link that maps onto a tab on the hackathons page. */
  preset?: string
}

export interface NavGroup {
  label: string
  items: NavItem[]
}

export const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Command',
    items: [
      { label: 'Overview', href: '/', icon: Gauge },
      { label: 'All Hackathons', href: '/hackathons', icon: ListChecks, preset: 'all' },
    ],
  },
  {
    label: 'Lifecycle',
    items: [
      { label: 'Future Hackathons', href: '/hackathons?tab=future', icon: Timer, preset: 'future' },
      { label: 'Ongoing Hackathons', href: '/hackathons?tab=ongoing', icon: Sparkles, preset: 'ongoing' },
      {
        label: 'Completed Hackathons',
        href: '/hackathons?tab=completed',
        icon: CheckSquare,
        preset: 'completed',
      },
    ],
  },
  {
    label: 'Planning',
    items: [
      { label: 'Calendar', href: '/calendar', icon: CalendarDays },
      { label: 'Important Deadlines', href: '/deadlines', icon: BellRing },
      { label: 'Preparation Tasks', href: '/tasks', icon: ListChecks },
    ],
  },
  {
    label: 'System',
    items: [
      { label: 'Archive', href: '/settings?section=archived', icon: Archive },
      { label: 'Settings', href: '/settings', icon: Settings },
    ],
  },
]
