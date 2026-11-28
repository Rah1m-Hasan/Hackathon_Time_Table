import { Suspense } from 'react'
import { CardSkeleton } from '@/components/ui/Skeleton'
import { SettingsView } from '@/components/settings/SettingsView'

export const dynamic = 'force-dynamic'

export default function SettingsPage() {
  return (
    <Suspense fallback={<CardSkeleton />}>
      <SettingsView />
    </Suspense>
  )
}
