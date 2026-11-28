import { z } from 'zod'

/**
 * Validation schemas shared by the client forms and the server route handlers.
 * Keeping one source of truth means a field can never be valid in the UI but
 * rejected by the API (or the other way round).
 */

export const PRIORITY_VALUES = ['low', 'medium', 'high'] as const
export const MODE_VALUES = ['online', 'offline', 'hybrid'] as const
export const STAGE_VALUES = [
  'registration',
  'team_formation',
  'ideation',
  'development',
  'submission',
  'presentation',
  'final_result',
] as const
export const RESULT_VALUES = [
  'winner',
  'first_runner_up',
  'second_runner_up',
  'finalist',
  'participant',
  'did_not_qualify',
  'disqualified',
  'custom',
] as const
export const STATUS_VALUES = ['future', 'ongoing', 'completed'] as const
export const TASK_STATUS_VALUES = ['todo', 'in_progress', 'completed', 'blocked'] as const
export const RESOURCE_TYPE_VALUES = [
  'github',
  'documentation',
  'figma',
  'slides',
  'demo_video',
  'deployment',
  'other',
] as const

export const DATE_ONLY_RE = /^\d{4}-\d{2}-\d{2}$/
export const TIME_ONLY_RE = /^\d{2}:\d{2}$/

/** `YYYY-MM-DD` — validated for shape only; calendar validity is checked below. */
export const dateOnlySchema = z
  .string()
  .regex(DATE_ONLY_RE, 'Use the YYYY-MM-DD format')
  .refine((value) => {
    const [y, m, d] = value.split('-').map(Number)
    if (m < 1 || m > 12 || d < 1 || d > 31) return false
    const date = new Date(y, m - 1, d)
    // Reject dates that rolled over, e.g. 2026-02-31 → 3 March.
    return (
      date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d
    )
  }, 'That date does not exist')

export const timeOnlySchema = z
  .string()
  .regex(TIME_ONLY_RE, 'Use the HH:MM format')
  .refine((value) => {
    const [h, m] = value.split(':').map(Number)
    return h <= 23 && m <= 59
  }, 'That time does not exist')

/** An optional URL. Empty strings are coerced to null so the DB stays clean. */
export const optionalUrl = z
  .union([z.literal(''), z.url('Enter a valid URL, including https://')])
  .transform((value) => (value === '' ? null : value))
  .nullable()
  .optional()

export const optionalText = z.string().trim().max(5000).transform((v) => (v === '' ? null : v)).nullable().optional()

export const optionalShortText = z
  .string()
  .trim()
  .max(300)
  .transform((v) => (v === '' ? null : v))
  .nullable()
  .optional()

export const optionalDateOnly = dateOnlySchema.nullable().optional()

export const optionalPositiveInt = z
  .number()
  .int()
  .min(1)
  .max(100)
  .nullable()
  .optional()

export const milestoneInputSchema = z.object({
  id: z.string().optional(),
  hackathonId: z.string().optional(),
  title: z.string().trim().min(1, 'Give the milestone a title').max(200),
  date: dateOnlySchema,
  time: z.union([z.literal(''), timeOnlySchema]).transform((v) => (v === '' ? null : v)).nullable().optional(),
  description: optionalText,
  link: optionalUrl,
  priority: z.enum(PRIORITY_VALUES).default('medium'),
})

export const taskInputSchema = z.object({
  id: z.string().optional(),
  hackathonId: z.string().nullable().optional(),
  title: z.string().trim().min(1, 'Give the task a title').max(200),
  description: optionalText,
  assignedTo: optionalShortText,
  dueDate: z.string().nullable().optional(),
  priority: z.enum(PRIORITY_VALUES).default('medium'),
  status: z.enum(TASK_STATUS_VALUES).default('todo'),
})

export const resourceInputSchema = z.object({
  id: z.string().optional(),
  hackathonId: z.string().optional(),
  label: z.string().trim().min(1, 'Give the resource a label').max(200),
  url: z.url('Enter a valid URL, including https://'),
  type: z.enum(RESOURCE_TYPE_VALUES).default('other'),
})

export const teamMemberInputSchema = z.object({
  id: z.string().optional(),
  hackathonId: z.string().optional(),
  name: z.string().trim().min(1, 'Enter a name').max(120),
  role: optionalShortText,
  email: z.union([z.literal(''), z.email('Enter a valid email address')]).transform((v) => (v === '' ? null : v)).nullable().optional(),
  responsibility: optionalText,
})

/**
 * The raw field definitions, shared by the create and update schemas.
 *
 * `hackathonInputSchema` applies defaults and the cross-field checks for a
 * new record; `hackathonPatchSchema` applies neither, so a partial update
 * only touches the fields it actually sends.
 */
