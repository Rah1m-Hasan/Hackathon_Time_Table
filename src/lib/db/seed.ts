import { getDb } from './client'
import { hasSeeded, markSeeded } from './repo/settings'
import { createHackathon } from './repo/hackathons'
import { createMilestone } from './repo/milestones'
import { createTask } from './repo/tasks'
import { createResource } from './repo/resources'
import { createTeamMember } from './repo/teamMembers'
import { toDateOnly } from '@/lib/domain/dates'
import type { Hackathon, Milestone, Task, Resource, TeamMember } from '@/lib/domain/types'

/**
 * Sample data for development and demonstration.
 *
 * Every record here is invented: the organizers are fictional institutions and
 * every URL points at `example.org`. Records are flagged `isDemo` so the UI
 * can badge them as samples and Settings can clear them in one click.
 */

function dayOffset(now: Date, days: number): string {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + days)
  return toDateOnly(d)
}

interface SeedMilestone {
  title: string
  date: string
  time?: string
  description?: string
  link?: string
  priority?: Milestone['priority']
}

interface SeedTask {
  title: string
  description?: string
  assignedTo?: string
  dueDate?: string
  priority?: Task['priority']
  status?: Task['status']
}

interface SeedResource {
  label: string
  url: string
  type: Resource['type']
}

interface SeedMember {
  name: string
  role: string
  email?: string
  responsibility?: string
}

interface SeedHackathon {
  title: string
  organizer: string
  shortDescription: string
  description: string
  category: string
  mode: Hackathon['mode']
  location: string
  country: string
  priority: Hackathon['priority']
  currentStage: Hackathon['currentStage']
  startOffset: number
  endOffset: number
  registrationStartOffset?: number
  registrationDeadlineOffset?: number
  projectSubmissionOffset?: number
  presentationOffset?: number
  resultOffset?: number
  teamName: string
  tags: string[]
  prizePool?: string
  minTeamSize?: number
  maxTeamSize?: number
  websiteUrl?: string
  communityUrl?: string
  submissionUrl?: string
  result?: Hackathon['result']
  position?: string
  projectName?: string
  notes?: string
  preparationStatus?: string
  milestones?: SeedMilestone[]
  tasks?: SeedTask[]
  resources?: SeedResource[]
  teamMembers?: SeedMember[]
}

