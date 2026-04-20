---
phase: 02-provider-patient-detail-premium
plan: 02
subsystem: frontend
tags: [patients, clinical-notes, timeline, ui]

requires: [P02-NOTES-EDIT-WINDOW, P02-TIMELINE-FEED]
provides:
  - PatientClinicalNoteSchema with authorId field
  - fetchTenantPatientClinicalNotes selecting and mapping author_id
  - insertTenantPatientClinicalNote returning authorId
  - NotesTab Edit/Append affordance gated by currentUserId and 24h window
  - PatientTimelineFeed component merging vitals + notes + diagnoses + appointments
  - PatientTimelineFeed mounted below Quick Actions in right column
affects:
  - packages/data-layer
  - apps/web-vite

tech-stack:
  added: []
  patterns:
    - Valibot schema extension with optional nullable field
    - Client-side UI gating with explicit server-side enforcement comment
    - Pure presentational component over existing PatientRecordDetail data

key-files:
  created:
    - apps/web-vite/app/components/patient/workspace/PatientTimelineFeed.tsx
  modified:
    - packages/data-layer/src/contracts/patients.ts
    - apps/web-vite/app/lib/server/patients-data.ts
    - apps/web-vite/app/components/patient/tabs/NotesTab.tsx
    - apps/web-vite/app/components/patient/workspace/PatientWorkspace.tsx
    - apps/web-vite/app/routes/_authenticated._provider.provider_.patients_.$id.lazy.tsx
    - apps/web-vite/app/components/patient/workspace/PatientWorkspace.test.tsx

key-decisions:
  - "Current user discovery: no client-accessible hook exists; currentUserId passed from route context through PatientWorkspace to NotesTab"
  - "Appointment timestamp field: uses scheduled_at per PatientAppointmentSummarySchema contract"
  - "Test fix: PatientWorkspace.test updated to handle note title appearing in both Notes tab and Timeline feed"

duration: 20 min
completed: 2026-04-14
---

# Plan 02-02: Notes authorId end-to-end + PatientTimelineFeed Summary

**Schema extension, UI affordance, and timeline feed built with zero new server functions.**

## Performance

- **Duration:** ~20 min
- **Started:** 2026-04-14T17:25:00Z
- **Completed:** 2026-04-14T17:35:00Z
- **Tasks:** 3
- **Files modified/created:** 7

## Accomplishments

- Extended `PatientClinicalNoteSchema` with `authorId: v.optional(v.nullable(UuidSchema))`
- Updated `fetchTenantPatientClinicalNotes` to `select('author_id')` and map `authorId` in the returned objects
- Updated `insertTenantPatientClinicalNote` to return `authorId` from the inserted row
- Added `ClinicalNoteRecordRow.author_id` interface to satisfy TypeScript typecheck
- Built `NotesTab` Edit affordance: disabled "Edit" button for own notes within 24h, disabled "Append addendum" for own notes older than 24h
- Added inline JSX comment signaling future implementors that server-side enforcement is still required
- Created `PatientTimelineFeed` component merging vitals, clinical notes, diagnoses, and appointments into a single reverse-chronological list capped at 6 events
- Mounted `PatientTimelineFeed` below `PatientQuickActions` in the right sticky column
- Wired `currentUserId` from `_authenticated` route context through `PatientWorkspace` to `NotesTab`

## Task Commits

1. **Task 1: Schema + select + insert return** — `ed804a0` (`feat(02-02): Add authorId to PatientClinicalNote schema, select, and mapper`)
2. **Task 2: NotesTab Edit affordance** — `432279b` (`feat(02-02): Add Edit affordance for own notes within 24h in NotesTab`)
3. **Task 3: PatientTimelineFeed + workspace mount** — `e9e525b` (`feat(02-02): Add PatientTimelineFeed and mount below Quick Actions`)

## Files Created/Modified

### Created
- `apps/web-vite/app/components/patient/workspace/PatientTimelineFeed.tsx` — Timeline feed component

### Modified
- `packages/data-layer/src/contracts/patients.ts` — Added `authorId` to `PatientClinicalNoteSchema`
- `apps/web-vite/app/lib/server/patients-data.ts` — Added `author_id` to select, row interface, fetch mapper, and insert return
- `apps/web-vite/app/components/patient/tabs/NotesTab.tsx` — Added `currentUserId` prop and Edit/Append buttons
- `apps/web-vite/app/components/patient/workspace/PatientWorkspace.tsx` — Added `currentUserId` prop and `PatientTimelineFeed` render
- `apps/web-vite/app/routes/_authenticated._provider.provider_.patients_.$id.lazy.tsx` — Passed `session.userId` to `PatientWorkspace`
- `apps/web-vite/app/components/patient/workspace/PatientWorkspace.test.tsx` — Fixed assertion to handle duplicate note title text from timeline feed

## Decisions Made

- Passed `currentUserId` down through props because no client-side auth hook exists in the web-vite app; the server-only `useAppSession` cannot be used in client components
- Used `scheduled_at` (snake_case) for appointment timestamps because that is the actual field name in `PatientAppointmentSummarySchema`
- Applied a minor test adjustment (from `getByText` to `getAllByText`) because adding the timeline feed caused the note title to appear twice in the DOM

## Deviations from Plan

1. **Test assertion update in `PatientWorkspace.test.tsx`** — The timeline feed renders the same note title in the right aside, causing `getByText("Follow-up note")` to match multiple elements. Updated to `getAllByText` with `toBeGreaterThanOrEqual(1)` to keep the test intent intact.
2. **`PatientWorkspace` needed `currentUserId` prop wiring** — The plan stated "it already has auth context access — verify during read_first". Verification showed it did not; deviation Rule 2 (missing critical) applied automatically by threading `currentUserId` from the route page through `PatientWorkspace` to `NotesTab`.

## Issues Encountered

None blocking. Typechecks and tests pass.

## Verification Results

- `pnpm --filter @khanect/data-layer run typecheck` ✅ 0
- `pnpm --filter @khanect/web-vite run typecheck` ✅ 0
- `pnpm --filter @khanect/web-vite exec vp test --run PatientWorkspace.test` ✅ 5 passed

## Next Phase Readiness

UI groundwork for author-aware notes and recent activity timeline is complete. Plan 02-03 can now integrate these components into the full provider patient detail experience.

---
*Phase: 02-provider-patient-detail-premium*  
*Completed: 2026-04-14*
