'use client'

import type {
  CompetitionMode,
  Hackathon,
  HackathonStage,
  HackathonStatus,
  Milestone,
  Priority,
  Result,
} from '@/lib/domain/types'

/**
 * The form holds every value as a string (or a simple union) so that the
 * controlled inputs behave predictably — a date input returns `''`, not
 * `undefined`, and clearing a field must be possible.
 */
export interface HackathonFormValues {
  title: string
  organizer: string
  shortDescription: string
  description: string
  category: string
  logoUrl: string
  bannerUrl: string

  startDate: string
  endDate: string
  registrationStart: string
  registrationDeadline: string
  teamFormationDeadline: string
  ideaSubmissionDeadline: string
  preliminaryRound: string
  finalRound: string
  projectSubmissionDeadline: string
  presentationDate: string
  resultAnnouncementDate: string

  location: string
  mode: CompetitionMode | ''
  country: string
  websiteUrl: string
  registrationUrl: string
  rulebookUrl: string
  communityUrl: string
  submissionUrl: string
  prizePool: string
  participationFee: string
  minTeamSize: string
  maxTeamSize: string

  teamName: string
  teamContact: string
  teamCommunicationUrl: string

  priority: Priority
  currentStage: HackathonStage
  statusOverride: HackathonStatus | ''
  notes: string
  preparationStatus: string
  preparationHours: string
  tags: string

  result: Result | ''
  position: string
  projectName: string
  projectGithubUrl: string
  demoUrl: string
  certificateUrl: string
}

export interface MilestoneFormValues {
  key: string
  id?: string
  title: string
  date: string
  time: string
  description: string
  link: string
  priority: Priority
}

export const EMPTY_FORM: HackathonFormValues = {
  title: '',
  organizer: '',
  shortDescription: '',
  description: '',
  category: '',
  logoUrl: '',
  bannerUrl: '',

  startDate: '',
  endDate: '',
  registrationStart: '',
  registrationDeadline: '',
  teamFormationDeadline: '',
  ideaSubmissionDeadline: '',
  preliminaryRound: '',
  finalRound: '',
  projectSubmissionDeadline: '',
  presentationDate: '',
  resultAnnouncementDate: '',

  location: '',
  mode: '',
  country: '',
  websiteUrl: '',
  registrationUrl: '',
  rulebookUrl: '',
  communityUrl: '',
  submissionUrl: '',
  prizePool: '',
  participationFee: '',
  minTeamSize: '',
  maxTeamSize: '',

  teamName: '',
  teamContact: '',
  teamCommunicationUrl: '',

  priority: 'medium',
  currentStage: 'registration',
  statusOverride: '',
  notes: '',
  preparationStatus: '',
  preparationHours: '',
  tags: '',

  result: '',
  position: '',
  projectName: '',
  projectGithubUrl: '',
  demoUrl: '',
  certificateUrl: '',
}

const text = (value: string | null | undefined): string => value ?? ''

/** Build the form values from a stored hackathon. */
export function toFormValues(hackathon: Hackathon | null): HackathonFormValues {
  if (!hackathon) return { ...EMPTY_FORM }

  return {
    title: hackathon.title,
    organizer: text(hackathon.organizer),
    shortDescription: text(hackathon.shortDescription),
    description: text(hackathon.description),
    category: text(hackathon.category),
    logoUrl: text(hackathon.logoUrl),
    bannerUrl: text(hackathon.bannerUrl),

    startDate: text(hackathon.startDate),
    endDate: text(hackathon.endDate),
    registrationStart: text(hackathon.registrationStart),
    registrationDeadline: text(hackathon.registrationDeadline),
    teamFormationDeadline: text(hackathon.teamFormationDeadline),
    ideaSubmissionDeadline: text(hackathon.ideaSubmissionDeadline),
    preliminaryRound: text(hackathon.preliminaryRound),
    finalRound: text(hackathon.finalRound),
    projectSubmissionDeadline: text(hackathon.projectSubmissionDeadline),
    presentationDate: text(hackathon.presentationDate),
    resultAnnouncementDate: text(hackathon.resultAnnouncementDate),

    location: text(hackathon.location),
    mode: hackathon.mode ?? '',
    country: text(hackathon.country),
    websiteUrl: text(hackathon.websiteUrl),
    registrationUrl: text(hackathon.registrationUrl),
    rulebookUrl: text(hackathon.rulebookUrl),
    communityUrl: text(hackathon.communityUrl),
    submissionUrl: text(hackathon.submissionUrl),
    prizePool: text(hackathon.prizePool),
    participationFee: text(hackathon.participationFee),
    minTeamSize: hackathon.minTeamSize === null ? '' : String(hackathon.minTeamSize),
    maxTeamSize: hackathon.maxTeamSize === null ? '' : String(hackathon.maxTeamSize),

    teamName: text(hackathon.teamName),
    teamContact: text(hackathon.teamContact),
    teamCommunicationUrl: text(hackathon.teamCommunicationUrl),

    priority: hackathon.priority ?? 'medium',
    currentStage: hackathon.currentStage ?? 'registration',
    statusOverride: hackathon.statusOverride ?? '',
    notes: text(hackathon.notes),
    preparationStatus: text(hackathon.preparationStatus),
    preparationHours:
      hackathon.preparationHours === null ? '' : String(hackathon.preparationHours),
    tags: (hackathon.tags ?? []).join(', '),

    result: hackathon.result ?? '',
    position: text(hackathon.position),
    projectName: text(hackathon.projectName),
    projectGithubUrl: text(hackathon.projectGithubUrl),
    demoUrl: text(hackathon.demoUrl),
    certificateUrl: text(hackathon.certificateUrl),
  }
}

export function toMilestoneFormValues(milestones: Milestone[]): MilestoneFormValues[] {
  return milestones.map((milestone) => ({
    key: milestone.id,
    id: milestone.id,
    title: milestone.title,
    date: milestone.date,
    time: milestone.time ?? '',
    description: milestone.description ?? '',
    link: milestone.link ?? '',
    priority: milestone.priority,
  }))
}

/** Split a comma-separated tag list into a clean array. */
export function parseTags(value: string): string[] {
  return value
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean)
    .slice(0, 20)
}