const SEED: SeedHackathon[] = [
  /* ----------------------------- Future (3) ----------------------------- */
  {
    title: 'Northfield DevSprint 2027',
    organizer: 'Northfield Institute of Technology',
    shortDescription:
      'A 36-hour build sprint focused on civic-tech tools for local governments in Bangladesh.',
    description:
      'Sample record. Northfield DevSprint is a fictional student competition running over 36 hours. Teams build tools that help citizens reach local government services faster. Judging covers impact, technical execution and a short demo.',
    category: 'Open Innovation',
    mode: 'hybrid',
    location: 'Dhaka, Bangladesh',
    country: 'Bangladesh',
    priority: 'high',
    currentStage: 'registration',
    startOffset: 24,
    endOffset: 26,
    registrationStartOffset: -14,
    registrationDeadlineOffset: 12,
    projectSubmissionOffset: 25,
    presentationOffset: 26,
    resultOffset: 30,
    teamName: 'Byte Squad',
    tags: ['civic-tech', 'web', 'student'],
    prizePool: 'BDT 150,000',
    minTeamSize: 2,
    maxTeamSize: 4,
    websiteUrl: 'https://example.org/northfield-devsprint',
    communityUrl: 'https://example.org/northfield-devsprint/discord',
    preparationStatus: 'Registration open — forming the team now',
    notes:
      'Sample note: two idea directions shortlisted. Waiting on the rulebook to confirm whether API calls to the city portal are allowed.',
    milestones: [
      {
        title: 'Rulebook Q&A session',
        date: dayOffset(new Date(), 6),
        time: '18:00',
        description: 'Online session with the organisers to clarify judging criteria.',
        link: 'https://example.org/northfield-devsprint/discord',
        priority: 'medium',
      },
      {
        title: 'Team formation closes',
        date: dayOffset(new Date(), 12),
        description: 'Final team roster must be submitted.',
        priority: 'high',
      },
    ],
    tasks: [
      {
        title: 'Confirm team roster',
        description: 'All four members must accept the invite before the deadline.',
        assignedTo: 'You',
        dueDate: dayOffset(new Date(), 11) + 'T18:00:00.000Z',
        priority: 'high',
        status: 'in_progress',
      },
      {
        title: 'Read the rulebook',
        description: 'Note the judging weights and the restrictions on external APIs.',
        assignedTo: 'You',
        dueDate: dayOffset(new Date(), 8) + 'T18:00:00.000Z',
        priority: 'medium',
        status: 'todo',
      },
      {
        title: 'Draft three idea pitches',
        priority: 'medium',
        status: 'todo',
      },
    ],
    resources: [
      { label: 'Sample event website', url: 'https://example.org/northfield-devsprint', type: 'documentation' },
      { label: 'Sample idea document', url: 'https://example.org/northfield-devsprint/ideas', type: 'documentation' },
    ],
    teamMembers: [
      { name: 'You', role: 'Team Lead', responsibility: 'Project direction and submissions' },
      { name: 'A. Rahman', role: 'Backend Developer', responsibility: 'API and data model' },
      { name: 'S. Islam', role: 'Frontend Developer', responsibility: 'Interface and accessibility' },
      { name: 'N. Chowdhury', role: 'Designer', responsibility: 'Figma and demo visuals' },
    ],
  },
  {
    title: 'Delta AI Buildathon',
    organizer: 'Riverine Labs Collective',
    shortDescription:
      'Machine-learning buildathon focused on Bengali-language NLP and low-resource datasets.',
    description:
      'Sample record. Delta AI Buildathon is a fictional event. Teams produce a working ML application using Bengali text or speech data, and are judged on model quality and the clarity of their documentation.',
    category: 'AI / Machine Learning',
    mode: 'online',
    location: 'Online',
    country: 'Bangladesh',
    priority: 'medium',
    currentStage: 'registration',
    startOffset: 46,
    endOffset: 48,
    registrationStartOffset: -6,
    registrationDeadlineOffset: 30,
    projectSubmissionOffset: 47,
    presentationOffset: 48,
    resultOffset: 55,
    teamName: 'Byte Squad',
    tags: ['nlp', 'bengali', 'machine-learning'],
    prizePool: 'USD 2,000 equivalent',
    minTeamSize: 2,
    maxTeamSize: 5,
    websiteUrl: 'https://example.org/delta-ai-buildathon',
    preparationStatus: 'Registered — scoping the dataset',
    notes:
      'Sample note: the Bengali sentiment dataset from the last edition is worth reusing — check the licence before committing to it.',
    milestones: [
      {
        title: 'Dataset access opens',
        date: dayOffset(new Date(), 18),
        description: 'The organisers release the training corpus.',
        priority: 'medium',
      },
    ],
    tasks: [
      {
        title: 'Evaluate the Bengali sentiment dataset',
        description: 'Check the licence, size and label quality.',
        priority: 'medium',
        status: 'todo',
      },
      {
        title: 'Set up the shared model repo',
        priority: 'low',
        status: 'todo',
      },
    ],
    resources: [
      { label: 'Sample dataset guide', url: 'https://example.org/delta-ai-buildathon/dataset', type: 'documentation' },
    ],
    teamMembers: [
      { name: 'You', role: 'Team Lead' },
      { name: 'A. Rahman', role: 'ML Engineer' },
      { name: 'T. Hasan', role: 'Data Engineer' },
    ],
  },
  {
    title: 'GreenCity Climate Challenge',
    organizer: 'Sustainable Cities Foundation',
    shortDescription:
      'Climate-tech challenge rewarding projects that measurably reduce urban waste or emissions.',
    description:
      'Sample record. GreenCity Climate Challenge is a fictional competition. Submissions are assessed on measurable environmental impact, feasibility and community reach.',
    category: 'ClimateTech',
    mode: 'offline',
    location: 'Chattogram, Bangladesh',
    country: 'Bangladesh',
    priority: 'low',
    currentStage: 'registration',
    startOffset: 70,
    endOffset: 72,
    registrationStartOffset: 2,
    registrationDeadlineOffset: 48,
    projectSubmissionOffset: 71,
    presentationOffset: 72,
    resultOffset: 80,
    teamName: 'Byte Squad',
    tags: ['climate', 'sensors', 'hardware'],
    minTeamSize: 3,
    maxTeamSize: 5,
    websiteUrl: 'https://example.org/greencity-challenge',
    preparationStatus: 'Not registered yet',
    notes: 'Sample note: offline event, so the travel budget needs agreeing before registering.',
    tasks: [
      {
        title: 'Decide whether to enter',
        description: 'Weigh the travel cost against the offline-only format.',
        priority: 'low',
        status: 'todo',
      },
    ],
    teamMembers: [{ name: 'You', role: 'Team Lead' }],
  },

  /* ----------------------------- Ongoing (2) ---------------------------- */
  {
    title: 'MediTrack Innovate Challenge',
    organizer: 'Bangladesh Health Innovation Forum',
    shortDescription:
      'A live 48-hour healthcare hackathon building triage and referral tools for rural clinics.',
    description:
      'Sample record. MediTrack Innovate Challenge is a fictional event currently in its development phase. Teams are building tools that help rural clinic staff triage patients and manage referrals with limited connectivity.',
    category: 'Healthcare',
    mode: 'offline',
    location: 'Sylhet, Bangladesh',
    country: 'Bangladesh',
    priority: 'high',
    currentStage: 'development',
    startOffset: -1,
    endOffset: 1,
    registrationStartOffset: -30,
    registrationDeadlineOffset: -12,
    projectSubmissionOffset: 1,
    presentationOffset: 1,
    resultOffset: 4,
    teamName: 'Byte Squad',
    tags: ['healthcare', 'offline-first', 'mobile'],
    prizePool: 'BDT 100,000',
    minTeamSize: 2,
    maxTeamSize: 4,
    websiteUrl: 'https://example.org/meditrack-innovate',
    submissionUrl: 'https://example.org/meditrack-innovate/submit',
    communityUrl: 'https://example.org/meditrack-innovate/discord',
    preparationStatus: 'Development sprint — features frozen tomorrow',
    notes:
      'Sample note: offline sync is the risky part. Test with airplane mode before the submission window closes.',
    milestones: [
      {
        title: 'Feature freeze',
        date: dayOffset(new Date(), 0),
        time: '20:00',
        description: 'No new features after this point — only bug fixes.',
        priority: 'high',
      },
      {
        title: 'Submission window opens',
        date: dayOffset(new Date(), 1),
        time: '09:00',
        link: 'https://example.org/meditrack-innovate/submit',
        priority: 'high',
      },
    ],
    tasks: [
      {
        title: 'Implement offline sync queue',
        description: 'Queue triage records locally and flush them when connectivity returns.',
        assignedTo: 'A. Rahman',
        dueDate: dayOffset(new Date(), 0) + 'T12:00:00.000Z',
        priority: 'high',
        status: 'in_progress',
      },
      {
        title: 'Test the referral flow on a low-end Android',
        priority: 'high',
        status: 'in_progress',
      },
      {
        title: 'Write the demo script',
        assignedTo: 'N. Chowdhury',
        priority: 'medium',
        status: 'todo',
      },
      {
        title: 'Record the demo video',
        priority: 'medium',
        status: 'todo',
      },
      {
        title: 'Prepare the certificate request form',
        priority: 'low',
        status: 'completed',
      },
    ],
    resources: [
      { label: 'Sample project repository', url: 'https://example.org/meditrack-innovate/repo', type: 'github' },
      { label: 'Sample Figma file', url: 'https://example.org/meditrack-innovate/figma', type: 'figma' },
      { label: 'Sample API notes', url: 'https://example.org/meditrack-innovate/api', type: 'documentation' },
    ],
    teamMembers: [
      { name: 'You', role: 'Team Lead', responsibility: 'Submissions and final review' },
      { name: 'A. Rahman', role: 'Backend Developer', responsibility: 'Sync queue and data model' },
      { name: 'S. Islam', role: 'Mobile Developer', responsibility: 'Clinic triage app' },
      { name: 'N. Chowdhury', role: 'Designer', responsibility: 'Interface and demo' },
    ],
  },
  {
    title: 'FinSecure Campus Cup',
    organizer: 'Meridian Fintech Forum',
    shortDescription:
      'Ongoing campus cup on fraud detection and payment reliability for small merchants.',
    description:
      'Sample record. FinSecure Campus Cup is a fictional event in its presentation phase. The final round requires a short pitch and a working demo.',
    category: 'FinTech',
    mode: 'hybrid',
    location: 'Dhaka, Bangladesh',
    country: 'Bangladesh',
    priority: 'medium',
    currentStage: 'presentation',
    startOffset: -3,
    endOffset: 1,
    registrationStartOffset: -40,
    registrationDeadlineOffset: -20,
    projectSubmissionOffset: -1,
    presentationOffset: 0,
    resultOffset: 2,
    teamName: 'Byte Squad',
    tags: ['fintech', 'fraud', 'backend'],
    prizePool: 'BDT 80,000',
    minTeamSize: 2,
    maxTeamSize: 4,
    websiteUrl: 'https://example.org/finsecure-cup',
    submissionUrl: 'https://example.org/finsecure-cup/submit',
    preparationStatus: 'Presentation today — final rehearsal outstanding',
    notes:
      'Sample note: the judges asked about false positives last year. Lead with the precision/recall numbers.',
    milestones: [
      {
        title: 'Final pitch',
        date: dayOffset(new Date(), 0),
        time: '14:30',
        description: 'Ten-minute pitch to the final panel.',
        priority: 'high',
      },
      {
        title: 'Results announced',
        date: dayOffset(new Date(), 2),
        priority: 'medium',
      },
    ],
    tasks: [
      {
        title: 'Final rehearsal',
        description: 'Full run-through with the 10-minute timer.',
        assignedTo: 'You',
        dueDate: dayOffset(new Date(), 0) + 'T10:00:00.000Z',
        priority: 'high',
        status: 'todo',
      },
      {
        title: 'Prepare the backup offline demo video',
        priority: 'high',
        status: 'in_progress',
      },
      {
        title: 'Build the results slide',
        priority: 'medium',
        status: 'completed',
      },
    ],
    resources: [
      { label: 'Sample deck', url: 'https://example.org/finsecure-cup/slides', type: 'slides' },
      { label: 'Sample repository', url: 'https://example.org/finsecure-cup/repo', type: 'github' },
      { label: 'Sample deployment', url: 'https://example.org/finsecure-cup/demo', type: 'deployment' },
    ],
    teamMembers: [
      { name: 'You', role: 'Team Lead', responsibility: 'Pitch delivery' },
      { name: 'T. Hasan', role: 'Backend Developer', responsibility: 'Fraud scoring service' },
      { name: 'N. Chowdhury', role: 'Designer', responsibility: 'Slides and demo' },
    ],
  },

  /* ---------------------------- Completed (3) --------------------------- */
  {
    title: 'Syntax Sprint 2026',
    organizer: 'Northfield Institute of Technology',
    shortDescription:
      'Completed hackathon — our team took the runner-up position with a school-attendance platform.',
    description:
      'Sample record. Syntax Sprint 2026 is a fictional event we have already completed. The project was a school-attendance platform for coaching centres.',
    category: 'Web Development',
    mode: 'online',
    location: 'Online',
    country: 'Bangladesh',
    priority: 'medium',
    currentStage: 'final_result',
    startOffset: -180,
    endOffset: -178,
    registrationStartOffset: -210,
    registrationDeadlineOffset: -195,
    projectSubmissionOffset: -179,
    presentationOffset: -178,
    resultOffset: -174,
    teamName: 'Byte Squad',
    tags: ['web', 'education', 'backend'],
    prizePool: 'BDT 60,000',
    minTeamSize: 2,
    maxTeamSize: 4,
    websiteUrl: 'https://example.org/syntax-sprint-2026',
    result: 'first_runner_up',
    position: '1st Runner-up',
    projectName: 'AttendEase',
    preparationStatus: 'Completed — 1st runner-up',
    notes:
      'Sample note: the demo broke on the judge’s machine because we relied on a hard-coded API key. Next time, ship a seeded offline demo.',
    tasks: [
      {
        title: 'Write the retro notes',
        priority: 'low',
        status: 'completed',
      },
    ],
    resources: [
      { label: 'Sample project repository', url: 'https://example.org/syntax-sprint-2026/repo', type: 'github' },
      { label: 'Sample demo video', url: 'https://example.org/syntax-sprint-2026/video', type: 'demo_video' },
      { label: 'Sample certificate', url: 'https://example.org/syntax-sprint-2026/certificate', type: 'documentation' },
    ],
    teamMembers: [
      { name: 'You', role: 'Team Lead' },
      { name: 'A. Rahman', role: 'Backend Developer' },
      { name: 'S. Islam', role: 'Frontend Developer' },
    ],
  },
  {
    title: 'CyberSafe Bangladesh 2026',
    organizer: 'Digital Security Collective',
    shortDescription:
      'Completed cybersecurity competition — our team reached the final round.',
    description:
      'Sample record. CyberSafe Bangladesh 2026 is a fictional event we have completed. The project was a phishing-awareness toolkit for small businesses.',
    category: 'Cybersecurity',
    mode: 'offline',
    location: 'Dhaka, Bangladesh',
    country: 'Bangladesh',
    priority: 'low',
    currentStage: 'final_result',
    startOffset: -300,
    endOffset: -298,
    registrationStartOffset: -330,
    registrationDeadlineOffset: -310,
    projectSubmissionOffset: -299,
    presentationOffset: -298,
    resultOffset: -292,
    teamName: 'Byte Squad',
    tags: ['security', 'training', 'tooling'],
    minTeamSize: 2,
    maxTeamSize: 4,
    websiteUrl: 'https://example.org/cybersafe-bd-2026',
    result: 'finalist',
    position: 'Finalist',
    projectName: 'PhishShield',
    preparationStatus: 'Completed — finalist',
    notes: 'Sample note: the capture-the-flag warm-up was worth doing — we nearly missed the final round.',
    tasks: [],
    resources: [
      { label: 'Sample repository', url: 'https://example.org/cybersafe-bd-2026/repo', type: 'github' },
      { label: 'Sample certificate', url: 'https://example.org/cybersafe-bd-2026/certificate', type: 'documentation' },
    ],
    teamMembers: [
      { name: 'You', role: 'Team Lead' },
      { name: 'T. Hasan', role: 'Security Engineer' },
    ],
  },
  {
    title: 'Mobile Money Mashup 2025',
    organizer: 'Meridian Fintech Forum',
    shortDescription:
      'Completed fintech event — our team won with a merchant reconciliation tool.',
    description:
      'Sample record. Mobile Money Mashup 2025 is a fictional event we won. The project was a reconciliation tool for small merchants using mobile payments.',
    category: 'FinTech',
    mode: 'hybrid',
    location: 'Dhaka, Bangladesh',
    country: 'Bangladesh',
    priority: 'medium',
    currentStage: 'final_result',
    startOffset: -420,
    endOffset: -418,
    registrationStartOffset: -450,
    registrationDeadlineOffset: -435,
    projectSubmissionOffset: -419,
    presentationOffset: -418,
    resultOffset: -410,
    teamName: 'Byte Squad',
    tags: ['fintech', 'payments', 'data'],
    prizePool: 'BDT 120,000',
    minTeamSize: 2,
    maxTeamSize: 4,
    websiteUrl: 'https://example.org/mobile-money-mashup-2025',
    result: 'winner',
    position: 'Champion',
    projectName: 'KhataSync',
    preparationStatus: 'Completed — champion',
    notes:
      'Sample note: the reconciliation algorithm came from a spreadsheet we had already built for a relative. Turn personal tools into project ideas.',
    tasks: [],
    resources: [
      { label: 'Sample repository', url: 'https://example.org/mobile-money-mashup-2025/repo', type: 'github' },
      { label: 'Sample demo', url: 'https://example.org/mobile-money-mashup-2025/demo', type: 'deployment' },
      { label: 'Sample certificate', url: 'https://example.org/mobile-money-mashup-2025/certificate', type: 'documentation' },
    ],
    teamMembers: [
      { name: 'You', role: 'Team Lead' },
      { name: 'T. Hasan', role: 'Backend Developer' },
      { name: 'S. Islam', role: 'Frontend Developer' },
      { name: 'N. Chowdhury', role: 'Designer' },
    ],
  },
]

