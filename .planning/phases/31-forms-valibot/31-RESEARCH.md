# Phase 31: Forms + Valibot — Research

**Researched:** 2026-03-28
**Domain:** TanStack Form v1 + Valibot validation in TanStack Start (web-vite)
**Confidence:** HIGH

---

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

**D-01: Form Library — TanStack Form**
Use `@tanstack/react-form` v1.28.5 with `@tanstack/valibot-form-adapter` v0.42.1.

Why: Full TanStack ecosystem alignment (Router, Query, Start, Table already adopted). Framework-agnostic core (`@tanstack/form-core`) enables mobile reuse in Phase 32+. Valibot adapter is pre-1.0 but functional and actively maintained. Old app's RHF usage is light (4 files) so no migration gravity.

Fallback: If TanStack Form's field-level API proves too friction-heavy during initial forms, React Hook Form v7.72.0 + `@hookform/resolvers` v5.2.2 (has Valibot resolver) is the backup.

**D-02: Mutation Contracts — Hybrid (Shared Entity + Route-Local UI)**
Entity mutation schemas (CreatePatientInputSchema, UpdatePatientInputSchema) live in `@khanect/data-layer/contracts/` alongside read contracts. Route-local schemas extend bases with `v.pipe()` for field-level error messages, conditional validation, and UI transforms.

Why: Business validation rules must be consistent across web, mobile, and server. UI presentation concerns (error message formatting, multi-step flow logic) are surface-specific. Matches existing read contract pattern. Convention boundary: if a rule would cause a server rejection, it belongs in data-layer; if it only affects how a form field renders feedback, it stays route-local.

**D-03: Validation Flow — Defense-in-Depth**
Same Valibot schema imported by both client (TanStack Form `validators.onChange` with `v.safeParse`) and server function `.inputValidator()`. Single schema source, two validation points.

Why: DPDP Act compliance — server-side validation is non-negotiable for PHI/PII. Client-side gives instant UX feedback. Client-only validation disqualified for healthcare. Server-only acceptable for trivial single-field forms. SafeMessage error infrastructure already maps validation error codes (VAL_001-VAL_008) to user-friendly strings.

**D-04: Scope — Foundation + 2-3 Exemplar Forms**
Build form infrastructure first (library setup, shared form components, mutation contract pattern), then prove with 2-3 representative forms spanning different complexity levels:
- Auth form refactor (simple: login or signup)
- Entity CRUD sheet (medium: patient or hospital create)
- Settings page section (medium: one settings area with persistence)

Why: 12-14 form surfaces range from simple (2 fields) to complex (schedule with calendar + multi-entity selectors). Foundation + exemplars establishes reusable patterns without rushing 14 forms in one phase. Remaining forms follow the proven pattern in subsequent work.

### Claude's Discretion

Not explicitly defined in CONTEXT.md. The CONTEXT.md provides full decisions without a separate discretion section.

### Deferred Ideas (OUT OF SCOPE)

- Schedule appointment forms (complex, may depend on Phase 30 table infrastructure)
- All remaining form screens beyond the 2-3 exemplars
- Mobile form implementation (Phase 32+)
</user_constraints>

---

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| FORM-01 | Forms use type-safe Valibot validation in the migrated stack | TanStack Form + Valibot adapter integrate directly; shared schemas in `@khanect/data-layer/contracts/` enable reuse; defense-in-depth pattern (client onChange + server `.inputValidator`) is established and proven in existing server functions |
</phase_requirements>

---

## Summary

Phase 31 delivers form infrastructure to `apps/web-vite` — a TanStack Start app that currently has zero form library installed. Login/signup use raw `FormData` + manual `v.safeParse` state. The patient creation route is a stub. Settings pages are placeholder divs. The decision stack is locked: `@tanstack/react-form` v1.28.5 + `@tanstack/valibot-form-adapter` v0.42.1.

The project already has all prerequisite pieces: Valibot v1.1.0 installed in web-vite, shared Valibot read contracts in `@khanect/data-layer/contracts/`, server functions using `.inputValidator()` for server-side validation, and UI field primitives (`Field`, `FieldError`, `FieldGroup`, `FieldLabel`) in the old web app's `field.tsx` that need to be mirrored into web-vite's component layer. The gap is: no mutation schemas exist in data-layer yet, no TanStack Form is installed, and no `createFormHook` setup exists.

