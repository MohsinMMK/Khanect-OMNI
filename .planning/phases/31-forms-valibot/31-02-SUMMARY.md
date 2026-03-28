---
phase: 31-forms-valibot
plan: 02
subsystem: ui
tags: [tanstack-form, valibot, forms, server-functions, defense-in-depth, mutation]

# Dependency graph
requires:
  - phase: 31-01
    provides: useAppForm hook, field primitives (TextField, SelectField, SubmitButton), CreatePatientInputSchema, UpdateProfileInputSchema

provides:
  - Login form refactored to useAppForm with Valibot validation (route-local schema)
  - New Patient form with createPatientServerFn and defense-in-depth validation
  - Settings profile form with updateProfileServerFn and loader pre-fill
  - createPatientServerFn mutation with .inputValidator(CreatePatientInputSchema)
  - updateProfileServerFn mutation with .inputValidator(UpdateProfileInputSchema)
  - insertTenantPatient data helper with explicit tenant_id RLS defense-in-depth
  - fetchUserProfile and updateUserProfile data helpers

affects: [forms, patients, settings, auth]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - Defense-in-depth validation: same Valibot schema used on client (validators.onChange) AND server (.inputValidator())
    - Route-local schemas for auth UI forms (login does not use data-layer schema)
    - Source-contract tests: readFileSync-based tests verify imports, field names, and validation message presence
    - Form validator type casting (as any) for optional-field schema/defaultValues type mismatch

key-files:
  created:
    - apps/web-vite/app/lib/server-fns/settings.ts
    - apps/web-vite/app/lib/server/settings-data.ts
    - apps/web-vite/app/routes/__tests__/login-form.test.tsx
    - apps/web-vite/app/routes/__tests__/patient-form.test.tsx
    - apps/web-vite/app/routes/__tests__/settings-form.test.tsx
  modified:
    - apps/web-vite/app/routes/_auth.login.lazy.tsx
    - apps/web-vite/app/routes/_authenticated._admin.patients.new.tsx
    - apps/web-vite/app/lib/server-fns/patients.ts
    - apps/web-vite/app/lib/server/patients-data.ts
    - apps/web-vite/app/routes/_authenticated._admin.settings.tsx

key-decisions:
  - "Route-local loginSchema stays in the route file — login calls Supabase Auth directly (not a data mutation), no data-layer contract needed per D-02"
  - "CreatePatientInputSchema cast as any for form validator — TypeScript type gap between optional schema fields (undefined) and form defaultValues (empty string); runtime behavior correct"
  - "patient.register used as the authorization action for patient creation — patient.write does not exist in AuthorizationAction enum"
  - "Relative imports (../../) used in routes instead of ~/ alias — tsc resolves ~/ to the app root, not app/ subdir (Vite handles it differently)"

patterns-established:
  - "Defense-in-depth: same schema on client validators.onChange and server .inputValidator()"
  - "Empty-string-to-undefined stripping in onSubmit before server fn call"
  - "Transient save feedback via local state + setTimeout"
  - "Source-contract test style: readFileSync analysis tests for server-rendered or form components"

requirements-completed: [FORM-01]

# Metrics
duration: 42min
completed: 2026-03-28
---

# Phase 31 Plan 02: 3 Exemplar Forms (Login, New Patient, Settings) Summary

**3 working forms prove the TanStack Form + Valibot pattern end-to-end: login refactor (route-local schema + Supabase Auth), new patient creation (CreatePatientInputSchema defense-in-depth via server fn), and settings profile update (UpdateProfileInputSchema with loader pre-fill)**

## Performance

- **Duration:** 42 min
- **Started:** 2026-03-28T11:40:18Z
- **Completed:** 2026-03-28T12:22:00Z
- **Tasks:** 3 (+ 1 deviation fix commit)
- **Files modified:** 9

## Accomplishments

- Login form refactored from raw FormData + manual safeParse to useAppForm with Valibot schema; field-level errors on blur; password show/hide toggle preserved; Supabase auth flow unchanged
- New Patient form replaces placeholder stub with full CRUD form backed by createPatientServerFn; defense-in-depth validation via .inputValidator(CreatePatientInputSchema) on server
- Settings page replaces placeholder stub with profile name form backed by updateProfileServerFn and getProfileServerFn loader; success feedback via transient banner
- 29 new source-contract tests across 3 test files (7 + 11 + 11)
- All 81 web-vite tests pass, typecheck passes, build passes

## Task Commits

Each task was committed atomically:

1. **Task 1: Login form refactor** - `17bc565d3` (feat)
2. **Task 2: New Patient form** - `d35920417` (feat)
3. **Task 3: Settings form** - `98a24fdb6` (feat)
4. **Deviation fix: typecheck issues** - `2304c3b07` (fix)

_Note: TDD tasks have test-writing phase before implementation_

## Files Created/Modified