/** Insert the sample data. Safe to call repeatedly — it only seeds once. */
export function seedIfNeeded(now: Date = new Date()): boolean {
  if (hasSeeded()) return false

  const db = getDb()
  const run = db.transaction(() => {
    for (const seed of SEED) {
      const hackathon = createHackathon({
        title: seed.title,
        organizer: seed.organizer,
        shortDescription: seed.shortDescription,
        description: seed.description,
        category: seed.category,
        logoUrl: null,
        bannerUrl: null,
        startDate: dayOffset(now, seed.startOffset),
        endDate: dayOffset(now, seed.endOffset),
        registrationStart:
          seed.registrationStartOffset === undefined
            ? null
            : dayOffset(now, seed.registrationStartOffset),
        registrationDeadline:
          seed.registrationDeadlineOffset === undefined
            ? null
            : dayOffset(now, seed.registrationDeadlineOffset),
        teamFormationDeadline: null,
        ideaSubmissionDeadline: null,
        preliminaryRound: null,
        finalRound: null,
        projectSubmissionDeadline:
          seed.projectSubmissionOffset === undefined
            ? null
            : dayOffset(now, seed.projectSubmissionOffset),
        presentationDate:
          seed.presentationOffset === undefined ? null : dayOffset(now, seed.presentationOffset),
        resultAnnouncementDate:
          seed.resultOffset === undefined ? null : dayOffset(now, seed.resultOffset),
        location: seed.location,
        mode: seed.mode,
        country: seed.country,
        websiteUrl: seed.websiteUrl ?? null,
        registrationUrl: seed.websiteUrl ? `${seed.websiteUrl}/register` : null,
        rulebookUrl: seed.websiteUrl ? `${seed.websiteUrl}/rulebook` : null,
        communityUrl: seed.communityUrl ?? null,
        submissionUrl: seed.submissionUrl ?? (seed.websiteUrl ? `${seed.websiteUrl}/submit` : null),
        prizePool: seed.prizePool ?? null,
        participationFee: null,
        minTeamSize: seed.minTeamSize ?? null,
        maxTeamSize: seed.maxTeamSize ?? null,
        teamName: seed.teamName,
        teamContact: null,
        teamCommunicationUrl: seed.communityUrl ?? null,
        priority: seed.priority,
        currentStage: seed.currentStage,
        statusOverride: null,
        notes: seed.notes ?? null,
        preparationStatus: seed.preparationStatus ?? null,
        preparationHours: null,
        tags: seed.tags,
        result: seed.result ?? null,
        position: seed.position ?? null,
        projectName: seed.projectName ?? null,
        projectGithubUrl: seed.resources?.find((r) => r.type === 'github')?.url ?? null,
        demoUrl: seed.resources?.find((r) => r.type === 'deployment')?.url ?? null,
        certificateUrl: seed.resources?.find((r) => r.label.includes('certificate'))?.url ?? null,
        isArchived: false,
        isDraft: false,
        isDemo: true,
      })

      for (const milestone of seed.milestones ?? []) {
        createMilestone({
          hackathonId: hackathon.id,
          title: milestone.title,
          date: milestone.date,
          time: milestone.time ?? null,
          description: milestone.description ?? null,
          link: milestone.link ?? null,
          priority: milestone.priority ?? 'medium',
        })
      }

      for (const task of seed.tasks ?? []) {
        createTask({
          hackathonId: hackathon.id,
          title: task.title,
          description: task.description ?? null,
          assignedTo: task.assignedTo ?? null,
          dueDate: task.dueDate ?? null,
          priority: task.priority ?? 'medium',
          status: task.status ?? 'todo',
        })
      }

      for (const resource of seed.resources ?? []) {
        createResource({
          hackathonId: hackathon.id,
          label: resource.label,
          url: resource.url,
          type: resource.type,
        })
      }

      for (const member of seed.teamMembers ?? []) {
        createTeamMember({
          hackathonId: hackathon.id,
          name: member.name,
          role: member.role,
          email: member.email ?? null,
          responsibility: member.responsibility ?? null,
        })
      }
    }
  })

  run()
  markSeeded()
  return true
}

/** Remove every sample record — used by "Reset sample data" in Settings. */
export function removeSeedData(): number {
  const db = getDb()
  const result = db.prepare('DELETE FROM hackathons WHERE is_demo = 1').run()
  return result.changes
}