const hackathonFields = {
  id: z.string().optional(),
  title: z.string().trim().min(1, 'Title is required').max(200),
  organizer: optionalShortText,
  shortDescription: optionalShortText,
  description: optionalText,
  category: optionalShortText,
  logoUrl: optionalUrl,
  bannerUrl: optionalUrl,

  startDate: optionalDateOnly,
  endDate: optionalDateOnly,
  registrationStart: optionalDateOnly,
  registrationDeadline: optionalDateOnly,
  teamFormationDeadline: optionalDateOnly,
  ideaSubmissionDeadline: optionalDateOnly,
  preliminaryRound: optionalDateOnly,
  finalRound: optionalDateOnly,
  projectSubmissionDeadline: optionalDateOnly,
  presentationDate: optionalDateOnly,
  resultAnnouncementDate: optionalDateOnly,

  location: optionalShortText,
  mode: z.enum(MODE_VALUES).nullable().optional(),
  country: optionalShortText,
  websiteUrl: optionalUrl,
  registrationUrl: optionalUrl,
  rulebookUrl: optionalUrl,
  communityUrl: optionalUrl,
  submissionUrl: optionalUrl,
  prizePool: optionalShortText,
  participationFee: optionalShortText,
  minTeamSize: optionalPositiveInt,
  maxTeamSize: optionalPositiveInt,

  teamName: optionalShortText,
  teamContact: optionalShortText,
  teamCommunicationUrl: optionalUrl,

  priority: z.enum(PRIORITY_VALUES).default('medium'),
  currentStage: z.enum(STAGE_VALUES).default('registration'),
  statusOverride: z.enum(STATUS_VALUES).nullable().optional(),
  notes: optionalText,
  preparationStatus: optionalShortText,
  preparationHours: z.number().min(0).max(10000).nullable().optional(),
  tags: z.array(z.string().trim().min(1).max(40)).max(20).default([]),

  result: z.enum(RESULT_VALUES).nullable().optional(),
  position: optionalShortText,
  projectName: optionalShortText,
  projectGithubUrl: optionalUrl,
  demoUrl: optionalUrl,
  certificateUrl: optionalUrl,

  isArchived: z.boolean().default(false),
  isDraft: z.boolean().default(false),
  isDemo: z.boolean().default(false),

  milestones: z.array(milestoneInputSchema).default([]),
  teamMembers: z.array(teamMemberInputSchema).default([]),
  resources: z.array(resourceInputSchema).default([]),
}

/**
 * A hackathon as submitted by the form. Only `title` is required; everything
 * else may be filled in later. `isDraft` records bypass the required-field
 * checks entirely, so the same schema serves both paths.
 */
export const hackathonInputSchema = z.object(hackathonFields).superRefine((value, ctx) => {
  // Only the two main dates are mandatory, and only for a saved (non-draft)
  // record.
  if (!value.isDraft) {
    if (!value.startDate) {
      ctx.addIssue({
        code: 'custom',
        path: ['startDate'],
        message: 'A start date is required',
      })
    }
    if (!value.endDate) {
      ctx.addIssue({
        code: 'custom',
        path: ['endDate'],
        message: 'An end date is required',
      })
    }
  }

  if (value.startDate && value.endDate && value.startDate > value.endDate) {
    ctx.addIssue({
      code: 'custom',
      path: ['endDate'],
      message: 'The end date cannot be before the start date',
    })
  }

  if (value.minTeamSize && value.maxTeamSize && value.minTeamSize > value.maxTeamSize) {
    ctx.addIssue({
      code: 'custom',
      path: ['maxTeamSize'],
      message: 'The maximum team size cannot be smaller than the minimum',
    })
  }

  // Deadlines that sit outside the event window are almost always mistakes.
  if (value.startDate && value.endDate) {
    const ordered: [keyof typeof value, string][] = [
      ['registrationStart', 'Registration opens'],
      ['registrationDeadline', 'Registration deadline'],
      ['projectSubmissionDeadline', 'Project submission deadline'],
      ['presentationDate', 'Presentation date'],
      ['resultAnnouncementDate', 'Result announcement date'],
    ]
    for (const [key, label] of ordered) {
      const date = value[key] as string | null | undefined
      if (!date) continue
      if (date < value.startDate || date > value.endDate) {
        ctx.addIssue({
          code: 'custom',
          path: [key],
          message: `${label} falls outside the event dates`,
        })
      }
    }
  }
})

/**
 * A partial update. Every field is optional and no defaults are applied, so
 * patching one field never clobbers the others.
 */
export const hackathonPatchSchema = z
  .object(hackathonFields)
  .partial()
  .superRefine((value, ctx) => {
    if (value.startDate && value.endDate && value.startDate > value.endDate) {
      ctx.addIssue({
        code: 'custom',
        path: ['endDate'],
        message: 'The end date cannot be before the start date',
      })
    }

    if (value.minTeamSize && value.maxTeamSize && value.minTeamSize > value.maxTeamSize) {
      ctx.addIssue({
        code: 'custom',
        path: ['maxTeamSize'],
        message: 'The maximum team size cannot be smaller than the minimum',
      })
    }
  })

export type HackathonInput = z.input<typeof hackathonInputSchema>
export type HackathonParsed = z.output<typeof hackathonInputSchema>
export type MilestoneInput = z.input<typeof milestoneInputSchema>
export type TaskInput = z.input<typeof taskInputSchema>
export type ResourceInput = z.input<typeof resourceInputSchema>
export type TeamMemberInput = z.input<typeof teamMemberInputSchema>

export const EXPORT_VERSION = 1

/** The versioned export envelope. */
export const exportEnvelopeSchema = z.object({
  version: z.number().int().positive(),
  exportedAt: z.string().min(1),
  hackathons: z.array(z.unknown()),
})

export const importRequestSchema = z.object({
  payload: exportEnvelopeSchema,
  mode: z.enum(['merge', 'replace']).default('merge'),
})
