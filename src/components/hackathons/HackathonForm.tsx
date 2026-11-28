'use client'

import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Field, Input, Select, Textarea } from '@/components/ui/Field'
import { IconButton } from '@/components/ui/IconButton'
import { Badge } from '@/components/ui/Badge'
import {
  CATEGORIES,
  COMPETITION_MODES,
  HACKATHON_STAGES,
  MODE_LABELS,
  PRIORITIES,
  PRIORITY_LABELS,
  RESULTS,
  RESULT_LABELS,
  STAGE_LABELS,
  type Hackathon,
  type Milestone,
} from '@/lib/domain/types'
import {
  parseTags,
  toFormValues,
  toMilestoneFormValues,
  type HackathonFormValues,
  type MilestoneFormValues,
} from './form-values'
import type { MilestoneInput } from '@/lib/validation/schemas'

export interface HackathonFormPayload {
  values: Partial<Hackathon>
  milestones: MilestoneInput[]
}

export interface HackathonFormProps {
  hackathon: Hackathon | null
  milestones: Milestone[]
  busy: boolean
  formError: string | null
  onSubmit: (payload: HackathonFormPayload, asDraft: boolean) => void
  onCancel: () => void
}

type Errors = Record<string, string>

export function HackathonForm({
  hackathon,
  milestones,
  busy,
  formError,
  onSubmit,
  onCancel,
}: HackathonFormProps) {
  const [values, setValues] = useState<HackathonFormValues>(() => toFormValues(hackathon))
  const [rows, setRows] = useState<MilestoneFormValues[]>(() =>
    toMilestoneFormValues(milestones),
  )
  const [errors, setErrors] = useState<Errors>({})

  const set = <K extends keyof HackathonFormValues>(
    key: K,
    value: HackathonFormValues[K],
  ) => {
    setValues((current) => ({ ...current, [key]: value }))
    setErrors((current) => {
      if (!current[key]) return current
      const next = { ...current }
      delete next[key]
      return next
    })
  }

  const addMilestone = () => {
    setRows((current) => [
      ...current,
      {
        key: `new-${Date.now()}-${current.length}`,
        title: '',
        date: '',
        time: '',
        description: '',
        link: '',
        priority: 'medium',
      },
    ])
  }

  const updateMilestone = (key: string, patch: Partial<MilestoneFormValues>) => {
    setRows((current) => current.map((row) => (row.key === key ? { ...row, ...patch } : row)))
  }

  const removeMilestone = (key: string) => {
    setRows((current) => current.filter((row) => row.key !== key))
  }

  const buildPayload = (): HackathonFormPayload => {
    const trimmed = (value: string) => value.trim()
    const orNull = (value: string) => (trimmed(value) === '' ? null : trimmed(value))

    return {
      values: {
        title: trimmed(values.title),
        organizer: orNull(values.organizer),
        shortDescription: orNull(values.shortDescription),
        description: orNull(values.description),
        category: orNull(values.category),
        logoUrl: orNull(values.logoUrl),
        bannerUrl: orNull(values.bannerUrl),

        startDate: orNull(values.startDate),
        endDate: orNull(values.endDate),
        registrationStart: orNull(values.registrationStart),
        registrationDeadline: orNull(values.registrationDeadline),
        teamFormationDeadline: orNull(values.teamFormationDeadline),
        ideaSubmissionDeadline: orNull(values.ideaSubmissionDeadline),
        preliminaryRound: orNull(values.preliminaryRound),
        finalRound: orNull(values.finalRound),
        projectSubmissionDeadline: orNull(values.projectSubmissionDeadline),
        presentationDate: orNull(values.presentationDate),
        resultAnnouncementDate: orNull(values.resultAnnouncementDate),

        location: orNull(values.location),
        mode: values.mode === '' ? null : values.mode,
        country: orNull(values.country),
        websiteUrl: orNull(values.websiteUrl),
        registrationUrl: orNull(values.registrationUrl),
        rulebookUrl: orNull(values.rulebookUrl),
        communityUrl: orNull(values.communityUrl),
        submissionUrl: orNull(values.submissionUrl),
        prizePool: orNull(values.prizePool),
        participationFee: orNull(values.participationFee),
        minTeamSize: values.minTeamSize.trim() === '' ? null : Number(values.minTeamSize),
        maxTeamSize: values.maxTeamSize.trim() === '' ? null : Number(values.maxTeamSize),

        teamName: orNull(values.teamName),
        teamContact: orNull(values.teamContact),
        teamCommunicationUrl: orNull(values.teamCommunicationUrl),

        priority: values.priority,
        currentStage: values.currentStage,
        statusOverride: values.statusOverride === '' ? null : values.statusOverride,
        notes: orNull(values.notes),
        preparationStatus: orNull(values.preparationStatus),
        preparationHours:
          values.preparationHours.trim() === '' ? null : Number(values.preparationHours),
        tags: parseTags(values.tags),

        result: values.result === '' ? null : values.result,
        position: orNull(values.position),
        projectName: orNull(values.projectName),
        projectGithubUrl: orNull(values.projectGithubUrl),
        demoUrl: orNull(values.demoUrl),
        certificateUrl: orNull(values.certificateUrl),
      },
      milestones: rows
        .filter((row) => row.title.trim() !== '' && row.date !== '')
        .map((row) => ({
          id: row.id,
          hackathonId: hackathon?.id ?? '',
          title: row.title.trim(),
          date: row.date,
          time: row.time.trim() === '' ? null : row.time.trim(),
          description: row.description.trim() === '' ? null : row.description.trim(),
          link: row.link.trim() === '' ? null : row.link.trim(),
          priority: row.priority,
        })),
    }
  }

  const handleSubmit = (asDraft: boolean) => {
    const payload = buildPayload()

    // Client-side checks that are cheap and give immediate feedback.
    const nextErrors: Errors = {}
    if (payload.values.title!.trim() === '') {
      nextErrors.title = 'Title is required'
    }
    if (!asDraft) {
      if (!payload.values.startDate) nextErrors.startDate = 'A start date is required'
      if (!payload.values.endDate) nextErrors.endDate = 'An end date is required'
    }
    if (
      payload.values.startDate &&
      payload.values.endDate &&
      payload.values.startDate > payload.values.endDate
    ) {
      nextErrors.endDate = 'The end date cannot be before the start date'
    }

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      // Move focus to the first problem so the user is not left hunting.
      const first = document.getElementById(`field-${Object.keys(nextErrors)[0]}`)
      first?.focus()
      first?.scrollIntoView({ block: 'center', behavior: 'smooth' })
      return
    }

    onSubmit(payload, asDraft)
  }

  const field = (
    key: keyof HackathonFormValues,
    label: string,
    options: {
      type?: string
      placeholder?: string
      required?: boolean
      hint?: string
      className?: string
      autoComplete?: string
    } = {},
  ) => {
    const id = `field-${String(key)}`
    return (
      <Field
        label={label}
        htmlFor={id}
        required={options.required}
        hint={options.hint}
        error={errors[String(key)]}
        className={options.className}
      >
        <Input
          id={id}
          type={options.type ?? 'text'}
          value={String(values[key] ?? '')}
          placeholder={options.placeholder}
          autoComplete={options.autoComplete}
          invalid={Boolean(errors[String(key)])}
          onChange={(event) => set(key, event.target.value as never)}
        />
      </Field>
    )
  }

  return (
    <div className="space-y-7">
      {/* Section A — Basic information */}
      <section aria-labelledby="section-basic">
        <h3
          id="section-basic"
          className="mb-1 text-xs font-semibold tracking-wider text-ink-3 uppercase"
        >
          Section A — Basic information
        </h3>
        <p className="mb-3 text-xs text-ink-3">
          The title is the only required field. Everything else can be filled in later.
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          {field('title', 'Hackathon title', { required: true, placeholder: 'e.g. Northfield DevSprint' })}
          {field('organizer', 'Organization / organizer', { placeholder: 'e.g. Northfield Institute of Technology' })}
          <Field
            label="Category"
            htmlFor="field-category"
            className="sm:col-span-2"
          >
            <Select
              id="field-category"
              value={values.category}
              onChange={(event) => set('category', event.target.value)}
            >
              <option value="">Select a category</option>
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </Select>
          </Field>
          {field('shortDescription', 'Short description', {
            placeholder: 'One line that explains the event',
            className: 'sm:col-span-2',
          })}
          <Field
            label="Detailed description"
            htmlFor="field-description"
            className="sm:col-span-2"
          >
            <Textarea
              id="field-description"
              rows={4}
              value={values.description}
              onChange={(event) => set('description', event.target.value)}
              placeholder="What the competition is about, how it is judged, what you need to build."
            />
          </Field>
          {field('logoUrl', 'Logo URL', { type: 'url', placeholder: 'https://…' })}
          {field('bannerUrl', 'Banner image URL', { type: 'url', placeholder: 'https://…' })}
        </div>
      </section>

      {/* Section B — Important dates */}
      <section aria-labelledby="section-dates">
        <h3
          id="section-dates"
          className="mb-1 text-xs font-semibold tracking-wider text-ink-3 uppercase"
        >
          Section B — Important dates
        </h3>
        <p className="mb-3 text-xs text-ink-3">
          Only the start and end dates are required. Every other date is optional — leave a
          field blank if the event does not have that stage.
        </p>

        <div className="grid gap-4 sm:grid-cols-2">
          {field('startDate', 'Hackathon starting date', { type: 'date', required: true })}
          {field('endDate', 'Hackathon ending date', { type: 'date', required: true })}
          {field('registrationStart', 'Registration start date', { type: 'date' })}
          {field('registrationDeadline', 'Registration deadline', { type: 'date' })}
          {field('teamFormationDeadline', 'Team formation deadline', { type: 'date' })}
          {field('ideaSubmissionDeadline', 'Idea submission deadline', { type: 'date' })}
          {field('preliminaryRound', 'Preliminary round', { type: 'date' })}
          {field('finalRound', 'Final round', { type: 'date' })}
          {field('projectSubmissionDeadline', 'Project submission deadline', { type: 'date' })}
          {field('presentationDate', 'Presentation date', { type: 'date' })}
          {field('resultAnnouncementDate', 'Result announcement date', { type: 'date' })}
        </div>

        <div className="mt-5 rounded-[var(--radius-control)] border border-hairline bg-surface-2 p-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div>
              <h4 className="text-sm font-medium">Custom milestones</h4>
              <p className="text-xs text-ink-3">
                Any other date that matters — a workshop, a demo dry run, an internal deadline.
              </p>
            </div>
            <Button size="sm" onClick={addMilestone}>
              <Plus className="h-3.5 w-3.5" strokeWidth={2} aria-hidden />
              Add milestone
            </Button>
          </div>

          {rows.length === 0 ? (
            <p className="rounded-[var(--radius-control)] border border-dashed border-hairline-strong px-3 py-4 text-center text-xs text-ink-3">
              No custom milestones yet.
            </p>
          ) : (
            <ul className="space-y-3">
              {rows.map((row) => (
                <li
                  key={row.key}
                  className="rounded-[var(--radius-control)] border border-hairline bg-surface p-3"
                >
                  <div className="mb-2 flex items-center justify-between">
                    <Badge tone="neutral">Milestone</Badge>
                    <IconButton
                      label="Remove milestone"
                      tone="danger"
                      size="sm"
                      onClick={() => removeMilestone(row.key)}
                    >
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
                    </IconButton>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Field label="Title" className="sm:col-span-2">
                      <Input
                        value={row.title}
                        onChange={(event) => updateMilestone(row.key, { title: event.target.value })}
                        placeholder="e.g. Demo dry run"
                      />
                    </Field>
                    <Field label="Date">
                      <Input
                        type="date"
                        value={row.date}
                        onChange={(event) => updateMilestone(row.key, { date: event.target.value })}
                      />
                    </Field>
                    <Field label="Time">
                      <Input
                        type="time"
                        value={row.time}
                        onChange={(event) => updateMilestone(row.key, { time: event.target.value })}
                      />
                    </Field>
                    <Field label="Description" className="sm:col-span-2">
                      <Input
                        value={row.description}
                        onChange={(event) =>
                          updateMilestone(row.key, { description: event.target.value })
                        }
                        placeholder="What happens at this milestone"
                      />
                    </Field>
                    <Field label="Related link">
                      <Input
                        type="url"
                        value={row.link}
                        onChange={(event) => updateMilestone(row.key, { link: event.target.value })}
                        placeholder="https://…"
                      />
                    </Field>
                    <Field label="Priority">
                      <Select
                        value={row.priority}
                        onChange={(event) =>
                          updateMilestone(row.key, { priority: event.target.value as never })
                        }
                      >
                        {PRIORITIES.map((priority) => (
                          <option key={priority} value={priority}>
                            {PRIORITY_LABELS[priority]}
                          </option>
                        ))}
                      </Select>
                    </Field>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Section C — Event information */}
      <section aria-labelledby="section-event">
        <h3
          id="section-event"
          className="mb-1 text-xs font-semibold tracking-wider text-ink-3 uppercase"
        >
          Section C — Event information
        </h3>
        <p className="mb-3 text-xs text-ink-3">Links, format and logistics.</p>
        <div className="grid gap-4 sm:grid-cols-2">
          {field('websiteUrl', 'Event website URL', { type: 'url', placeholder: 'https://…' })}
          {field('registrationUrl', 'Registration URL', { type: 'url', placeholder: 'https://…' })}
          {field('rulebookUrl', 'Rulebook URL', { type: 'url', placeholder: 'https://…' })}
          {field('communityUrl', 'Discord / community URL', { type: 'url', placeholder: 'https://…' })}
          {field('submissionUrl', 'Submission URL', { type: 'url', placeholder: 'https://…' })}
          {field('location', 'Location', { placeholder: 'e.g. Dhaka, Bangladesh' })}
          <Field label="Competition mode" htmlFor="field-mode">
            <Select
              id="field-mode"
              value={values.mode}
              onChange={(event) => set('mode', event.target.value as never)}
            >
              <option value="">Not specified</option>
              {COMPETITION_MODES.map((mode) => (
                <option key={mode} value={mode}>
                  {MODE_LABELS[mode]}
                </option>
              ))}
            </Select>
          </Field>
          {field('country', 'Country', { placeholder: 'e.g. Bangladesh' })}
          {field('prizePool', 'Prize pool', { placeholder: 'e.g. BDT 150,000' })}
          {field('participationFee', 'Participation fee', { placeholder: 'e.g. Free' })}
          {field('minTeamSize', 'Minimum team size', { type: 'number', placeholder: '2' })}
          {field('maxTeamSize', 'Maximum team size', { type: 'number', placeholder: '4' })}
        </div>
      </section>

      {/* Section D — Team information */}
      <section aria-labelledby="section-team">
        <h3
          id="section-team"
          className="mb-1 text-xs font-semibold tracking-wider text-ink-3 uppercase"
        >
          Section D — Team information
        </h3>
        <p className="mb-3 text-xs text-ink-3">
          Members themselves are managed on the hackathon's Team tab.
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          {field('teamName', 'Team name', { placeholder: 'e.g. Byte Squad' })}
          {field('teamContact', 'Contact information', { placeholder: 'Email or phone' })}
          {field('teamCommunicationUrl', 'Team communication link', {
            type: 'url',
            placeholder: 'https://…',
            className: 'sm:col-span-2',
          })}
        </div>
      </section>

      {/* Section E — Personal tracking */}
      <section aria-labelledby="section-tracking">
        <h3
          id="section-tracking"
          className="mb-1 text-xs font-semibold tracking-wider text-ink-3 uppercase"
        >
          Section E — Personal tracking
        </h3>
        <p className="mb-3 text-xs text-ink-3">
          How you are tracking this event personally.
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Priority" htmlFor="field-priority">
            <Select
              id="field-priority"
              value={values.priority}
              onChange={(event) => set('priority', event.target.value as never)}
            >
              {PRIORITIES.map((priority) => (
                <option key={priority} value={priority}>
                  {PRIORITY_LABELS[priority]}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Current stage" htmlFor="field-currentStage">
            <Select
              id="field-currentStage"
              value={values.currentStage}
              onChange={(event) => set('currentStage', event.target.value as never)}
            >
              {HACKATHON_STAGES.map((stage) => (
                <option key={stage} value={stage}>
                  {STAGE_LABELS[stage]}
                </option>
              ))}
            </Select>
          </Field>
          <Field
            label="Status override"
            htmlFor="field-statusOverride"
            hint="Leave on automatic to let the dates decide."
            className="sm:col-span-2"
          >
            <Select
              id="field-statusOverride"
              value={values.statusOverride}
              onChange={(event) => set('statusOverride', event.target.value as never)}
            >
              <option value="">Automatic (from dates)</option>
              <option value="future">Force — Future</option>
              <option value="ongoing">Force — Ongoing</option>
              <option value="completed">Force — Completed</option>
            </Select>
          </Field>
          {field('preparationStatus', 'Preparation status', {
            placeholder: 'e.g. Registration open — forming the team',
            className: 'sm:col-span-2',
          })}
          {field('preparationHours', 'Estimated preparation hours', {
            type: 'number',
            placeholder: '24',
          })}
          {field('tags', 'Tags', {
            placeholder: 'ai, fintech, web',
            hint: 'Comma separated.',
          })}
          <Field label="Personal notes" htmlFor="field-notes" className="sm:col-span-2">
            <Textarea
              id="field-notes"
              rows={4}
              value={values.notes}
              onChange={(event) => set('notes', event.target.value)}
              placeholder="Ideas, strategies, reminders to yourself."
            />
          </Field>
        </div>
      </section>

      {/* Section F — Result */}
      <section aria-labelledby="section-result">
        <h3
          id="section-result"
          className="mb-1 text-xs font-semibold tracking-wider text-ink-3 uppercase"
        >
          Section F — Result
        </h3>
        <p className="mb-3 text-xs text-ink-3">
          Fill this in once the competition is over.
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Final result" htmlFor="field-result">
            <Select
              id="field-result"
              value={values.result}
              onChange={(event) => set('result', event.target.value as never)}
            >
              <option value="">Not recorded yet</option>
              {RESULTS.map((result) => (
                <option key={result} value={result}>
                  {RESULT_LABELS[result]}
                </option>
              ))}
            </Select>
          </Field>
          {field('position', 'Achievement / position', { placeholder: 'e.g. 1st Runner-up' })}
          {field('projectName', 'Project name', { placeholder: 'e.g. AttendEase' })}
          {field('projectGithubUrl', 'Project GitHub link', { type: 'url', placeholder: 'https://github.com/…' })}
          {field('demoUrl', 'Demo link', { type: 'url', placeholder: 'https://…' })}
          {field('certificateUrl', 'Certificate link', { type: 'url', placeholder: 'https://…' })}
        </div>
      </section>

      {/* Section G — Save */}
      {formError ? (
        <div
          role="alert"
          className="rounded-[var(--radius-control)] border border-urgent/30 bg-urgent-soft px-3 py-2.5 text-xs text-urgent"
        >
          {formError}
        </div>
      ) : null}

      <div className="sticky bottom-0 z-10 -mx-5 mt-6 flex flex-wrap items-center justify-end gap-2 border-t border-hairline bg-surface/95 px-5 py-3 backdrop-blur-md">
        <Button onClick={onCancel} disabled={busy}>
          Cancel
        </Button>
        <Button
          onClick={() => handleSubmit(true)}
          disabled={busy}
          title="Save without the required dates — the record is hidden from the main tabs until it is finished."
        >
          Save as Draft
        </Button>
        <Button variant="primary" onClick={() => handleSubmit(false)} disabled={busy}>
          {busy ? 'Saving…' : 'Save Hackathon'}
        </Button>
      </div>
    </div>
  )
}