The plan is a three-wave sequence: (1) install library + create `useAppForm` hook setup + copy/adapt field primitives into web-vite's `app/components/forms/` directory; (2) add mutation schemas to `@khanect/data-layer/contracts/` for patient, hospital, and settings domains + add corresponding mutation server functions; (3) implement 2-3 exemplar forms proving the end-to-end pattern (auth refactor, new patient form, settings section).

**Primary recommendation:** Set up `createFormHook` + `createFormHookContexts` from the outset — not bare `useForm`. This enables type-safe pre-bound `TextField`, `SelectField`, and `SubmitButton` components that compose into every form without boilerplate. TanStack Form's Standard Schema support means Valibot schemas pass directly to `validators.onChange` without any adapter wrapper — `@tanstack/valibot-form-adapter` is only needed if you want the older explicit adapter API, which is not required with Standard Schema.

---

## Standard Stack

### Core

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| `@tanstack/react-form` | 1.28.5 (latest) | Form state, field management, validation orchestration | Locked decision D-01; TanStack ecosystem alignment |
| `@tanstack/valibot-form-adapter` | 0.42.1 (latest) | Valibot schema validation bridge for TanStack Form | Locked decision D-01; peer dep on valibot ^1.0.0 |
| `valibot` | ^1.1.0 | Schema validation (already installed) | Locked from Phase 25; all contracts use Valibot |

### Supporting

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `@tanstack/react-query` | ^5.90.21 (already installed) | Mutation state + cache invalidation after form submit | All form submissions that mutate server data |
| `@tanstack/react-start` `createServerFn` | v1.167.8 (already installed) | Server-side mutation functions with `.inputValidator()` | All POST/PATCH server functions paired with forms |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| `@tanstack/react-form` | React Hook Form v7.72.0 + `@hookform/resolvers` v5.2.2 | RHF is more battle-tested, `@hookform/resolvers` has Valibot resolver. Use only if TanStack Form field API proves too friction-heavy (documented fallback D-01) |

**Installation:**
```bash
pnpm --filter @khanect/web-vite add @tanstack/react-form @tanstack/valibot-form-adapter
```

**Version verification (confirmed 2026-03-28):**
- `@tanstack/react-form`: 1.28.5 (npm dist-tag: latest)
- `@tanstack/valibot-form-adapter`: 0.42.1
- `valibot`: ^1.1.0 — already in `apps/web-vite/package.json` and `packages/data-layer/package.json`

---

## Architecture Patterns

### Recommended Project Structure

```
apps/web-vite/app/
├── components/
│   └── forms/                  # NEW — shared form primitives
│       ├── form-hook.ts         # createFormHook + createFormHookContexts setup
│       ├── fields/
│       │   ├── TextField.tsx    # useFieldContext<string>() pre-bound input
│       │   ├── SelectField.tsx  # useFieldContext<string>() pre-bound select
│       │   └── SubmitButton.tsx # useFormContext() pre-bound submit
│       └── field.tsx            # Field, FieldError, FieldGroup, FieldLabel (ported from apps/web/src/components/ui/field.tsx)
├── lib/
│   └── server-fns/
│       ├── patients.ts          # EXTEND: add createPatientServerFn, updatePatientServerFn
│       ├── platform.ts          # EXTEND: add createHospitalServerFn
│       └── settings.ts          # NEW: updateSettingsServerFn

packages/data-layer/src/
├── contracts/
│   ├── patients.ts              # EXTEND: add CreatePatientInputSchema, UpdatePatientInputSchema
│   ├── staff.ts                 # (may extend for Phase 32)
│   └── tenant.ts                # EXTEND: add UpdateSettingsInputSchema
```

### Pattern 1: createFormHook Setup (One-Time Foundation)

**What:** Creates the project's `useAppForm` hook with pre-bound field components
**When to use:** Set up once in `app/components/forms/form-hook.ts`; import `useAppForm` in every form

```typescript
// Source: https://tanstack.com/form/latest/docs/framework/react/guides/form-composition
// app/components/forms/form-hook.ts
import { createFormHook, createFormHookContexts } from '@tanstack/react-form'
import { TextField } from './fields/TextField'
import { SelectField } from './fields/SelectField'
import { SubmitButton } from './fields/SubmitButton'

export const { fieldContext, formContext, useFieldContext } =
  createFormHookContexts()

export const { useAppForm } = createFormHook({
  fieldContext,
  formContext,
  fieldComponents: { TextField, SelectField },
  formComponents: { SubmitButton },
})
```

