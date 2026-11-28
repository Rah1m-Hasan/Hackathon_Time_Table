import { Suspense } from 'react'
import { CardSkeleton } from '@/components/ui/Skeleton'
import { HackathonsView } from '@/components/hackathons/HackathonsView'

export const dynamic = 'force-dynamic'

export default function HackathonsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1400px] space-y-5">
          <div className="h-8 w-40 animate-pulse rounded-md bg-surface-sunken" />
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {[0, 1, 2].map((index) => (
              <CardSkeleton key={index} />
            ))}
          </div>
        </div>
      }
    >
      <HackathonsView />
    </Suspense>
  )
}
