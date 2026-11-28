'use client'

import { useMemo, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Filter, LayoutGrid, List, Search, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { Input, Select } from '@/components/ui/Field'
import { SORT_MODES, type SortMode } from '@/lib/domain/sort'
import type { AchievementFilter, FutureFilter } from '@/lib/domain/filters'

export type LayoutMode = 'grid' | 'list'

const FUTURE_FILTERS: { value: FutureFilter; label: string }[] = [
  { value: 'this_week', label: 'This week' },
  { value: 'this_month', label: 'This month' },
  { value: 'online', label: 'Online' },
  { value: 'offline', label: 'Offline' },
  { value: 'hybrid', label: 'Hybrid' },
  { value: 'high_priority', label: 'High priority' },
  { value: 'registration_open', label: 'Registration open' },
  { value: 'registration_closing_soon', label: 'Closing soon' },
]

const ACHIEVEMENT_FILTERS: { value: AchievementFilter; label: string }[] = [
  { value: 'winner', label: 'Winner' },
  { value: 'first_runner_up', label: '1st Runner-up' },
  { value: 'second_runner_up', label: '2nd Runner-up' },
  { value: 'finalist', label: 'Finalist' },
  { value: 'participant', label: 'Participant' },
  { value: 'did_not_qualify', label: 'Did Not Qualify' },
  { value: 'disqualified', label: 'Disqualified' },
]

export function HackathonFilters({
  tab,
  sort,
  onSortChange,
  layout,
  onLayoutChange,
  futureFilters,
  onFutureFiltersChange,
  achievements,
  onAchievementsChange,
  year,
  onYearChange,
  years,
}: {
  tab: string
  sort: SortMode
  onSortChange: (sort: SortMode) => void
  layout: LayoutMode
  onLayoutChange: (layout: LayoutMode) => void
  futureFilters: FutureFilter[]
  onFutureFiltersChange: (filters: FutureFilter[]) => void
  achievements: AchievementFilter[]
  onAchievementsChange: (filters: AchievementFilter[]) => void
  year: number | null
  onYearChange: (year: number | null) => void
  years: number[]
}) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [sheetOpen, setSheetOpen] = useState(false)

  const search = searchParams.get('search') ?? ''

  const setSearch = (value: string) => {
    const params = new URLSearchParams(searchParams.toString())
    if (value.trim()) params.set('search', value.trim())
    else params.delete('search')
    router.replace(`/hackathons?${params.toString()}`)
  }

  const activeFilterCount =
    (tab === 'future' ? futureFilters.length : 0) +
    (tab === 'completed' ? achievements.length + (year === null ? 0 : 1) : 0)

  const toggleFutureFilter = (value: FutureFilter) => {
    onFutureFiltersChange(
      futureFilters.includes(value)
        ? futureFilters.filter((f) => f !== value)
        : [...futureFilters, value],
    )
  }

  const toggleAchievement = (value: AchievementFilter) => {
    onAchievementsChange(
      achievements.includes(value)
        ? achievements.filter((f) => f !== value)
        : [...achievements, value],
    )
  }

  const clearAll = () => {
    onFutureFiltersChange([])
    onAchievementsChange([])
    onYearChange(null)
  }

  const filterPanel = (
    <div className="space-y-4">
      {tab === 'future' ? (
        <div>
          <p className="mb-2 text-xs font-medium text-ink-2">Filters</p>
          <div className="flex flex-wrap gap-1.5">
            {FUTURE_FILTERS.map((filter) => {
              const active = futureFilters.includes(filter.value)
              return (
                <button
                  key={filter.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleFutureFilter(filter.value)}
                  className={cn(
                    'rounded-full border px-2.5 py-1 text-xs font-medium transition-colors duration-150',
                    active
                      ? 'border-accent bg-accent-soft text-accent-ink'
                      : 'border-hairline bg-surface text-ink-2 hover:border-hairline-strong hover:text-ink',
                  )}
                >
                  {filter.label}
                </button>
              )
            })}
          </div>
        </div>
      ) : null}

      {tab === 'completed' ? (
        <>
          <div>
            <p className="mb-2 text-xs font-medium text-ink-2">Achievement</p>
            <div className="flex flex-wrap gap-1.5">
              {ACHIEVEMENT_FILTERS.map((filter) => {
                const active = achievements.includes(filter.value)
                return (
                  <button
                    key={filter.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleAchievement(filter.value)}
                    className={cn(
                      'rounded-full border px-2.5 py-1 text-xs font-medium transition-colors duration-150',
                      active
                        ? 'border-accent bg-accent-soft text-accent-ink'
                        : 'border-hairline bg-surface text-ink-2 hover:border-hairline-strong hover:text-ink',
                    )}
                  >
                    {filter.label}
                  </button>
                )
              })}
            </div>
          </div>

          <div>
            <label htmlFor="filter-year" className="mb-2 block text-xs font-medium text-ink-2">
              Year
            </label>
            <Select
              id="filter-year"
              value={year === null ? '' : String(year)}
              onChange={(event) =>
                onYearChange(event.target.value === '' ? null : Number(event.target.value))
              }
              className="max-w-[12rem]"
            >
              <option value="">All years</option>
              {years.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </Select>
          </div>
        </>
      ) : null}

      {activeFilterCount > 0 ? (
        <Button size="sm" variant="ghost" onClick={clearAll}>
          <X className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
          Clear filters
        </Button>
      ) : null}
    </div>
  )

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        {/* Search */}
        <div className="relative min-w-0 flex-1 sm:max-w-xs">
          <Search
            className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-ink-3"
            strokeWidth={1.75}
            aria-hidden
          />
          <Input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search title, organizer, tags…"
            aria-label="Search within these hackathons"
            className="pl-8"
          />
        </div>

        {/* Sort */}
        <Select
          value={sort}
          onChange={(event) => onSortChange(event.target.value as SortMode)}
          aria-label="Sort hackathons"
          className="w-auto min-w-[11rem]"
        >
          {SORT_MODES.map((mode) => (
            <option key={mode.value} value={mode.value}>
              {mode.label}
            </option>
          ))}
        </Select>

        {/* Layout */}
        <SegmentedControl<LayoutMode>
          ariaLabel="Layout"
          options={[
            { value: 'grid', label: 'Grid', icon: <LayoutGrid className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden /> },
            { value: 'list', label: 'List', icon: <List className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden /> },
          ]}
          value={layout}
          onChange={onLayoutChange}
        />

        {/* Filters — inline on desktop, a sheet on mobile */}
        {(tab === 'future' || tab === 'completed') && (
          <Button
            size="sm"
            variant="secondary"
            onClick={() => setSheetOpen((value) => !value)}
            className="lg:hidden"
            aria-expanded={sheetOpen}
          >
            <Filter className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
            Filters
            {activeFilterCount > 0 ? (
              <Badge tone="accent">{activeFilterCount}</Badge>
            ) : null}
          </Button>
        )}
      </div>

      {/* Desktop filter panel */}
      {(tab === 'future' || tab === 'completed') && (
        <div className="hidden rounded-[var(--radius-control)] border border-hairline bg-surface p-3 lg:block">
          {filterPanel}
        </div>
      )}

      {/* Mobile sheet */}
      {sheetOpen && (tab === 'future' || tab === 'completed') ? (
        <div className="rounded-[var(--radius-control)] border border-hairline bg-surface p-3 lg:hidden">
          {filterPanel}
        </div>
      ) : null}
    </div>
  )
}