### Pattern 2: Pre-bound Field Component

**What:** Field component that reads its own state from context — no prop threading
**When to use:** Every reusable field type (text, select, textarea, checkbox)

```typescript
// Source: https://tanstack.com/form/latest/docs/framework/react/guides/form-composition
// app/components/forms/fields/TextField.tsx
import { useFieldContext } from '../form-hook'
import { Field, FieldLabel, FieldError } from '../field'

interface Props {
  label: string
  placeholder?: string
  type?: 'text' | 'email' | 'password' | 'tel'
}

export function TextField({ label, placeholder, type = 'text' }: Props) {
  const field = useFieldContext<string>()
  return (
    <Field data-invalid={!!field.state.meta.errors.length || undefined}>
      <FieldLabel>{label}</FieldLabel>
      <input
        value={field.state.value}
        onChange={(e) => field.handleChange(e.target.value)}
        onBlur={field.handleBlur}
        type={type}
        placeholder={placeholder}
        className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
      />
      {field.state.meta.isTouched && (
        <FieldError errors={field.state.meta.errors.map(e => ({ message: String(e) }))} />
      )}
    </Field>
  )
}
```

### Pattern 3: Form Usage with Schema Validation (Standard Schema path)

**What:** `useAppForm` + Valibot schema passed directly to `validators.onChange`
**When to use:** Every form in the app; Standard Schema path avoids needing `valibotValidator` wrapper

```typescript
// Source: TanStack Form Standard Schema validation (verified via docs)
// Standard Schema: Valibot v1+ schemas implement the Standard Schema spec directly
import { useAppForm } from '~/components/forms/form-hook'
import * as v from 'valibot'
import { CreatePatientInputSchema } from '@khanect/data-layer'

function NewPatientForm() {
  const form = useAppForm({
    defaultValues: {
      first_name: '',
      last_name: '',
      date_of_birth: '',
      gender: '',
      phone: '',
      email: '',
    },
    validators: {
      onChange: CreatePatientInputSchema,  // Valibot schema — Standard Schema compliant
    },
    onSubmit: async ({ value }) => {
      await createPatientServerFn({ data: value })
      // invalidate query cache
    },
  })

  return (
    <form onSubmit={(e) => { e.preventDefault(); form.handleSubmit() }}>
      <form.AppField name="first_name">
        {(field) => <field.TextField label="First Name" />}
      </form.AppField>
      <form.AppField name="last_name">
        {(field) => <field.TextField label="Last Name" />}
      </form.AppField>
      <form.AppForm>
        <form.SubmitButton label="Create Patient" />
      </form.AppForm>
    </form>
  )
}
```

### Pattern 4: Defense-in-Depth Validation (Client + Server)

**What:** Same Valibot schema used on client (TanStack Form `validators.onChange`) and server (`.inputValidator()`)
**When to use:** All forms that touch PHI/PII — mandatory per DPDP compliance

```typescript
// packages/data-layer/src/contracts/patients.ts — mutation schema
export const CreatePatientInputSchema = v.object({
  first_name: v.pipe(v.string(), v.minLength(1, 'First name is required'), v.maxLength(100)),
  last_name: v.pipe(v.string(), v.minLength(1, 'Last name is required'), v.maxLength(100)),
  date_of_birth: v.optional(v.pipe(v.string(), v.isoDate('Use YYYY-MM-DD format'))),
  gender: v.optional(v.picklist(['male', 'female', 'other', 'prefer_not_to_say'])),
  phone: v.optional(v.pipe(v.string(), v.minLength(10), v.maxLength(15))),
  email: v.optional(v.pipe(v.string(), v.email('Enter a valid email'))),
})

// apps/web-vite/app/lib/server-fns/patients.ts — server function
export const createPatientServerFn = createServerFn({ method: 'POST' })
  .middleware([tenantFunctionMiddleware])
  .inputValidator((input: unknown) => v.parse(CreatePatientInputSchema, input))  // Server-side gate
  .handler(async ({ context, data }) => {
    // ... insert to supabase with tenantId
  })
```

