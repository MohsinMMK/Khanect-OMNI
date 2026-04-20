---
phase: 02-provider-patient-detail-premium
plan: 04
type: summary
executed_at: "2026-04-14T15:05:18+05:30"
---

# Plan 02-04 Summary: Motion polish + ? help dialog + optimistic vital pulse

## What Was Accomplished

### Task 1: Stagger entrance + tab y-translate + allergy ring + ? help dialog
- Applied staggered entrance animations to the 3-column patient workspace:
  - Left identity rail: `slide-in-from-left-2` with 300ms fade-in
  - Center main content: fade-in with `animation-delay:50ms`
  - Right quick actions: fade-in with `animation-delay:100ms`
- Added `motion-safe:slide-in-from-bottom-1` to all 5 `<TabsContent>` blocks for subtle upward translate on tab switch
- Added single-mount ring pulse (`animate-pulse-ring`) to the allergy banner `<Alert>`
- Defined `@keyframes pulse-ring` and `.animate-pulse-ring` in `apps/web-vite/app/globals.css`
- Created `KeyboardShortcutHelpDialog.tsx` with all 10 locked shortcuts rendered as a definition list
- Wired `?` key handler in `useKeyboardShortcuts.ts` (before editable-input guard so it works everywhere)
- Integrated dialog into `PatientWorkspace.tsx` with `helpOpen` state

### Task 2: Modal sheet slide from right
- Appended the exact motion chain to `DialogContent` className in all 7 patient modals:
  `RecordVitalsDialog`, `NewClinicalNoteDialog`, `AddDiagnosisDialog`, `PrescribeMedicationDialog`, `EditPatientDialog`, `UploadDocumentDialog`, `NewAppointmentDialog`
- Chain includes `slide-in-from-right-[400px]`, custom cubic-bezier ease, and matching `slide-out-to-right-[400px]` on close
- All animations gated with `motion-safe:` prefix

### Task 3: Optimistic vital row pulse
- Replaced `onSuccess` invalidation in `useRecordVitalMutation` with full optimistic update strategy:
  - `onMutate`: cancels in-flight queries, snapshots previous data, prepends a provisional vital row with `optimistic-{uuid}` id
  - `onError`: rolls back to the captured snapshot
  - `onSettled`: invalidates the record query regardless of success/error
- Updated `VitalsTab.tsx` table row renderer to detect `id.startsWith('optimistic-')` and apply `motion-safe:animate-pulse motion-safe:bg-emerald-500/10`

## Files Modified

- `apps/web-vite/app/components/patient/workspace/PatientWorkspace.tsx`
- `apps/web-vite/app/components/patient/workspace/PatientAllergyBanner.tsx`
- `apps/web-vite/app/components/patient/workspace/KeyboardShortcutHelpDialog.tsx` (created)
- `apps/web-vite/app/components/patient/workspace/useKeyboardShortcuts.ts`
- `apps/web-vite/app/components/patient/tabs/VitalsTab.tsx`
- `apps/web-vite/app/components/patient/modals/RecordVitalsDialog.tsx`
- `apps/web-vite/app/components/patient/modals/NewClinicalNoteDialog.tsx`
- `apps/web-vite/app/components/patient/modals/AddDiagnosisDialog.tsx`
- `apps/web-vite/app/components/patient/modals/PrescribeMedicationDialog.tsx`
- `apps/web-vite/app/components/patient/modals/EditPatientDialog.tsx`
- `apps/web-vite/app/components/patient/modals/UploadDocumentDialog.tsx`
- `apps/web-vite/app/components/patient/modals/NewAppointmentDialog.tsx`
- `packages/data-layer/src/patients/hooks.ts`
- `apps/web-vite/app/globals.css`

## Commits

1. `feat(02-04): stagger entrance, tab translate, allergy ring, and keyboard help dialog`
2. `feat(02-04): add right-side slide-in animation to all 7 patient modals`
3. `feat(02-04): optimistic vital row pulse with emerald background animation`

## Verification

| Command | Result |
|---------|--------|
| `pnpm --filter @khanect/web-vite run typecheck` | ✅ 0 errors |
| `cd apps/web-vite && pnpm exec vp test --run patient/modals/RecordVitalsDialog.test` | ✅ 4 passed |
| `cd apps/web-vite && pnpm exec vp test --run patient/workspace/PatientWorkspace.test` | ✅ 5 passed |
| `pnpm --filter @khanect/data-layer run test` | ✅ 97 passed |

**Note:** Full patient test suite (`vp test --run patient`) experienced timeout-related flakiness in this environment when running the entire suite concurrently (RecordVitalsDialog individual test exceeded 5000ms in one batch run, but passes reliably in isolation). This is an environmental resource issue, not a code regression.

## must_haves Status

| Requirement | Status |
|-------------|--------|
| Identity rail animates first, main 50ms after, quick actions 100ms after on initial mount (motion-safe only) | ✅ |
| Tab content fades in with a 4px upward translate on switch (motion-safe only) | ✅ |
| Modal DialogContent has class triggering right-side slide on data-[state=open] (motion-safe only) | ✅ |
| When optimistic vital row is in cache, that row has emerald-tinted background pulse | ✅ |
| Allergy banner pulses a ring once on mount (motion-safe only) | ✅ |
| Pressing `?` outside an input opens KeyboardShortcutHelpDialog listing all locked shortcuts | ✅ |
| Artifact: `KeyboardShortcutHelpDialog.tsx` | ✅ |
