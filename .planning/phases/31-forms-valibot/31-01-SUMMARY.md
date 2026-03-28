---
phase: 31-forms-valibot
plan: "01"
subsystem: forms
tags: [tanstack-form, valibot, web-vite, data-layer, tdd]
dependency_graph:
  requires: [25-data-layer, 26-file-based-routing]
  provides: [form-hook, field-primitives, mutation-contracts]
  affects: [apps/web-vite/app/components/forms, packages/data-layer/src/contracts]
tech_stack:
  added:
    - "@tanstack/react-form ^1.28.5"
    - "@tanstack/valibot-form-adapter ^0.42.1"
  patterns:
    - "createFormHook + createFormHookContexts for pre-bound field components"
    - "TanStack Form Standard Schema path (valibot passes directly to validators.onChange)"
    - "Field layout primitives without cva/Label/Separator dependencies"
    - "Mutation schemas in @khanect/data-layer/contracts alongside read contracts"
key_files:
  created:
    - apps/web-vite/app/components/forms/form-hook.ts
    - apps/web-vite/app/components/forms/field.tsx
    - apps/web-vite/app/components/forms/fields/TextField.tsx
    - apps/web-vite/app/components/forms/fields/SelectField.tsx
    - apps/web-vite/app/components/forms/fields/SubmitButton.tsx
    - apps/web-vite/app/components/forms/__tests__/form-hook.test.ts
    - packages/data-layer/src/contracts/__tests__/mutation-contracts.test.ts
  modified:
    - apps/web-vite/package.json
    - packages/data-layer/src/contracts/patients.ts
    - packages/data-layer/src/contracts/patients.js
    - packages/data-layer/src/contracts/tenant.ts
    - packages/data-layer/src/contracts/tenant.js
    - packages/data-layer/tsconfig.json
decisions:
  - "Form infrastructure uses createFormHook + createFormHookContexts (not bare useForm) for type-safe pre-bound field composition"
  - "Field primitives are standalone (no cva/Label/Separator) for web-vite isolation from old app's shadcn registry"
  - "Mutation schemas live in @khanect/data-layer/contracts per D-02 (business rules shared across web, mobile, server)"
  - "Compiled .js files in src/contracts/ must be kept in sync with .ts sources — these are checked-in per project convention"
  - "src/contracts/__tests__ excluded from tsc build to allow .js extension imports in test files under Vitest"
metrics:
  duration: "9 minutes"
  completed: "2026-03-28"
  tasks_completed: 2
  files_created: 7
  files_modified: 6
---

# Phase 31 Plan 01: TanStack Form Foundation + Mutation Schemas Summary

**One-liner:** TanStack Form v1.28.5 installed with useAppForm hook (createFormHook pattern), three pre-bound field components, standalone field layout primitives, and patient/profile mutation Valibot schemas in @khanect/data-layer.

## What Was Built

### Task 1: TanStack Form Infrastructure

Installed `@tanstack/react-form ^1.28.5` and `@tanstack/valibot-form-adapter ^0.42.1` into `apps/web-vite`.

Created `apps/web-vite/app/components/forms/` directory with:

- **`form-hook.ts`** — `createFormHookContexts()` + `createFormHook()` setup. Exports `useAppForm`, `fieldContext`, `formContext`, `useFieldContext`, `useFormContext`. Pre-binds `TextField` and `SelectField` as field components, `SubmitButton` as form component.

- **`field.tsx`** — Standalone field layout primitives ported from `apps/web/src/components/ui/field.tsx`. Removed `cva`, `Label`, `Separator`, and `cn` dependencies. Exports: `Field`, `FieldLabel`, `FieldDescription`, `FieldError`, `FieldGroup`, `FieldSet`. `FieldError` accepts `errors?: Array<{ message?: string } | undefined>` with useMemo dedup logic, renders nothing when no errors.

- **`fields/TextField.tsx`** — Pre-bound text input using `useFieldContext<string>()`. Shows label, input, and conditional `FieldError` when touched with invalid value. Supports type, placeholder, autoComplete props.

- **`fields/SelectField.tsx`** — Pre-bound select using `useFieldContext<string>()`. Renders options from `{ value, label }` array with optional placeholder option.

- **`fields/SubmitButton.tsx`** — Uses `useFormContext()` + `form.Subscribe` to access `isSubmitting` and `canSubmit`. Shows `CircleNotch` spinner with loading label during submission.

### Task 2: Mutation Valibot Schemas in @khanect/data-layer

Extended `packages/data-layer/src/contracts/patients.ts` with:

- **`CreatePatientInputSchema`** — Validates `first_name` (required, max 100), `last_name` (required, max 100), optional `date_of_birth` (ISO date), `gender` (picklist), `phone` (10-15 chars), `email` (valid email), `abha_id`, `address`, `emergency_contact`. Exports `CreatePatientInput` type.

- **`UpdatePatientInputSchema`** — Adds required `id` (UUID) field; all other fields optional mirrors of create schema. Exports `UpdatePatientInput` type.

Extended `packages/data-layer/src/contracts/tenant.ts` with:

- **`UpdateProfileInputSchema`** — Validates `fullName` (required, 1-200 chars) with "Name is required" error message. Exports `UpdateProfileInput` type.

Also updated the compiled `.js` files in `src/contracts/` (checked-in project convention) to sync with the new TypeScript schemas.

## Test Results

| Suite | Tests | Status |
|-------|-------|--------|
| `apps/web-vite` form-hook tests | 9 | PASS |
| `apps/web-vite` full suite | 52 (11 files) | PASS |
| `@khanect/data-layer` mutation-contracts tests | 10 | PASS |
| `@khanect/data-layer` full suite | 29 (3 files) | PASS |

Regression check: no existing tests broken. Web-vite gained 9 tests (10 → 11 files, 43 → 52 tests). Data-layer gained 10 tests (19 → 29 tests).

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Stale compiled .js files in src/contracts/ blocked test resolution**

- **Found during:** Task 2 GREEN phase
- **Issue:** `src/contracts/patients.js` and `src/contracts/tenant.js` are checked-in compiled files that Vitest resolves when tests import `../patients.js`. These stale files didn't include the new mutation schemas, causing all tests to fail with `TypeError: Cannot read properties of undefined (reading '~run')`.
- **Fix:** Synced compiled `.js` files in `src/contracts/` with the new TypeScript schemas (matching the existing project convention for checked-in compiled outputs). Also excluded `src/contracts/__tests__` from the build tsconfig to prevent TypeScript errors about `.js` extension imports in test files.
- **Files modified:** `packages/data-layer/src/contracts/patients.js`, `packages/data-layer/src/contracts/tenant.js`, `packages/data-layer/tsconfig.json`
- **Commit:** `856da1418`

## Known Stubs

None — all exported schemas and components are fully wired with real logic. No placeholder values, hardcoded empty arrays, or TODO stubs were introduced.

## Self-Check: PASSED

All created files exist on disk. Task commits verified in git history:
- `de963b32e` — feat(31-01): install TanStack Form and create useAppForm hook
- `856da1418` — feat(31-01): add mutation Valibot schemas to @khanect/data-layer