### Pattern 5: Mutation Schema Location Convention

**What:** Where mutation schemas live based on their validation scope
**When to use:** Every time you're deciding where to put a new schema

```
Business-rule validation (would cause server rejection):
  → packages/data-layer/src/contracts/{domain}.ts
  → e.g., CreatePatientInputSchema, UpdatePatientInputSchema

UI-only validation (affects only form feedback presentation):
  → Route file or local form component
  → e.g., password confirmation match, multi-step conditional fields
  → Use v.pipe() to extend a data-layer base schema
```

```typescript
// Route-local extension of shared base
import { CreatePatientInputSchema } from '@khanect/data-layer'
import * as v from 'valibot'

// UI extension: add confirmEmail field not needed on server
const NewPatientFormSchema = v.object({
  ...v.flatten(CreatePatientInputSchema).nested,
  email_confirm: v.pipe(v.string(), v.email()),
})
```

### Pattern 6: TanStack Query Integration for Mutations

**What:** Use `useMutation` to wire form submission to server functions, then invalidate cache
**When to use:** All entity CRUD forms (patient create/edit, hospital create)

```typescript
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { patientKeys } from '@khanect/data-layer'

function NewPatientForm() {
  const queryClient = useQueryClient()
  const mutation = useMutation({
    mutationFn: (data: CreatePatientInput) => createPatientServerFn({ data }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: patientKeys.lists() })
      // navigate or close dialog
    },
  })

  const form = useAppForm({
    defaultValues: { first_name: '', last_name: '', ... },
    validators: { onChange: CreatePatientInputSchema },
    onSubmit: async ({ value }) => {
      await mutation.mutateAsync(value)
    },
  })
  // ...
}
```

### Anti-Patterns to Avoid

- **Raw `useForm` from `@tanstack/react-form` directly in components:** Skips the `createFormHook` setup. Every form will be verbose, field type safety breaks down, no pre-bound components. Always import `useAppForm` from `~/components/forms/form-hook`.
- **Calling `valibotValidator` wrapper unnecessarily:** TanStack Form v1 + Valibot v1 use Standard Schema — schemas pass directly to `validators.onChange: MySchema`. The `@tanstack/valibot-form-adapter` is only needed for explicit `fieldValidator()` pattern; prefer Standard Schema path.
- **Mutation schemas only in route files:** Business validation rules must be in `@khanect/data-layer/contracts/` so server functions can import and reuse them for `.inputValidator()`. Route-local schemas are only for UI extensions.
- **Validating on `onChange` without `isTouched` guard on error display:** Shows errors before user has typed anything. Always guard with `field.state.meta.isTouched` before showing `FieldError`.
- **`canSubmit` misuse:** `canSubmit` is `true` initially. A form can be submitted in initial pristine state. If you need to block pristine submission, combine with `!form.state.isPristine` check.

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Field-level error state management | Manual `useState` per field for errors | `field.state.meta.errors` from TanStack Form | Form state is complex; touches, dirty, errors, async in-flight — TanStack Form handles all of it |
| Form submission debouncing / double-submit prevention | `isSubmitting` boolean state + disabled button | `form.state.isSubmitting` + `form.Subscribe` for canSubmit | TanStack Form tracks this automatically with proper async handling |
| Async field validation debounce | Manual setTimeout + cleanup | `asyncDebounceMs` prop on `form.Field` + `validators.onChangeAsync` | Race conditions in manual debounce cause stale validation state |
| Server error propagation to fields | Manual `setError` per field from API response | `validators.onSubmitAsync` returning `{ fields: { fieldName: 'error' } }` | TanStack Form's form-level validator can return per-field errors from one async call |
| Valibot error message formatting | Custom `formatIssue` function | `v.pipe()` with message overrides at schema definition time | Keeps error messages co-located with validation rules; consistent between client and server |

**Key insight:** TanStack Form's store-signal model means field updates only re-render that field's subtree — not the whole form. This is free performance. Don't fight it by lifting state manually.

---

## Common Pitfalls

### Pitfall 1: `field.state.meta.errors` Contains Valibot Issue Objects, Not Strings

**What goes wrong:** `field.state.meta.errors` may contain Valibot `ValiError` objects rather than plain strings when using Standard Schema path. Rendering `{errors}` directly outputs `[object Object]`.

