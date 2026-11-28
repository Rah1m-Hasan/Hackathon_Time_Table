import { notFound } from 'next/navigation'
import { getHackathon } from '@/lib/db/repo/hackathons'
import { DetailsView } from '@/components/details/DetailsView'

export const dynamic = 'force-dynamic'

export default async function HackathonDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const hackathon = getHackathon(id)

  if (!hackathon) notFound()

  return <DetailsView id={id} />
}
