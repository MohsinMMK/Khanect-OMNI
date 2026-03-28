# Phase 31: Forms + Valibot — Context

## Phase Goal
Deliver type-safe form validation in the migrated web-vite app using Valibot schemas, replacing the existing React Hook Form + Zod pattern from the Next.js app.

## Requirement
- FORM-01: Forms use type-safe Valibot validation in the migrated stack

## Current State

### Old App (`apps/web/`)
- Uses `react-hook-form` + `@hookform/resolvers` + `zod`
- Only 4 files use RHF: login, signup, CreateHospitalDialog, EditHospitalSheet
- Light usage — no migration gravity toward keeping RHF

### New App (`apps/web-vite/`)
- NO form library installed
- Login/signup use raw `FormData` + manual state with inline Valibot
- Patient creation (`patients.new.tsx`) is a placeholder stub
- Settings pages are demo-only with raw HTML inputs, no validation

### Data Layer (`packages/data-layer/`)
- Valibot READ contracts exist for all major domains: patients, staff, schedule, facilities, fulfillment, billing, compliance, documents, statistics, tenant, AI
- Input schemas exist for queries (PatientListInputSchema, PatientByIdInputSchema, etc.)
- NO write/mutation schemas yet — Phase 31 introduces them
- Server functions use `.inputValidator((input) => v.parse(...))` for server-side validation

### UI Primitives Available
- Rich shared form primitives: `field.tsx` (Field, FieldGroup, FieldLabel, FieldError, FieldSet, FieldDescription)
- Input components: `input.tsx`, `select.tsx`, `combobox.tsx`, `autocomplete.tsx`, `calendar.tsx`, `checkbox.tsx`, `textarea.tsx`
- Form utilities in old app: `form-utils.ts` (date helpers, option types, styling constants)

### Form Screens Identified (~12-14 total)
1. Login (2 fields, inline Valibot, raw HTML)
2. Signup (similar to login)
3. New Patient (placeholder stub)
4. Patient Detail / Edit
5. Provider Patient Detail
6. Admin Settings (placeholder stub)
7. Provider Settings (raw HTML, no validation)
8. Platform Settings (raw HTML, no validation)
9. Platform Hospital Create (button exists, no dialog)
10. Platform Hospital Edit (button exists, no dialog)
11. Platform User Create/Edit (buttons exist, no dialog)
12. Schedule appointment create/edit (complex — calendar + multi-entity selectors)
13. Fulfillment schedule forms
14. Facilities settings forms

## Decisions

### D-01: Form Library — TanStack Form
Use `@tanstack/react-form` v1.28.5 with `@tanstack/valibot-form-adapter` v0.42.1.

**Why:** Full TanStack ecosystem alignment (Router, Query, Start, Table already adopted). Framework-agnostic core (`@tanstack/form-core`) enables mobile reuse in Phase 32+. Valibot adapter is pre-1.0 but functional and actively maintained. Old app's RHF usage is light (4 files) so no migration gravity.

**Fallback:** If TanStack Form's field-level API proves too friction-heavy during initial forms, React Hook Form v7.72.0 + `@hookform/resolvers` v5.2.2 (has Valibot resolver) is the backup.

### D-02: Mutation Contracts — Hybrid (Shared Entity + Route-Local UI)
Entity mutation schemas (CreatePatientInputSchema, UpdatePatientInputSchema) live in `@khanect/data-layer/contracts/` alongside read contracts. Route-local schemas extend bases with `v.pipe()` for field-level error messages, conditional validation, and UI transforms.

**Why:** Business validation rules must be consistent across web, mobile, and server. UI presentation concerns (error message formatting, multi-step flow logic) are surface-specific. Matches existing read contract pattern. Convention boundary: if a rule would cause a server rejection, it belongs in data-layer; if it only affects how a form field renders feedback, it stays route-local.

### D-03: Validation Flow — Defense-in-Depth
Same Valibot schema imported by both client (TanStack Form `validators.onChange` with `v.safeParse`) and server function `.inputValidator()`. Single schema source, two validation points.

**Why:** DPDP Act compliance — server-side validation is non-negotiable for PHI/PII. Client-side gives instant UX feedback. Client-only validation disqualified for healthcare. Server-only acceptable for trivial single-field forms. SafeMessage error infrastructure already maps validation error codes (VAL_001-VAL_008) to user-friendly strings.

### D-04: Scope — Foundation + 2-3 Exemplar Forms
Build form infrastructure first (library setup, shared form components, mutation contract pattern), then prove with 2-3 representative forms spanning different complexity levels:
- Auth form refactor (simple: login or signup)
- Entity CRUD sheet (medium: patient or hospital create)
- Settings page section (medium: one settings area with persistence)

**Why:** 12-14 form surfaces range from simple (2 fields) to complex (schedule with calendar + multi-entity selectors). Foundation + exemplars establishes reusable patterns without rushing 14 forms in one phase. Remaining forms follow the proven pattern in subsequent work.

## Dependencies
- Phase 25 (complete): `@khanect/data-layer` with Valibot contracts
- Phase 26 (complete): File-based routing with server functions
- Phase 30 (in progress): Data Tables — some table screens may have inline editing forms; Phase 31 should not conflict

## Out of Scope
- Schedule appointment forms (complex, may depend on Phase 30 table infrastructure)
- All remaining form screens beyond the 2-3 exemplars
- Mobile form implementation (Phase 32+)