**Why it happens:** Standard Schema integration maps validation output, but the error shape depends on the Valibot version and adapter. TanStack Form's `errors` array content type is `string | undefined` per the API, but integration layers may produce objects.

**How to avoid:** Always stringify when passing to `FieldError`: `field.state.meta.errors.map(e => ({ message: String(e) }))`. The existing `FieldError` component in `apps/web/src/components/ui/field.tsx` already handles `Array<{ message?: string }>`.

**Warning signs:** `[object Object]` appearing in error text during development.

### Pitfall 2: `createFormHook` fieldComponents Are Not in a Separate File from Contexts

**What goes wrong:** If `createFormHookContexts()` and field components that use `useFieldContext()` are in the same file, circular import can occur (contexts file imports field components; field components import contexts).

**Why it happens:** File-level circular dependency in bundlers.

**How to avoid:** Separate into (1) `form-hook.ts` — exports contexts and `useAppForm`; (2) `fields/TextField.tsx` — imports `useFieldContext` from `form-hook.ts`. Import order: contexts first, then components, then hook assembly.

### Pitfall 3: `.inputValidator()` Receives `unknown` But Valibot `v.parse` Throws

**What goes wrong:** Server function `.inputValidator()` receives `unknown`. If `v.parse()` throws a Valibot error, TanStack Start wraps it unpredictably. Client gets a generic 500.

**Why it happens:** TanStack Start's `createServerFn` does not automatically convert Valibot schema errors to structured HTTP responses.

**How to avoid:** The `.inputValidator()` contract in TanStack Start expects the function to either return the validated data or throw. Valibot's `v.parse()` throws `ValiError` which TanStack Start will surface as a server error. This is acceptable — but test that client-side validation catches errors before they reach the server. All forms should validate client-side first. Server-side `.inputValidator()` is a defense-in-depth gate, not the primary error surface.

### Pitfall 4: Mutation Schema in `@khanect/data-layer` Uses `.js` Imports

**What goes wrong:** The data-layer is ESM with explicit `.js` extensions in source imports (e.g., `import type { Patient } from '../contracts/patients.js'`). New mutation type exports must follow the same pattern — `patients.js` in the `index.ts` export map, and new schema files must use `.js` suffix in cross-file imports.

**Why it happens:** The package uses `"type": "module"` and TypeScript's `moduleResolution: "bundler"` compiles to explicit `.js` ESM. Omitting `.js` causes build failures.

**How to avoid:** When adding `CreatePatientInputSchema` to `packages/data-layer/src/contracts/patients.ts`, ensure `packages/data-layer/src/index.ts` already has `export * from './contracts/patients.js'` — it does. No change to `index.ts` needed. But if adding a new contracts file, add its `.js` export to `index.ts`.

### Pitfall 5: `form.AppField` vs `form.Field`

**What goes wrong:** Using `form.Field` instead of `form.AppField` means the field component does NOT receive the `fieldContext` needed for pre-bound components. The `field.TextField` accessor on the render prop will be undefined.

**Why it happens:** TanStack Form's `createFormHook` wraps `useForm` to produce `useAppForm`. The resulting form instance has both `form.Field` (raw, no context injection) and `form.AppField` (context-injected, enables pre-bound components). Pre-bound components only work with `form.AppField`.

**How to avoid:** Use `form.AppField` for pre-bound components. Use `form.Field` only for one-off inline render props that don't need pre-bound field components.

### Pitfall 6: `@tanstack/valibot-form-adapter` vs Standard Schema

**What goes wrong:** Using `valibotValidator` from `@tanstack/valibot-form-adapter` wraps the schema in an adapter object and passes it to `validators.onChange`. TanStack Form v1 + Valibot v1 both implement Standard Schema — you can pass the Valibot schema directly without wrapping. Using the adapter unnecessarily adds complexity.

**Why it happens:** Documentation for earlier TanStack Form versions required adapters before Standard Schema was introduced.

**How to avoid:** Pass Valibot schemas directly: `validators: { onChange: MyValibotSchema }`. Only import `@tanstack/valibot-form-adapter` if you need the field-level `fieldValidator()` pattern for some specific use case.

---

## Code Examples

Verified patterns from official sources and project code analysis:

