# Hackathon Command Center

A single-user dashboard for tracking every hackathon you enter — from the day
you see the announcement to the day you collect the certificate.

Built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**,
**Tailwind CSS v4** and a local **SQLite** database. Everything runs from one
process: `npm run dev`.

```bash
npm install
npm run dev      # http://localhost:3000
```

The database is created and seeded with eight example hackathons on first run.

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm test` | Unit tests (vitest) |
| `npm run typecheck` | `tsc --noEmit` |

## What it does

- **Overview** — six headline stats plus panels for the next upcoming event,
  the nearest deadline, recently added hackathons, what is running right now,
  an events timeline, and the next preparation tasks.
- **Future / Ongoing / Completed tabs** — the three lifecycle stages, with
  filters, search, six sort modes, and grid or list layouts. Status is derived
  from the dates automatically, and can be overridden per record.
- **Add / Edit form** — six sections covering the basics, eleven named
  deadlines plus repeatable custom milestones, event information, team
  information, personal tracking, and saving (as a record or as a draft).
- **Details page** — Overview, Timeline, Tasks, Team, Resources and Notes
  (Markdown), each fully editable.
- **Calendar** — month and week views, colour-coded by category, with
  deadlines drawn distinctly from multi-day events.
- **Important Deadlines** — every deadline in one chronological list, with
  filters for today, tomorrow, the next week, this month, overdue and
  completed, and a red warning inside 24 hours.
- **Preparation Tasks** — a Kanban board (To Do / In Progress / Completed /
  Blocked) with drag-and-drop, list view, filters and per-hackathon progress.
- **Notifications** — in-app reminders for registration deadlines, start
  dates, submission deadlines, presentation dates and overdue tasks, with
  per-type toggles and lead times.
- **Data** — JSON export and import (merge or replace), CSV export, an
  archive with restore, drafts, and a one-click sample-data reset.

## Architecture

```
src/
  app/          routes (pages) and API route handlers
  components/   layout, ui primitives, feature components
  lib/
    db/         SQLite connection, schema, seed, and one repo module per table
    domain/     pure logic: status, dates, filters, sorts, deadlines, io
    store/      client context that hydrates from the server
    validation/ zod schemas shared by the client forms and the API
```

The **repo layer is the single source of truth**. Server components and API
route handlers both read it directly, so there is no HTTP round-trip on first
paint. The client context holds the same dataset and patches itself from
mutation responses. Swapping in a hosted backend later means reimplementing
`src/lib/db/repo/*` only.

`src/lib/domain/*` is pure — no DOM, no database — and is where all the date,
status, filter and export logic lives, which is why it is unit tested.

## Dates

Date-only values are stored as `YYYY-MM-DD` and parsed to **local** midnight,
never UTC, so a deadline never shifts a day because of the reader's timezone.
End dates are inclusive: an event ending on the 5th is still *ongoing* through
the end of the 5th.

## Sample data

The eight example hackathons are fictional and use `example.org` URLs. Each one
carries a visible **Sample** badge and a flag, the Overview shows a banner
explaining them, and **Settings → Data → Reset sample data** restores them or
clears them away.
