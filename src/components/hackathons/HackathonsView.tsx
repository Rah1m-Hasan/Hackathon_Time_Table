'use client'

import { useEffect, useMemo, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { CalendarX2, CheckCircle2, SearchX, Sparkles, Timer } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/Button'
import { CardSkeleton } from '@/components/ui/Skeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { Tabs, type TabItem } from '@/components/ui/Tabs'
import { HackathonCard } from './HackathonCard'
import { HackathonFilters, type LayoutMode } from './HackathonFilters'
import { useApp } from '@/lib/store/useApp'
import { useHackathonForm } from './HackathonFormProvider'
import { resolveStatus } from '@/lib/domain/status'
import { applyAchievementFilters, applyFutureFilters, applySearch, availableYears } from '@/lib/domain/filters'
import { sortHackathons, type SortMode } from '@/lib/domain/sort'
import type { AchievementFilter, FutureFilter } from '@/lib/domain/filters'

const TABS: TabItem[] = [
  { value: 'future', label: 'Future' },
  { value: 'ongoing', label: 'Ongoing' },
  { value: 'completed', label: 'Completed' },
  { value: 'all', label: 'All' },
]

export function HackathonsView() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { data, now, loading } = useApp()
  const { openCreate } = useHackathonForm()

  const tab = searchParams.get('tab') ?? 'future'
  const sort = (searchParams.get('sort') as SortMode) ?? 'nearest_start'
  const layout = (searchParams.get('layout') as LayoutMode) ?? 'grid'

  const [futureFilters, setFutureFilters] = useState<FutureFilter[]>([])
  const [achievements, setAchievements] = useState<AchievementFilter[]>([])
  const [year, setYear] = useState<number | null>(null)

  const updateParam = (key: string, value: string | null) => {
    const params = new URLSearchParams(searchParams.toString())
    if (value) params.set(key, value)
    else params.delete(key)
    router.replace(`/hackathons?${params.toString()}`, { scroll: false })
  }

  // Only the active tab's filter state is kept, so switching tabs does not
  // leave stale chips behind.
  useEffect(() => {
    if (tab !== 'completed') setAchievements([])
    if (tab !== 'completed') setYear(null)
  }, [tab])

  const active = useMemo(
    () => data.hackathons.filter((h) => !h.isArchived && !h.isDraft),
    [data.hackathons],
  )

  const buckets = useMemo(() => {
    const groups: Record<string, typeof active> = {
      future: [],
      ongoing: [],
      completed: [],
    }
    for (const hackathon of active) {
      groups[resolveStatus(hackathon, now)].push(hackathon)
    }
    return groups
  }, [active, now])

  const years = useMemo(() => availableYears(buckets.completed), [buckets.completed])

  const visible = useMemo(() => {
    let list: typeof active

    switch (tab) {
      case 'ongoing':
        list = buckets.ongoing
        break
      case 'completed':
        list = applyAchievementFilters(buckets.completed, achievements, year)
        break
      case 'all':
        list = active
        break
      default:
        list = applyFutureFilters(buckets.future, futureFilters, now)
    }

    list = applySearch(list, searchParams.get('search') ?? '')
    return sortHackathons(list, sort, now)
  }, [tab, buckets, active, futureFilters, achievements, year, now, sort, searchParams])

  const tabCounts: Record<string, number> = {
    future: buckets.future.length,
    ongoing: buckets.ongoing.length,
    completed: buckets.completed.length,
    all: active.length,
  }

  const tabsWithCounts = TABS.map((item) => ({ ...item, count: tabCounts[item.value] }))

  const noResults = (
    <EmptyState
      icon={<SearchX className="h-5 w-5" strokeWidth={1.75} aria-hidden />}
      title={
        searchParams.get('search')
          ? 'No hackathons match your search'
          : tab === 'future'
            ? 'No upcoming hackathons'
            : tab === 'ongoing'
              ? 'Nothing is running right now'
              : tab === 'completed'
                ? 'No completed hackathons yet'
                : 'No hackathons yet'
      }
      description={
        searchParams.get('search')
          ? 'Try a different title, organizer, category or tag.'
          : 'Add the hackathons you are entering so you can keep every deadline in one place.'
      }
      action={
        searchParams.get('search') ? (
          <Button size="sm" onClick={() => updateParam('search', null)}>
            Clear search
          </Button>
        ) : (
          <Button size="sm" variant="primary" onClick={() => openCreate()}>
            Add a hackathon
          </Button>
        )
      }
    />
  )

  return (
    <div className="mx-auto max-w-[1400px] space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Hackathons</h1>
          <p className="mt-1 text-sm text-ink-3">
            {active.length} tracked · {buckets.ongoing.length} running ·{' '}
            {buckets.future.length} upcoming
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={() => openCreate()} className="sm:hidden">
          Add Hackathon
        </Button>
      </header>

      <Tabs
        items={tabsWithCounts}
        value={tab}
        onChange={(value) => updateParam('tab', value)}
      />

      <HackathonFilters
        tab={tab}
        sort={sort}
        onSortChange={(value) => updateParam('sort', value)}
        layout={layout}
        onLayoutChange={(value) => updateParam('layout', value)}
        futureFilters={futureFilters}
        onFutureFiltersChange={setFutureFilters}
        achievements={achievements}
        onAchievementsChange={setAchievements}
        year={year}
        onYearChange={setYear}
        years={years}
      />

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((index) => (
            <CardSkeleton key={index} />
          ))}
        </div>
      ) : visible.length === 0 ? (
        noResults
      ) : (
        <div
          className={cn(
            layout === 'grid'
              ? 'grid gap-4 sm:grid-cols-2 xl:grid-cols-3'
              : 'flex flex-col gap-3',
          )}
        >
          {visible.map((hackathon) => (
            <HackathonCard
              key={hackathon.id}
              hackathon={hackathon}
              layout={layout}
            />
          ))}
        </div>
      )}
    </div>
  )
}