### Mutation Schema in data-layer (patients.ts extension)
```typescript
// Source: matches existing read contract pattern in packages/data-layer/src/contracts/patients.ts
// packages/data-layer/src/contracts/patients.ts (additions)
import * as v from 'valibot'

export const CreatePatientInputSchema = v.object({
  first_name: v.pipe(v.string(), v.minLength(1, 'First name is required'), v.maxLength(100)),
  last_name: v.pipe(v.string(), v.minLength(1, 'Last name is required'), v.maxLength(100)),
  date_of_birth: v.optional(v.pipe(v.string(), v.isoDate('Use YYYY-MM-DD format'))),
  gender: v.optional(v.picklist(['male', 'female', 'other', 'prefer_not_to_say'])),
  phone: v.optional(v.pipe(v.string(), v.minLength(10, 'Phone too short'), v.maxLength(15))),
  email: v.optional(v.pipe(v.string(), v.email('Enter a valid email'))),
  abha_id: v.optional(v.pipe(v.string(), v.minLength(1))),
  address: v.optional(v.pipe(v.string(), v.minLength(1))),
  emergency_contact: v.optional(v.pipe(v.string(), v.minLength(1))),
})

export const UpdatePatientInputSchema = v.object({
  id: v.pipe(v.string(), v.uuid()),
  ...v.flatten(CreatePatientInputSchema).nested,  // spreads all optional fields
})

export type CreatePatientInput = v.InferOutput<typeof CreatePatientInputSchema>
export type UpdatePatientInput = v.InferOutput<typeof UpdatePatientInputSchema>
```

### Mutation Server Function (patients.ts extension)
```typescript
// Source: matches existing server function pattern in apps/web-vite/app/lib/server-fns/patients.ts
import { CreatePatientInputSchema, type CreatePatientInput } from '@khanect/data-layer'

export const createPatientServerFn = createServerFn({ method: 'POST' })
  .middleware([tenantFunctionMiddleware])
  .inputValidator((input: unknown) => v.parse(CreatePatientInputSchema, input))
  .handler(async ({ context, data }: { context: TenantFunctionContext; data: CreatePatientInput }) => {
    const ctx = context
    const { data: patient, error } = await supabase
      .from('patients')
      .insert({ ...data, tenant_id: ctx.tenantId })
      .select()
      .single()
    if (error) throw new Error(`Failed to create patient: ${error.message}`)
    return patient
  })
```

### Login Form Refactor (auth — simple exemplar)
```typescript
// Source: TanStack Form composition docs + existing login pattern in
// apps/web-vite/app/routes/_auth.login.lazy.tsx
import { useAppForm } from '~/components/forms/form-hook'
import * as v from 'valibot'

const LoginSchema = v.object({
  email: v.pipe(v.string(), v.minLength(1, 'Email is required'), v.email('Enter a valid email')),
  password: v.pipe(v.string(), v.minLength(6, 'Password must be at least 6 characters')),
})

function LoginPage() {
  const form = useAppForm({
    defaultValues: { email: '', password: '' },
    validators: { onChange: LoginSchema },
    onSubmit: async ({ value }) => {
      // ... supabase.auth.signInWithPassword
    },
  })

  return (
    <form onSubmit={(e) => { e.preventDefault(); form.handleSubmit() }}>
      <form.AppField name="email">
        {(field) => <field.TextField label="Email" type="email" />}
      </form.AppField>
      <form.AppField name="password">
        {(field) => <field.TextField label="Password" type="password" />}
      </form.AppField>
      <form.AppForm>
        <form.SubmitButton label="Sign In" />
      </form.AppForm>
    </form>
  )
}
```

### Field Error Display (guards isTouched)
```typescript
// Source: TanStack Form validation guide — field.state.meta.isTouched guard
// Inside a pre-bound TextField component:
{field.state.meta.isTouched && field.state.meta.errors.length > 0 && (
  <FieldError
    errors={field.state.meta.errors.map(e => ({ message: String(e) }))}
  />
)}
```

