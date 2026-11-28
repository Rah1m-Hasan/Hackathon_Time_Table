'use client'

import {
  ExternalLink,
  Globe,
  MapPin,
  Target,
  Trophy,
  Users,
} from 'lucide-react'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { ExternalLink as ExternalLinkText } from '@/components/ui/ExternalLink'
import { useApp } from '@/lib/store/useApp'
import { eventProgress, preparationProgress, resolveStatus } from '@/lib/domain/status'
import { formatDate } from '@/lib/domain/dates'
import { RESULT_LABELS, type Hackathon, type Task, type TeamMember } from '@/lib/domain/types'

export function OverviewTab({
  hackathon,
  tasks,
  members,
}: {
  hackathon: Hackathon
  tasks: Task[]
  members: TeamMember[]
}) {
  const { now } = useApp()
  const status = resolveStatus(hackathon, now)
  const prep = preparationProgress(tasks)
  const event = status === 'ongoing' ? eventProgress(hackathon, now) : 0

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <div className="space-y-4 lg:col-span-2">
        <Card>
          <CardHeader
            title="About"
            description={
              hackathon.description ?? hackathon.shortDescription ?? undefined
            }
          />
          <CardBody>
            {hackathon.description || hackathon.shortDescription ? (
              <p className="whitespace-pre-line text-sm leading-relaxed text-ink-2">
                {hackathon.description ?? hackathon.shortDescription}
              </p>
            ) : (
              <p className="text-sm text-ink-3">
                No description yet. Add one from the edit form.
              </p>
            )}

            {hackathon.tags.length > 0 ? (
              <div className="mt-4 flex flex-wrap gap-1.5">
                {hackathon.tags.map((tag) => (
                  <Badge key={tag} tone="neutral">
                    {tag}
                  </Badge>
                ))}
              </div>
            ) : null}
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Event information" />
          <CardBody>
            <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
              <Detail label="Mode" icon={<Globe className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />}>
                {hackathon.mode ?? '—'}
              </Detail>
              <Detail label="Location" icon={<MapPin className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />}>
                {hackathon.location ?? '—'}
                {hackathon.country ? `, ${hackathon.country}` : ''}
              </Detail>
              <Detail label="Prize pool">{hackathon.prizePool ?? '—'}</Detail>
              <Detail label="Participation fee">
                {hackathon.participationFee ?? '—'}
              </Detail>
              <Detail label="Team size">
                {hackathon.minTeamSize ?? '—'} – {hackathon.maxTeamSize ?? '—'}
              </Detail>
              <Detail label="Category">{hackathon.category ?? '—'}</Detail>
            </dl>

            <div className="mt-4 flex flex-wrap gap-2 border-t border-hairline pt-4">
              <LinkChip label="Website" href={hackathon.websiteUrl} />
              <LinkChip label="Registration" href={hackathon.registrationUrl} />
              <LinkChip label="Rulebook" href={hackathon.rulebookUrl} />
              <LinkChip label="Community" href={hackathon.communityUrl} />
              <LinkChip label="Submit project" href={hackathon.submissionUrl} />
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Team" />
          <CardBody>
            {hackathon.teamName ? (
              <p className="text-sm font-medium text-ink">{hackathon.teamName}</p>
            ) : null}
            {hackathon.teamContact ? (
              <p className="mt-0.5 text-sm text-ink-2">Contact: {hackathon.teamContact}</p>
            ) : null}
            {hackathon.teamCommunicationUrl ? (
              <div className="mt-3">
                <ExternalLinkText href={hackathon.teamCommunicationUrl}>
                  Team communication channel
                </ExternalLinkText>
              </div>
            ) : null}

            {members.length > 0 ? (
              <ul className="mt-4 space-y-2">
                {members.map((member) => (
                  <li
                    key={member.id}
                    className="flex items-start gap-2.5 border-t border-hairline pt-2 first:border-0 first:pt-0"
                  >
                    <Users
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-3"
                      strokeWidth={1.75}
                      aria-hidden
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-ink">{member.name}</p>
                      <p className="text-xs text-ink-3">
                        {[member.role, member.responsibility].filter(Boolean).join(' · ') ||
                          'No role set'}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-ink-3">
                No team members added yet — use the Team tab.
              </p>
            )}
          </CardBody>
        </Card>
      </div>

      <div className="space-y-4">
        <Card>
          <CardHeader title="Progress" />
          <CardBody className="space-y-4">
            {status === 'ongoing' ? (
              <div>
                <div className="flex items-baseline justify-between">
                  <span className="text-xs text-ink-2">Event elapsed</span>
                  <span className="text-sm font-semibold tabular-nums" data-numeric>
                    {event}%
                  </span>
                </div>
                <ProgressBar value={event} tone="ongoing" className="mt-2" />
              </div>
            ) : null}

            <div>
              <div className="flex items-baseline justify-between">
                <span className="text-xs text-ink-2">Preparation</span>
                <span className="text-sm font-semibold tabular-nums" data-numeric>
                  {prep}%
                </span>
              </div>
              <ProgressBar value={prep} tone="accent" className="mt-2" />
              <p className="mt-1.5 text-xs text-ink-3">
                {tasks.filter((t) => t.status === 'completed').length} of {tasks.length}{' '}
                tasks done
              </p>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Tracking" />
          <CardBody>
            <dl className="space-y-3">
              <Detail label="Preparation status">
                {hackathon.preparationStatus ?? '—'}
              </Detail>
              <Detail label="Hours prepared">
                {hackathon.preparationHours ?? '—'}
              </Detail>
              <Detail label="Stage">{hackathon.currentStage}</Detail>
              <Detail label="Status override">
                {hackathon.statusOverride ?? 'Automatic'}
              </Detail>
            </dl>
          </CardBody>
        </Card>

        {hackathon.result ? (
          <Card>
            <CardHeader
              title="Result"
              icon={<Trophy className="h-4 w-4 text-completed" strokeWidth={1.75} aria-hidden />}
            />
            <CardBody>
              <p className="text-sm font-medium text-ink">
                {RESULT_LABELS[hackathon.result]}
                {hackathon.position ? ` · ${hackathon.position}` : ''}
              </p>
              {hackathon.projectName ? (
                <p className="mt-1 text-sm text-ink-2">{hackathon.projectName}</p>
              ) : null}
              <div className="mt-3 flex flex-wrap gap-2">
                <LinkChip label="Project repo" href={hackathon.projectGithubUrl} />
                <LinkChip label="Demo" href={hackathon.demoUrl} />
                <LinkChip label="Certificate" href={hackathon.certificateUrl} />
              </div>
            </CardBody>
          </Card>
        ) : null}

        <Card>
          <CardHeader
            title="Key dates"
            icon={<Target className="h-4 w-4 text-ink-3" strokeWidth={1.75} aria-hidden />}
          />
          <CardBody>
            <dl className="space-y-3">
              <Detail label="Registration opens">
                {formatDate(hackathon.registrationStart)}
              </Detail>
              <Detail label="Registration closes">
                {formatDate(hackathon.registrationDeadline)}
              </Detail>
              <Detail label="Team formation">
                {formatDate(hackathon.teamFormationDeadline)}
              </Detail>
              <Detail label="Idea submission">
                {formatDate(hackathon.ideaSubmissionDeadline)}
              </Detail>
              <Detail label="Preliminary round">
                {formatDate(hackathon.preliminaryRound)}
              </Detail>
              <Detail label="Final round">{formatDate(hackathon.finalRound)}</Detail>
              <Detail label="Project submission">
                {formatDate(hackathon.projectSubmissionDeadline)}
              </Detail>
              <Detail label="Presentation">
                {formatDate(hackathon.presentationDate)}
              </Detail>
              <Detail label="Result announced">
                {formatDate(hackathon.resultAnnouncementDate)}
              </Detail>
            </dl>
          </CardBody>
        </Card>
      </div>
    </div>
  )
}

function Detail({
  label,
  icon,
  children,
}: {
  label: string
  icon?: React.ReactNode
  children: React.ReactNode
}) {
  const empty =
    children === null ||
    children === undefined ||
    children === '' ||
    (typeof children === 'string' && children.trim() === '')

  return (
    <div className="flex items-start justify-between gap-3">
      <dt className="flex items-center gap-1.5 text-xs text-ink-3">
        {icon}
        {label}
      </dt>
      <dd className="text-right text-sm font-medium text-ink" data-numeric>
        {empty ? '—' : children}
      </dd>
    </div>
  )
}

function LinkChip({ label, href }: { label: string; href: string | null }) {
  if (!href) return null
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1.5 rounded-control border border-hairline px-2.5 py-1 text-xs font-medium text-ink-2 transition-colors hover:bg-surface-sunken hover:text-ink"
    >
      <ExternalLink className="h-3 w-3" strokeWidth={1.75} aria-hidden />
      {label}
    </a>
  )
}
