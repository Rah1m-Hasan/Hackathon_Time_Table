import type { DeadlineKind } from '@/lib/domain/deadlines'

/**
 * Category colours for the calendar. A hackathon's category maps onto one of
 * a small, fixed set of hues so the calendar stays readable; the mapping is
 * stable for a given category name.
 */
const CATEGORY_SWATCHES = [
  { name: 'blue', dot: 'bg-future', color: 'var(--color-future)', chip: 'bg-future-soft text-future border-future/25' },
  { name: 'green', dot: 'bg-ongoing', color: 'var(--color-ongoing)', chip: 'bg-ongoing-soft text-ongoing border-ongoing/25' },
  { name: 'violet', dot: 'bg-completed', color: 'var(--color-completed)', chip: 'bg-completed-soft text-completed border-completed/25' },
  { name: 'amber', dot: 'bg-warn', color: 'var(--color-warn)', chip: 'bg-warn-soft text-warn border-warn/25' },
  { name: 'red', dot: 'bg-urgent', color: 'var(--color-urgent)', chip: 'bg-urgent-soft text-urgent border-urgent/25' },
  { name: 'indigo', dot: 'bg-accent', color: 'var(--color-accent)', chip: 'bg-accent-soft text-accent-ink border-accent/25' },
]

export function categorySwatch(category: string | null | undefined) {
  if (!category) return CATEGORY_SWATCHES[5]
  let hash = 0
  for (let index = 0; index < category.length; index += 1) {
    hash = (hash * 31 + category.charCodeAt(index)) >>> 0
  }
  return CATEGORY_SWATCHES[hash % CATEGORY_SWATCHES.length]
}

/** Deadline kinds get their own treatment so they stand out from spans. */
export function deadlineAccent(kind: DeadlineKind): string {
  switch (kind) {
    case 'registration':
    case 'registration_start':
      return 'border-l-future'
    case 'submission':
    case 'idea_submission':
      return 'border-l-warn'
    case 'presentation':
    case 'final':
    case 'preliminary':
      return 'border-l-urgent'
    case 'result':
      return 'border-l-completed'
    case 'start':
    case 'end':
      return 'border-l-ongoing'
    default:
      return 'border-l-hairline-strong'
  }
}