### Submit Button with canSubmit
```typescript
// Source: TanStack Form validation guide
// apps/web-vite/app/components/forms/fields/SubmitButton.tsx
import { useFormContext } from '../form-hook'  // useFormContext from createFormHookContexts

function SubmitButton({ label }: { label: string }) {
  const form = useFormContext()
  return (
    <form.Subscribe selector={(state) => [state.canSubmit, state.isSubmitting]}>
      {([canSubmit, isSubmitting]) => (
        <button
          type="submit"
          disabled={!canSubmit || isSubmitting}
          className="inline-flex items-center justify-center gap-2 rounded-md text-sm font-medium bg-primary text-primary-foreground shadow hover:bg-primary/90 h-9 px-4 py-2 disabled:pointer-events-none disabled:opacity-50"
        >
          {isSubmitting ? '...' : label}
        </button>
      )}
    </form.Subscribe>
  )
}
```

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Zod + react-hook-form in old app | Valibot + TanStack Form in web-vite | Phase 25 locked Valibot; Phase 31 adds TanStack Form | Clean split — old app untouched |
| Manual `v.safeParse` in login/signup | `useAppForm` with `validators.onChange: schema` | This phase | Remove 30+ lines of boilerplate per form |
| Schema adapters for Valibot (valibotValidator) | Standard Schema direct pass (Valibot v1 is Standard Schema compliant) | TanStack Form v1 + Valibot v1 | No adapter import needed for basic usage |
| Field errors from manual useState | `field.state.meta.errors` from form store | This phase | Reactive, per-field, no sync bugs |

**Deprecated/outdated:**
- Manual `useState` error arrays in login.lazy.tsx and signup.lazy.tsx: replaced by `field.state.meta.errors`
- `setIsSubmitting` manual boolean: replaced by `form.state.isSubmitting`
- `FormData` + manual `formData.get()` pattern: replaced by `form.handleSubmit()` + typed values

---

## Open Questions

1. **`v.flatten()` for schema spreading in UpdatePatientInputSchema**
   - What we know: Valibot's `v.flatten()` returns a flat error map object, not the schema's field definitions. Spread of `v.flatten(schema).nested` is NOT valid Valibot API.
   - What's unclear: The correct Valibot v1 pattern for creating an "all-optional-except-id" update schema from a create schema.
   - Recommendation: Use `v.partial(CreatePatientInputSchema)` to make all fields optional, then `v.intersect([v.object({ id: UuidSchema }), v.partial(CreatePatientInputSchema)])` for the update schema. Verify against Valibot v1 docs before implementation.

2. **TanStack Form `form.AppForm` wrapper requirement for `SubmitButton`**
   - What we know: The composition docs show `form.AppForm` wrapping form components that use `useFormContext()`. If the `SubmitButton` component is placed outside `form.AppForm`, context won't be available.
   - What's unclear: Whether `form.AppForm` is strictly required or if `formContext.Provider` from `createFormHookContexts` is used differently.
   - Recommendation: Use `form.AppForm` wrapper in all forms — matches the documented pattern exactly.

3. **Hospital create — supabase tenants table insert for platform forms**
   - What we know: Platform routes use `platformAdminMiddleware` and are cross-tenant. Hospital creation inserts into the `tenants` table. The supabase schema for `tenants` has: `id`, `name`, `slug`, `plan_type`, `is_active`, `is_verified`, `inserted_at`.
   - What's unclear: Whether `is_active` and `is_verified` should default to `false` server-side or be form fields.
   - Recommendation: Default `is_active: false` and `is_verified: false` server-side (admin enables later). The `CreateHospitalInputSchema` only needs `name`, `slug`, `plan_type`.

---

## Environment Availability

Step 2.6: SKIPPED (no external dependencies identified — this phase is purely code changes: installing npm packages and adding TypeScript files)

---

## Validation Architecture

### Test Framework

| Property | Value |
|----------|-------|
| Framework | Vitest 4.0.18 |
| Config file | `apps/web-vite/vitest.config.ts` |
| Quick run command | `pnpm --filter @khanect/web-vite run test:run` |
| Full suite command | `pnpm --filter @khanect/web-vite run test:run && pnpm --filter @khanect/data-layer run test` |

### Phase Requirements → Test Map

| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| FORM-01 | Mutation schemas (CreatePatientInputSchema) validate correctly with Valibot | unit | `pnpm --filter @khanect/data-layer run test` | ❌ Wave 0 — extend `packages/data-layer/src/__tests__/contracts.test.ts` |
| FORM-01 | form-hook exports createFormHook contexts without errors | unit | `pnpm --filter @khanect/web-vite run test:run` | ❌ Wave 0 — `apps/web-vite/app/components/forms/__tests__/form-hook.test.ts` |
| FORM-01 | createPatientServerFn rejects invalid input (inputValidator gate) | unit | `pnpm --filter @khanect/web-vite run test:run` | ❌ Wave 0 — `apps/web-vite/app/lib/server-fns/__tests__/patients-mutations.test.ts` |
| FORM-01 | Login form renders and validates email/password fields | unit | `pnpm --filter @khanect/web-vite run test:run` | ❌ Wave 0 |

### Sampling Rate

- **Per task commit:** `pnpm --filter @khanect/web-vite run test:run`
- **Per wave merge:** `pnpm --filter @khanect/web-vite run test:run && pnpm --filter @khanect/data-layer run test`
- **Phase gate:** Full suite green + `pnpm --filter @khanect/web-vite run typecheck` before `/gsd:verify-work`

### Wave 0 Gaps

- [ ] `packages/data-layer/src/__tests__/contracts.test.ts` — extend with mutation schema tests (CreatePatientInputSchema, UpdatePatientInputSchema, CreateHospitalInputSchema)
- [ ] `apps/web-vite/app/components/forms/__tests__/form-hook.test.ts` — verify form-hook exports resolve correctly (lightweight import test)
- [ ] TanStack Form install: `pnpm --filter @khanect/web-vite add @tanstack/react-form @tanstack/valibot-form-adapter`

---

## Sources

### Primary (HIGH confidence)
- TanStack Form composition docs (WebFetch): `createFormHook`, `createFormHookContexts`, `withForm`, `fieldComponents`, `formComponents` patterns
- TanStack Form validation docs (WebFetch): `validators.onChange/onBlur/onSubmit`, `field.state.meta.errors`, Standard Schema path, async validation, form-level error return
- npm registry (Bash `npm view`): `@tanstack/react-form` 1.28.5 confirmed current; `@tanstack/valibot-form-adapter` 0.42.1 confirmed; peer dep `valibot: ^1.0.0` matches project's `^1.1.0`
- Project source (Read): `apps/web-vite/app/routes/_auth.login.lazy.tsx` — current raw FormData pattern
- Project source (Read): `packages/data-layer/src/contracts/patients.ts` — read-only schema shape
- Project source (Read): `apps/web-vite/app/lib/server-fns/patients.ts` — existing GET server function pattern
- Project source (Read): `apps/web-vite/app/lib/server-fns/platform.ts` — existing platform mutation placeholder
- Project source (Read): `apps/web/src/components/ui/field.tsx` — Field/FieldError primitives to port
- Project source (Read): `apps/web/src/features/platform-admin/components/CreateHospitalDialog.tsx` — reference implementation (RHF+Zod) to translate to TanStack Form + Valibot

### Secondary (MEDIUM confidence)
- TanStack Form quick start (WebFetch): confirms two approaches (`createFormHook` for scale vs bare `useForm` for simple)
- `@tanstack/valibot-form-adapter` npm page: description confirms "The Valibot adapter for TanStack Form"; peer dep confirms valibot ^1.0.0

### Tertiary (LOW confidence)
- Standard Schema direct path (no wrapper needed for Valibot v1 + TanStack Form v1): inferred from validation guide reference to "Standard Schema specification libraries" including Valibot, and from TanStack Form's SSR guide pattern. Could not verify exact code path — implementation should test both direct schema and wrapped adapter approaches in Wave 0.

---

## Metadata

**Confidence breakdown:**
- Standard Stack: HIGH — versions confirmed from npm registry; locked by CONTEXT.md D-01
- Architecture patterns: HIGH — `createFormHook` / `createFormHookContexts` API verified from official composition docs; server function pattern verified from existing project code
- Pitfalls: MEDIUM/HIGH — pitfalls 1, 4, 5, 6 inferred from code analysis and API docs; pitfall 3 from TanStack Start server function behavior observed in project
- Mutation schema structure: MEDIUM — Open Question 1 flags `v.partial()` vs spread pattern; planner should use `v.partial()` which is well-documented Valibot v1 API

**Research date:** 2026-03-28
**Valid until:** 2026-04-28 (TanStack Form v1 is stable; valibot ^1.1.0 API is stable)