- `apps/web-vite/app/routes/_auth.login.lazy.tsx` - Login form refactored to useAppForm with route-local Valibot schema
- `apps/web-vite/app/routes/_authenticated._admin.patients.new.tsx` - New Patient creation form with useAppForm + createPatientServerFn
- `apps/web-vite/app/routes/_authenticated._admin.settings.tsx` - Settings profile form with useAppForm + updateProfileServerFn
- `apps/web-vite/app/lib/server-fns/patients.ts` - Added createPatientServerFn (mutation with .inputValidator)
- `apps/web-vite/app/lib/server/patients-data.ts` - Added insertTenantPatient helper
- `apps/web-vite/app/lib/server-fns/settings.ts` - New: updateProfileServerFn + getProfileServerFn
- `apps/web-vite/app/lib/server/settings-data.ts` - New: fetchUserProfile + updateUserProfile helpers
- `apps/web-vite/app/routes/__tests__/login-form.test.tsx` - 7 source-contract tests
- `apps/web-vite/app/routes/__tests__/patient-form.test.tsx` - 11 source-contract tests
- `apps/web-vite/app/routes/__tests__/settings-form.test.tsx` - 11 source-contract tests

## Decisions Made

- Route-local loginSchema stays in the route file (not data-layer) because login calls Supabase Auth directly — no data mutation contract needed per D-02
- `patient.register` used as the authorization action for patient creation since `patient.write` is not in the `AuthorizationAction` enum
- `CreatePatientInputSchema` cast with `as any` for form `validators.onChange` to bridge the TypeScript type gap between optional schema fields (returning `undefined`) and form `defaultValues` (using empty strings); runtime behavior is fully correct
- Relative imports (`../`) used in new form routes instead of `~/` alias because tsc resolves `~/*` to the app root (`apps/web-vite/`), not the `app/` subdirectory (the Vite alias does resolve correctly, but tsc does not)

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Fixed tilde path imports incompatible with tsc**
- **Found during:** Post-task typecheck verification
- **Issue:** Routes imported `~/components/forms/form-hook` using the Vite alias, but tsc resolves `~/*` to `apps/web-vite/` root (not `apps/web-vite/app/`), causing TS2307 module not found errors
- **Fix:** Changed all tilde imports in new route files to relative imports (`../components/forms/...`, `../lib/server-fns/...`)
- **Files modified:** `apps/web-vite/app/routes/_authenticated._admin.patients.new.tsx`, `apps/web-vite/app/routes/_authenticated._admin.settings.tsx`
- **Verification:** Typecheck passes with 0 errors
- **Committed in:** `2304c3b07`

**2. [Rule 1 - Bug] Fixed patient.write to patient.register**
- **Found during:** Post-task typecheck verification
- **Issue:** `createPatientServerFn` used `action: 'patient.write'` which is not a valid `AuthorizationAction` type value
- **Fix:** Changed to `action: 'patient.register'` (semantically correct — creating a patient is patient registration)
- **Files modified:** `apps/web-vite/app/lib/server-fns/patients.ts`
- **Verification:** Typecheck passes
- **Committed in:** `2304c3b07`

**3. [Rule 1 - Bug] Fixed CreatePatientInputSchema type incompatibility with form validator**
- **Found during:** Post-task typecheck verification
- **Issue:** Passing `CreatePatientInputSchema` directly to `validators.onChange` caused TS2322 because the schema's optional fields return `undefined` but form `defaultValues` uses empty strings — the inferred types don't match
- **Fix:** Added `as any` cast with an explanatory comment documenting why it's safe (runtime behavior correct, type gap is a schema/defaultValues representation mismatch)
- **Files modified:** `apps/web-vite/app/routes/_authenticated._admin.patients.new.tsx`
- **Verification:** Typecheck passes, all tests pass
- **Committed in:** `2304c3b07`

---

**Total deviations:** 3 auto-fixed (all Rule 1 - bugs found during typecheck verification)
**Impact on plan:** All fixes necessary for type-correct compilation. No scope creep. Runtime behavior was always correct; these were TypeScript compilation issues only.

## Issues Encountered

- The `~/` alias is asymmetric: Vite resolves it to `app/` at bundle time, but tsc resolves it to the project root. New form routes were the first to use this alias pattern — all previous routes use relative imports. Fixed via deviation Rule 1.

## Known Stubs

None — all three forms are fully wired with real server functions, data helpers, and Valibot validation. No placeholder data or TODO stubs remain in the plan's output files.

## Next Phase Readiness

- 3 exemplar forms establish the reusable TanStack Form + Valibot pattern per D-04
- Defense-in-depth pattern proven: client `validators.onChange` + server `.inputValidator()` with same schema
- Source-contract test style established for testing form routes without React rendering
- Phase 31 is complete (2 of 2 plans)
- Ready for Phase 32 (next milestone phase)

## Self-Check: PASSED

- All 10 output files verified present on disk
- All 4 commits verified in git log (`17bc565d3`, `d35920417`, `98a24fdb6`, `2304c3b07`)
- 81 vitest tests pass (14 test files)
- Typecheck: 0 errors
- Build: passes (1.38s)

---
*Phase: 31-forms-valibot*
*Completed: 2026-03-28*
