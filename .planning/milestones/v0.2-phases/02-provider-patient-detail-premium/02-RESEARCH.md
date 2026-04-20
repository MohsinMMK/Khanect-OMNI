# Phase 02: Provider Patient Detail Premium — Research

**Researched:** 2026-04-14
**Domain:** Clinical workspace frontend (React 19, TanStack Start, Supabase)
**Confidence:** HIGH — all findings come from reading the actual codebase files, not from assumed knowledge.

---

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- Route: `_authenticated._provider.provider_.patients_.$id.lazy.tsx`
- Test patient: `connect@khanect.com` — all tabs must render non-empty
- `PatientRecordPageContent.tsx` is KEPT (admin route uses it) — do not delete
- 3-column layout: Identity Rail (sticky, 280px) | Main Content (flex-1, tabbed) | Quick Actions (sticky, 260px)
- Below lg: identity rail → top card; quick actions → bottom sheet trigger
- Below md: tabs → horizontally scrollable strip
- Identity Rail contents (locked): Avatar, full name, DOB + age, gender, ABHA chip, phone/email, allergies (red chip), active diagnoses (top 3 + n), care team
- Quick Actions panel (locked): New note, Record vitals, Add diagnosis, Prescribe, Upload doc, New appt, Start video (stub) + Timeline feed (last 6 events)
- 5 tabs locked (Summary, Clinical, Vitals, Notes, Visits & Orders) — exact spec in CONTEXT.md §35–41
- 7 write modals locked — exact spec in CONTEXT.md §43–50
- Mutation data flow locked — Dialog → useMutation → optimistic cache → server fn → jwtInterceptorMiddleware → tenantFunctionMiddleware → checkAuthorization → insertHelper → logAuditEvent → return → onSuccess invalidate + toast
- `patient_medications` migration schema locked (in CONTEXT.md)
- New Valibot schemas: PatientMedicationSchema, CreatePatientVitalInputSchema, CreatePatientClinicalNoteInputSchema, CreatePatientDiagnosisInputSchema, CreatePatientMedicationInputSchema, UpdatePatientInputSchema (widen)
- New mutation hooks: useRecordVitalMutation, useAddClinicalNoteMutation, useAddDiagnosisMutation, usePrescribeMedicationMutation, useUpdatePatientMutation
- Motion spec locked (all elements, durations, easings)
- Command palette sections locked (Navigate, Actions, Search in record, Copy, Back)
- Keyboard shortcuts locked (Cmd+K, g s/c/v/n/o, n, v, Escape, ?)
- Accessibility requirements locked (focus-visible, focus trap, aria-live, sr-only charts, color + icon + text)
- Seed data required for all tabs for connect@khanect.com
- CSS transitions + tw-animate-css only — no new motion library
- Entrance stagger via CSS custom properties + animation-delay on child indices

### Claude's Discretion
- Exact file structure within the workspace/ folder (can adjust if better)
- Number and grouping of PLAN.md waves/tasks
- Exact skeleton shapes and loading states
- Tab virtualization threshold (PHASE.md says >24 rows for vitals table)
- Whether to use a single large plan or split into frontend/backend/data-layer plans
- Test file organization and coverage depth

### Deferred Ideas (OUT OF SCOPE)
- Voice dictation of notes — LiveKit stub button only, no capture
- Full PHR/FHIR export
- Imaging DICOM viewer
- Lab orders CPOE
- Multi-patient context switching inside detail page
- Real-time co-editing (no Supabase Realtime)
- Admin patient detail page
</user_constraints>

---

## CRITICAL FINDING: Most of Phase 02 Is Already Built

The research reveals that a substantial portion of the Phase 02 workspace has already been implemented in prior work. The planner must account for this precisely — the task is completing and polishing the existing implementation, not building from scratch.

**Already built and verified in codebase:**
- `PatientWorkspace.tsx` — full 3-column layout with tab switching, all modal state, keyboard shortcuts wiring
- `PatientIdentityRail.tsx` — avatar, name, DOB/age, gender, ABHA, phone/email, allergies (red), active Dx (top 3+n), edit button; compact mode for mobile
- `PatientQuickActions.tsx` — all 7 action buttons (vitals, note, diagnosis, prescribe, edit, start video stub, new appt stub), shortcut badges
- `PatientBreadcrumb.tsx` — sticky header, back button, patient name, ⌘K button
- `PatientAllergyBanner.tsx` — alert component with pulse animation
- `PatientCommandPalette.tsx` — all 5 sections (Navigate, Actions, Search in record, Copy, Back)
- `useKeyboardShortcuts.ts` — g-prefix tab navigation, Cmd+K, n, v keys
- `SummaryTab.tsx` — 4 KPI cards, vitals area chart, upcoming appointments, recent notes
- `ClinicalTab.tsx` — active problems + Resolve inline, medications list + Prescribe CTA, allergies, past Dx accordion
- `VitalsTab.tsx` — Record vitals button, 3 charts (pulse LineChart, BP dual-line, SpO2 LineChart), history table
- `NotesTab.tsx` — filter pills (All/Progress/Assessment/Plan/Consult), notes list with expand-in-place, New note button
- `VisitsOrdersTab.tsx` — upcoming appointments, past 10, lab results table, imaging studies
- `RecordVitalsDialog.tsx` — all 6 fields, useRecordVitalMutation, toast feedback
- `NewClinicalNoteDialog.tsx` — noteType select, title, body textarea, useAddClinicalNoteMutation
- `AddDiagnosisDialog.tsx` — label, code, system, status, notes, useAddDiagnosisMutation
- `PrescribeMedicationDialog.tsx` — name, dosage, frequency, route, durationDays, instructions, usePrescribeMedicationMutation
- `EditPatientDialog.tsx` — first/last name, DOB, gender, phone, email, useUpdatePatientMutation
- All Valibot schemas in `packages/data-layer/src/contracts/patients.ts`
- All mutation hooks in `packages/data-layer/src/patients/hooks.ts`
- All server functions in `apps/web-vite/app/lib/server-fns/patients.ts`
- All runtime adapter methods in `apps/web-vite/app/lib/data-layer/runtime.ts`
- `patient_medications` migration at `supabase/migrations/20260413033601_patient_medications.sql`
- Full seed migration at `supabase/migrations/20260413033602_seed_connect_khanect_clinical_record.sql`
- Test files: `PatientWorkspace.test.tsx`, `PatientCommandPalette.test.tsx`, `RecordVitalsDialog.test.tsx`, `PatientRecordPageContent.test.tsx`
- Route file already imports `PatientWorkspace` and `patientMedicationsListQueryOptions`

**NOT yet built (gaps to fill):**
- `UploadDocumentDialog.tsx` — listed in CONTEXT.md as one of the 7 write modals, file does not exist
- `NewAppointmentDialog.tsx` — listed in CONTEXT.md, file does not exist
- `PatientTimelineFeed.tsx` — listed in CONTEXT.md spec §193, file does not exist (Quick Actions timeline feed)
- Missing test files: `NewClinicalNoteDialog.test.tsx`, `AddDiagnosisDialog.test.tsx`, `PrescribeMedicationDialog.test.tsx`, `EditPatientDialog.test.tsx`
- `PatientWorkspace.test.tsx` does not yet test keyboard shortcut hooks
- `PatientQuickActions.tsx` is missing `onNewAppointment` and `onUploadDoc` props (currently stubs with `disabled: true`)
- Quick Actions panel has no timeline feed section despite CONTEXT.md requiring "last 6 events"
- Motion spec: entrance stagger (rail → main → quick actions via CSS custom property + animation-delay) partially implemented but not as stagger — all three columns animate simultaneously with `motion-safe:animate-in motion-safe:fade-in`
- Recharts built-in animation is not explicitly enabled in charts (isAnimationActive is default-true in recharts, so this may be fine)
- Optimistic vital row pulse (emerald/10 background until settled) is not implemented
- Allergy banner pulse ring on mount is present via `motion-safe:animate-in` but the specific "pulse ring 1x" from the spec is not implemented with a ring animation
- Tab content crossfade + 4px y-translate uses `motion-safe:animate-in motion-safe:fade-in` — the y-translate part is missing (spec says `slide-in-from-bottom-1`)
- `?` shortcut help dialog is not implemented in `useKeyboardShortcuts.ts` or the workspace

---

## 1. Existing Patient Code — Key Findings

### Route architecture (VERIFIED: read source files)

The route file (`_authenticated._provider.provider_.patients_.$id.lazy.tsx`) already imports and renders `PatientWorkspace`. The loader (`_authenticated._provider.provider_.patients_.$id.tsx`) prefetches `patientRecordQueryOptions` only — it does NOT prefetch `patientMedicationsListQueryOptions`. Both queries are fetched inside the lazy component using `useSuspenseQuery`. The `pendingComponent: ContentSkeleton` is provided at the file route level from the default router config.

Pattern: two parallel `useSuspenseQuery` calls at the page level, both passing `webRuntime` singleton created as module-level constant with `const webRuntime = createWebRuntime()`.

### Component patterns established in PatientRecordPageContent (VERIFIED)

The legacy `PatientRecordPageContent.tsx` (kept for admin route) established these patterns that must be preserved/replicated in workspace:
- `ChartContainer` + `ChartTooltip` + `ChartTooltipContent` wrappers from `@khanect/ui` around raw recharts primitives
- `chartConfig` object: `{ [key]: { label: string, color: 'var(--chart-N)' } }`
- `vitalsChartData()` helper: reverse array, slice(-8), map to `{ recordedAt, [metric]: value | null }`
- `formatDate()` / `formatDateTime()` helpers (locale `en-IN` with `toLocaleDateString`)
- `statusTone()` utility mapping status strings to badge variants
- `EmptyModule` pattern: `<Empty><EmptyHeader><EmptyTitle>...</EmptyTitle></EmptyHeader><EmptyDescription>...</EmptyDescription></Empty>`
- Motion: `transition-colors duration-200 hover:bg-muted/30 motion-reduce:transition-none` on interactive cards

The workspace tabs have already adopted similar patterns independently (confirmed reading all 5 tab files).

### What the route loader does NOT do (VERIFIED)

The route loader does NOT prefetch `patientMedicationsListQueryOptions`. This means medications are fetched client-side in the lazy component. This creates a waterfall for the Clinical tab. The plan should consider whether to add the prefetch to the loader or accept the lazy fetch.

---

## 2. Data Layer Patterns

### Query options pattern (VERIFIED: read query-options.ts)

```typescript
// All query options follow this pattern:
export function patientXxxQueryOptions(runtime: DataLayerRuntime, id: string) {
  return queryOptions<ReturnType>({
    queryKey: patientKeys.xxx(id),
    queryFn: () => runtime.patients.xxx(id),
    staleTime: 30_000,   // 30 seconds
  })
}
```

No `gcTime` override — uses TanStack Query default (5 minutes).

### Query key factory (VERIFIED: read keys.ts)

```typescript
export const patientKeys = {
  all: ['patients'] as const,
  list: (input) => [...patientKeys.all, 'list', input] as const,
  detail: (id) => [...patientKeys.all, 'detail', id] as const,
  record: (id) => [...patientKeys.all, 'record', id] as const,
  medications: (patientId) => [...patientKeys.all, 'medications', patientId] as const,
}
```

Cache invalidation on mutation:
- `recordVital` → invalidates `patientKeys.record(patientId)` only
- `addClinicalNote` → invalidates `patientKeys.record(patientId)` only
- `addDiagnosis` → invalidates `patientKeys.record(patientId)` only
- `updateDiagnosis` → invalidates `patientKeys.record(patientId)` only
- `prescribeMedication` → invalidates `patientKeys.medications(patientId)` only
- `updatePatient` → invalidates both `patientKeys.detail(patientId)` AND `patientKeys.record(patientId)`

### Hook pattern (VERIFIED: read hooks.ts)

All mutation hooks have the same structure:
```typescript
export function useXxxMutation(runtime: DataLayerRuntime, patientId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: InputType) => runtime.patients.xxx(input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: patientKeys.xxx(patientId) })
    },
  })
}
```

No `onError` in hooks — error handling is done at call site in component `mutate(input, { onError: () => toast.error(...) })`.

No optimistic updates implemented yet in any hook — the `onSuccess` invalidation causes a server refetch to display new data.

### DataLayerRuntime interface (VERIFIED: read types.ts)

The `patients` namespace is fully populated with all 10 methods needed for Phase 02. No extension to the runtime interface is required.

### Runtime adapter (VERIFIED: read runtime.ts)

All server functions are already wired in `createWebRuntime()`. No additions needed.

---

## 3. Supabase Migration Conventions

### Pattern observed in two most recent migrations (VERIFIED: read SQL files)

**`20260413033601_patient_medications.sql`** establishes the pattern for new clinical tables:

```sql
CREATE TABLE IF NOT EXISTS patient_medications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  -- domain columns ...
  created_by UUID,
  updated_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_patient_medications_tenant_patient_prescribed
  ON patient_medications(tenant_id, patient_id, prescribed_at DESC);

ALTER TABLE patient_medications ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  IF NOT EXISTS (SELECT FROM pg_policies WHERE tablename = '...' AND policyname = '...') THEN
    CREATE POLICY policy_name ON table_name
      USING (tenant_id = current_setting('app.current_tenant')::UUID);
  END IF;
END $$;
```

Key conventions:
- `IF NOT EXISTS` guards on all DDL — migrations are idempotent
- `DO $$ BEGIN / IF NOT EXISTS / END $$` guards on policy creation — handles re-runs
- RLS policy uses `current_setting('app.current_tenant')::UUID` — this is the tenant isolation mechanism, NOT a JWT claim
- Index convention: `idx_{table}_{tenant}_{patient}_{sort_column}` with `DESC` on time column
- All timestamps are `TIMESTAMPTZ NOT NULL DEFAULT NOW()`
- `created_by` and `updated_by` are UUIDs without FK constraints (actor IDs may be from auth.users)

**`20260413033602_seed_connect_khanect_clinical_record.sql`** establishes the seed pattern:

```sql
DO $$
DECLARE
  v_patient_id UUID;
  v_tenant_id  UUID;
BEGIN
  SELECT id, tenant_id INTO v_patient_id, v_tenant_id
  FROM patients WHERE email = 'connect@khanect.com' LIMIT 1;

  IF v_patient_id IS NULL THEN
    RAISE NOTICE 'patient not found — skipping';
    RETURN;
  END IF;

  INSERT INTO table_name (cols...) SELECT ... 
  WHERE NOT EXISTS (SELECT 1 FROM table_name WHERE patient_id = v_patient_id AND tenant_id = v_tenant_id LIMIT 1);
END $$;
```

Key seed conventions:
- Entire seed in a single anonymous `DO $$ ... END $$` block
- Idempotent via `WHERE NOT EXISTS (... LIMIT 1)` — first-row guard only (not per-row deduplication)
- Optional tables (appointments, tasks, abdm) guarded by `IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = '...')` before insert
- Patient record is looked up by email, never hardcoded by ID (tenant portability)

Both migrations are already applied — `patient_medications` table exists, seed data for `connect@khanect.com` exists.

---

## 4. Mutation Server Fn Pattern

### Exact pattern (VERIFIED: read patients.ts server-fns)

All mutation server functions follow this template exactly:

```typescript
export const xxxServerFn = createServerFn({ method: "POST" })
  .middleware([jwtInterceptorMiddleware, tenantFunctionMiddleware])
  .inputValidator((input: unknown) => v.parse(XxxInputSchema, input))
  .handler(async ({ context, data }: { context: TenantFunctionContext; data: XxxInput }) => {
    const ctx = context as TenantFunctionContext;

    // 1. Authorization check
    const decision = await checkAuthorization({
      userId: ctx.userId,
      tenantId: ctx.tenantId,
      action: "patient.edit_clinical",          // or "patient.edit_profile" for demographics
      resource: { type: "patient", id: data.patientId },
      patientId: data.patientId,
    });

    if (!decision.allowed) {
      throw new Error(JSON.stringify({
        type: "authorization_denied",
        action: "patient.write",
      }));
    }

    // 2. Destructure patientId out of data
    const { patientId, ...domainData } = data;

    // 3. Insert helper
    const result = await insertTenantPatientXxx({
      tenantId: ctx.tenantId,
      patientId,
      data: domainData,
      actorUserId: ctx.userId,
    });

    // 4. Audit log
    await logAuditEvent({
      event_type: "data_access",
      actor_id: ctx.userId,
      actor_type: "user",
      tenant_id: ctx.tenantId,
      patient_id: patientId,
      resource_type: "patient_xxx",
      resource_id: result.id,
      action: "create_xxx",
      data_categories: ["clinical_record"],
      metadata: { key: value },
    });

    return result;
  });
```

Actions used:
- Clinical mutations (vital, note, diagnosis, medication): `"patient.edit_clinical"`
- Demographics mutation (updatePatient): `"patient.edit_profile"`
- Read (getRecord, listMedications): `"patient.read"`

The `createAuthorizationMiddleware` helper is used for simple tenant-level reads (`listPatients`). For per-patient authorization (all write ops), `checkAuthorization` is called manually inside the handler.

---

## 5. Recharts / Chart Usage

### ChartContainer wrapper (VERIFIED: read PatientRecordPageContent.tsx, SummaryTab.tsx, VitalsTab.tsx)

All charts use the `ChartContainer` and `ChartTooltip` wrappers from `@khanect/ui`:

```typescript
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@khanect/ui";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
```

ChartConfig shape:
```typescript
const chartConfig = {
  pulse: { label: "Pulse (bpm)", color: "hsl(var(--chart-1))" },
  spo2:  { label: "SpO₂ (%)",   color: "hsl(var(--chart-2))" },
}
```

Consistent color convention: `hsl(var(--chart-N))` where N is 1–5 matching the CSS custom properties in globals.css.

Area chart for overlay (Summary tab):
```typescript
<ChartContainer config={chartConfig} className="h-[180px] w-full">
  <AreaChart data={chartData} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
    <XAxis dataKey="date" tick={{ fontSize: 11 }} />
    <YAxis tick={{ fontSize: 11 }} width={32} />
    <ChartTooltip content={<ChartTooltipContent />} />
    <Area type="monotone" dataKey="pulse" stroke="hsl(var(--chart-1))" 
          fill="hsl(var(--chart-1)/0.1)" strokeWidth={2} dot={false} />
  </AreaChart>
</ChartContainer>
```

Line charts for Vitals tab (separate per metric):
```typescript
<LineChart data={chartData} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
  <Line type="monotone" dataKey="pulse" stroke="hsl(var(--chart-1))" 
        strokeWidth={2} dot={{ r: 2 }} />
</LineChart>
```

### Recharts mock for tests (VERIFIED: read PatientWorkspace.test.tsx)

```typescript
import { createRechartsMock } from "@/test/mocks/recharts";
vi.mock("recharts", () => createRechartsMock());
```

The recharts mock factory is already established at `@/test/mocks/recharts`. All new test files that render chart-containing tabs must apply this mock.

---

## 6. Command Component API

### Key components (VERIFIED: read command.tsx from packages/ui)

Uses `cmdk` under the hood. The full API available:

```typescript
import {
  Command,          // Root container
  CommandDialog,    // Wraps Dialog + DialogContent + Command together
  CommandInput,     // Search input with magnifying glass icon
  CommandList,      // Scrollable list container (max-h-72)
  CommandEmpty,     // Shows when no results match
  CommandGroup,     // Groups items with heading label
  CommandItem,      // Individual selectable item (onSelect callback)
  CommandShortcut,  // Keyboard hint displayed right-aligned
  CommandSeparator, // Horizontal rule between groups
} from "@khanect/ui"
```

`CommandDialog` props:
- `open: boolean`
- `onOpenChange: (open: boolean) => void`
- `title?: string` (default: "Command Palette") — rendered as `sr-only`
- `description?: string` — rendered as `sr-only`
- `showCloseButton?: boolean` (default: false)
- `children: ReactNode`

`CommandDialog` positions the dialog at `top-1/3` (not centered — command palette pattern).

`CommandItem` receives `onSelect: () => void` (not `onClick`). The `PatientCommandPalette` wraps all `onSelect` calls with `run(fn)` which closes the palette first then calls the action.

### JSDOM limitation for cmdk (VERIFIED: read PatientCommandPalette.test.tsx)

cmdk uses browser APIs not available in JSDOM. All tests that render `PatientCommandPalette` must mock the entire Command* component set from `@khanect/ui` with simple HTML equivalents. The existing test demonstrates the exact mock shape required.

---

## 7. TanStack Form Pattern

### Form hook (VERIFIED: read form-hook.ts, all 5 modal files)

The project has a shared form hook factory at `apps/web-vite/app/components/forms/form-hook.ts` using `createFormHook` / `createFormHookContexts`. However, the workspace modals do NOT use `useAppForm` — they use raw `useForm` from `@tanstack/react-form` directly, because the modal forms are simple enough not to need the shared field components.

The established modal pattern:
```typescript
import { useForm } from "@tanstack/react-form";

const form = useForm({
  defaultValues: { field: "defaultValue" },
  onSubmit: async ({ value }) => {
    mutation.mutate(
      { ...mappedInput },
      {
        onSuccess: () => { toast.success("..."); form.reset(); onOpenChange(false); },
        onError: () => toast.error("..."),
      },
    );
  },
});

// In JSX:
<form onSubmit={(e) => { e.preventDefault(); void form.handleSubmit(); }}>
  <form.Field name="field">
    {(f) => (
      <Input
        value={f.state.value}
        onChange={(e) => f.handleChange(e.target.value)}
      />
    )}
  </form.Field>
</form>
```

No Valibot schema is passed to `useForm` — validation is done at the server-fn level via `.inputValidator(v.parse(Schema, input))`. Client-side validation is minimal (e.g., `if (!value.label.trim()) return`).

For `NativeSelect`, value changes use `e.target.value as never` cast when the picklist type is narrower than `string`.

Number fields use string default values: `pulseBpm: ""` then `const toNum = (s) => s.trim() === "" ? undefined : Number(s)` in onSubmit. This avoids controlled/uncontrolled input issues with numeric fields.

### UI components for form fields (VERIFIED: read modal files)

Available from `@khanect/ui`:
- `Input` — text/number/date inputs
- `Label` — with `className="text-xs"` convention in modals
- `NativeSelect` — for picklist fields (system, status, route, gender, noteType)
- `Textarea` — for body text (NewClinicalNoteDialog uses `rows={8}`)
- `Button` with `type="submit"` and `disabled={mutation.isPending}` + conditional pending label

---

## 8. Motion / Animation Utilities

### tw-animate-css (VERIFIED: read globals.css, workspace files)

`globals.css` line 2: `@import "tw-animate-css";`

This provides Tailwind utility classes:
- `animate-in` / `animate-out` — entrance/exit base modifier
- `fade-in` / `fade-out` — opacity animation
- `slide-in-from-{direction}-{amount}` — translate animation (e.g., `slide-in-from-left-2`, `slide-in-from-bottom-1`)
- `duration-{ms}` — animation duration
- `zoom-in-{scale}` — scale animation

Combined with Tailwind's `motion-safe:` variant to respect `prefers-reduced-motion`:
```html
class="motion-safe:animate-in motion-safe:fade-in motion-safe:duration-200"
```

### Current stagger implementation (VERIFIED: read PatientWorkspace.tsx, PatientIdentityRail.tsx)

The workspace currently uses `motion-safe:animate-in motion-safe:fade-in motion-safe:duration-300` on the identity rail and simultaneous `motion-safe:animate-in motion-safe:fade-in motion-safe:duration-200` on all tab contents. This is NOT a true stagger — all three columns animate simultaneously.

The locked spec requires: `stagger fade-in: rail → main → quick actions | 150ms / 50ms stagger`.

The gap is that `slide-in-from-left-2` is present on the identity rail but the main content and quick actions panel have no directional slide. To implement true stagger with CSS custom properties:

```html
<!-- Child 0 (rail): animation-delay: 0ms -->
<!-- Child 1 (main): animation-delay: 50ms -->
<!-- Child 2 (quick): animation-delay: 100ms -->
```

This can be done inline via `style={{ animationDelay: '50ms' }}` or via a CSS class with `[animation-delay:50ms]` Tailwind arbitrary value.

### Tab crossfade + y-translate (VERIFIED: read PatientWorkspace.tsx)

Current: `motion-safe:animate-in motion-safe:fade-in motion-safe:duration-200` — opacity only.
Spec: `opacity crossfade + 4px y-translate` — needs `slide-in-from-bottom-1` added.

Required addition: `motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-1 motion-safe:duration-200`

### KPI card hover (VERIFIED: read SummaryTab.tsx)

Current: `motion-safe:transition-all motion-safe:duration-200 motion-safe:hover:scale-[1.01] motion-safe:active:scale-[0.99]` — this matches the spec exactly.

### Modal slide from right (VERIFIED: read modal files)

The modal dialogs use shadcn `Dialog` which has its own built-in animation. The spec says "sheet slide from right 400px | 300ms | cubic-bezier(0.22, 1, 0.36, 1)". The current Dialog implementation does not apply a right-slide animation — it uses the default Dialog fade/scale. To match the spec, the modal content would need custom CSS overrides on `DialogContent` or a different `data-[state]` animation. This is a gap.

### Optimistic vital row pulse (NOT YET IMPLEMENTED)

The spec requires "row pulses emerald/10 background until settled | 1000ms loop". This requires detecting `mutation.isPending` state in the vitals table and applying a pulse class. Not yet implemented in VitalsTab.

---

## 9. Seed Data State

### Status (VERIFIED: read migration files)

Both migrations are already in `supabase/migrations/`. If already applied to the local/staging DB:

| Table | connect@khanect.com data | Notes |
|-------|--------------------------|-------|
| patients | Updated with full demographics | Arjun Reddy, DOB 1986-05-14, blood O+, Penicillin + Peanuts allergies, Hyderabad |
| patient_vitals | 10 weekly readings | Oldest to latest, timestamps NOW()-10w to NOW()-1w |
| patient_diagnoses | 3 diagnoses | Hypertension (active), T2DM (active), Seasonal rhinitis (resolved) |
| patient_medications | 3 medications | Metformin, Amlodipine, Atorvastatin (all active) |
| patient_clinical_notes | 5 SOAP notes | spanning 8 weeks |
| patient_lab_results | 10 lab results | HbA1c, glucose, lipids, eGFR, CBC |
| patient_imaging_studies | 1 X-ray | Chest X-ray, available |
| appointments | 3 appointments | 1 upcoming (3 days), 2 past (completed) |
| tasks | 3 tasks | 2 pending, 1 completed |
| abdm_abha_records | LINKED + VERIFIED | abha_number = 14234567890123 |

All seed data is idempotent via `WHERE NOT EXISTS (... LIMIT 1)`. If the patient already has any rows in a table, the seed for that table is skipped entirely (first-row guard, not per-row deduplication). This means re-running migrations will NOT duplicate data, but will also NOT add new seed rows if any rows already exist.

### Risk: Seed guard is first-row only

The seed check `WHERE NOT EXISTS (SELECT 1 FROM table WHERE patient_id = ... LIMIT 1)` means if any single row exists in `patient_medications` for this patient, ALL 3 medication seed rows are skipped. This is fine for fresh environments but may cause partial data in environments where some rows were manually created. Not a blocker — just document it.

---

## 10. Validation Architecture

### Test framework (VERIFIED: read test files, CLAUDE.md)

Framework: Vitest + @testing-library/react
Config: `apps/web-vite/` (VP CLI runs vitest)
Quick run: `pnpm --filter @khanect/web-vite exec vp test --run`
Full suite: `pnpm nx run web-vite:test`

### Existing test infrastructure (VERIFIED)

Shared utilities:
- `apps/web-vite/app/test/utils.tsx` — `renderWithProviders()` (QueryClientProvider wrapper), `createTestQueryClient()`, re-exports of screen/waitFor/within/userEvent
- `apps/web-vite/app/test/mocks/recharts` — `createRechartsMock()` factory for vitest

Established mocking patterns:
1. Recharts: `vi.mock("recharts", () => createRechartsMock())`
2. Router: `vi.mock("@tanstack/react-router", async (i) => ({ ...await i(), useNavigate: () => vi.fn() }))`
3. Data layer hooks: `vi.mock("@khanect/data-layer", async (i) => ({ ...await i(), useMutation: () => ({...}) }))`
4. cmdk/CommandDialog: `vi.mock("@khanect/ui", async (i) => ({ ...await i(), CommandDialog: ..., CommandInput: ..., ... }))`

### Existing test files for Phase 02 components (VERIFIED)

| File | Tests | Coverage |
|------|-------|----------|
| `PatientWorkspace.test.tsx` | 4 tests | renders name, 5 tab triggers, allergy banner, Clinical tab switch, Notes tab switch |
| `PatientCommandPalette.test.tsx` | 4 tests | renders when open, hidden when closed, Navigate items, In-this-record section, Back action |
| `RecordVitalsDialog.test.tsx` | 4 tests | renders all fields, hidden when closed, calls mutate with values, pending state |
| `PatientRecordPageContent.test.tsx` | 2 tests | full legacy component (kept for admin route) |

### Missing tests (gaps from CONTEXT.md §219–224)

Per CONTEXT.md, the target test structure includes:
- `modals/NewClinicalNoteDialog.test.tsx` — NOT created yet
- `modals/RecordVitalsDialog.test.tsx` — EXISTS (4 tests)
- Any test for `AddDiagnosisDialog`, `PrescribeMedicationDialog`, `EditPatientDialog` — NOT created

### Suggested Vitest test structure for new components

```
apps/web-vite/app/components/patient/
├── workspace/
│   ├── PatientWorkspace.test.tsx         (EXISTS — may need augmentation)
│   └── PatientCommandPalette.test.tsx    (EXISTS — complete)
└── modals/
    ├── RecordVitalsDialog.test.tsx       (EXISTS — 4 tests)
    ├── NewClinicalNoteDialog.test.tsx    (MISSING — create)
    ├── AddDiagnosisDialog.test.tsx       (MISSING — create)
    ├── PrescribeMedicationDialog.test.tsx(MISSING — create)
    ├── EditPatientDialog.test.tsx        (MISSING — create)
    ├── UploadDocumentDialog.test.tsx     (MISSING — create, component also missing)
    └── NewAppointmentDialog.test.tsx     (MISSING — create, component also missing)
```

Test pattern for each missing modal (modeled after RecordVitalsDialog.test.tsx):
1. Renders all form fields when `open={true}`
2. Does not render when `open={false}`
3. Calls `mutate` with correct input shape on submit
4. Shows pending state on submit button when `isPending: true`

For `UploadDocumentDialog`: will also need a mock for file input handling.

---

## 11. Key Risks and Unknowns

### Risk 1: UploadDocumentDialog has no corresponding server function
`UploadDocumentDialog` is listed in CONTEXT.md as one of the 7 write modals. However, examining `patients.ts` (server fns), `patients-data.ts` (DB helpers), `contracts/patients.ts` (schemas), and `runtime.ts` (runtime adapter), there is NO document upload server function wired for patient documents in the clinical workspace context.

The existing document server fn is a generic `listDocumentsServerFn` (GET only) at `apps/web-vite/app/lib/server-fns/documents.ts`. There is no `uploadPatientDocumentServerFn` with patient-scoped RLS.

**Impact:** To implement `UploadDocumentDialog` end-to-end requires:
1. A new Valibot schema `CreatePatientDocumentInputSchema`
2. A new server function `uploadPatientDocumentServerFn`
3. A new DB helper `insertTenantPatientDocument`
4. A new runtime adapter method `runtime.patients.uploadDocument`
5. A new mutation hook `useUploadPatientDocumentMutation`
6. The actual file upload mechanism (Supabase Storage or base64 — unclear which the project uses)

This is significant scope. The planner should clarify whether `UploadDocumentDialog` is a true upload (file → Supabase Storage → insert to documents table) or just metadata entry (name + type without file content). Given PHASE.md §94 says "file + type + notes", a real file upload is implied. This may need to be scoped down to metadata-only or deferred.

### Risk 2: NewAppointmentDialog has no clear appointment creation server fn
Similarly, `NewAppointmentDialog` is listed as one of the 7 modals and CONTEXT.md notes it "reuses existing appointment server fn". However, examining all patient server fns, there is no `createAppointmentServerFn` visible in the patient domain. Appointment creation likely lives in a separate `schedule` or `appointments` server fn file.

**Action needed:** Before planning, verify whether a `createAppointmentServerFn` exists in `apps/web-vite/app/lib/server-fns/` under a different file (schedule, appointments). If it exists, identify the exact function name and input schema to wire `NewAppointmentDialog` to it.

### Risk 3: PatientTimelineFeed component is missing
CONTEXT.md §193 lists `PatientTimelineFeed.tsx` in the new file tree. `PatientQuickActions.tsx` has "Start video" and "New appointment" buttons already stubbed as disabled, but does NOT render any timeline feed. The Quick Actions panel spec says "Timeline feed (last 6 events, mixed types)". This component needs to be built.

The data it needs (last 6 events across appointments, notes, vitals, diagnoses) is already available in `PatientRecordDetail` — no new server fn needed. The component is purely a display component.

### Risk 4: PatientClinicalNoteSchema lacks `authorId` field
Looking at `PatientClinicalNoteSchema` in contracts/patients.ts, the schema has `authorName` (nullable string) but no `authorId`. The Notes tab "own notes show Edit (24h window)" feature requires knowing which notes belong to the current user. Without `authorId` in the schema, the 24h edit window cannot be implemented — we'd need to either add `authorId` to the contract/query or use `authorName` string comparison (brittle).

The `patient_clinical_notes` table insert (`insertTenantPatientClinicalNote`) passes `actorUserId` but this field may not be included in the SELECT query that builds the `PatientClinicalNote` type. This needs to be verified against the DB helper implementation.

**Action:** Check `insertTenantPatientClinicalNote` in patients-data.ts (the file was too large to read in full) to confirm whether `created_by` is stored and whether it is returned in `PatientClinicalNote`. If not, the "edit own notes" feature cannot be fully implemented without a contract change.

### Risk 5: Modal animations don't match the spec
The locked spec says modals use "sheet slide from right 400px | 300ms | cubic-bezier(0.22, 1, 0.36, 1)". The current shadcn `Dialog` component from `@khanect/ui` uses a standard dialog animation (likely fade + scale from center). Implementing a right-slide sheet animation on `DialogContent` requires overriding the Base UI Dialog animation via a custom className or replacing with shadcn's `Sheet` component.

**Risk:** This may conflict with the Base UI primitive underlying shadcn Dialog, and there is no existing pattern in the codebase for right-slide modals. The planner should check `docs/reference/motion/` for whether right-slide dialogs are documented before planning implementation.

### Risk 6: Medications query is NOT prefetched in the route loader
The route loader only prefetches `patientRecordQueryOptions`. The `patientMedicationsListQueryOptions` is fetched in the lazy component via a second `useSuspenseQuery`. This causes a waterfall: route loads → lazy bundle fetches → component mounts → medications query fires. For the Clinical tab, this means it cannot render medications until after the lazy component has hydrated.

**Whether this is a problem depends on the Suspense boundary.** Since both queries are `useSuspenseQuery` in the same component without nested Suspense boundaries, they both suspend simultaneously until both resolve. The `ContentSkeleton` shows until both are ready, but the medications query starts after the route bundle loads (not from the loader). This is a minor performance gap but not a functional bug.

### Risk 7: The stagger entrance animation is not yet a true stagger
As documented in section 8, all three columns currently animate simultaneously. The planner must include a task to add `style={{ animationDelay: '...' }}` inline props or Tailwind arbitrary values `[animation-delay:50ms]` to the main column and quick actions column in `PatientWorkspace.tsx`.

---

## Sources

- `apps/web-vite/app/routes/_authenticated._provider.provider_.patients_.$id.lazy.tsx` — VERIFIED in session
- `apps/web-vite/app/routes/_authenticated._provider.provider_.patients_.$id.tsx` — VERIFIED in session
- `apps/web-vite/app/components/patient/PatientRecordPageContent.tsx` — VERIFIED in session
- `apps/web-vite/app/lib/server-fns/patients.ts` — VERIFIED in session
- `apps/web-vite/app/lib/server/patients-data.ts` (partial) — VERIFIED in session
- `packages/data-layer/src/contracts/patients.ts` — VERIFIED in session
- `packages/data-layer/src/patients/hooks.ts` — VERIFIED in session
- `packages/data-layer/src/patients/query-options.ts` — VERIFIED in session
- `packages/data-layer/src/runtime/types.ts` — VERIFIED in session
- `packages/data-layer/src/query/keys.ts` — VERIFIED in session
- `apps/web-vite/app/lib/data-layer/runtime.ts` — VERIFIED in session
- `apps/web-vite/app/components/patient/workspace/PatientWorkspace.tsx` — VERIFIED in session
- `apps/web-vite/app/components/patient/workspace/PatientIdentityRail.tsx` — VERIFIED in session
- `apps/web-vite/app/components/patient/workspace/PatientQuickActions.tsx` — VERIFIED in session
- `apps/web-vite/app/components/patient/workspace/PatientBreadcrumb.tsx` — VERIFIED in session
- `apps/web-vite/app/components/patient/workspace/PatientAllergyBanner.tsx` — VERIFIED in session
- `apps/web-vite/app/components/patient/workspace/PatientCommandPalette.tsx` — VERIFIED in session
- `apps/web-vite/app/components/patient/workspace/useKeyboardShortcuts.ts` — VERIFIED in session
- `apps/web-vite/app/components/patient/tabs/SummaryTab.tsx` — VERIFIED in session
- `apps/web-vite/app/components/patient/tabs/ClinicalTab.tsx` — VERIFIED in session
- `apps/web-vite/app/components/patient/tabs/VitalsTab.tsx` — VERIFIED in session
- `apps/web-vite/app/components/patient/tabs/NotesTab.tsx` — VERIFIED in session
- `apps/web-vite/app/components/patient/tabs/VisitsOrdersTab.tsx` — VERIFIED in session
- `apps/web-vite/app/components/patient/modals/RecordVitalsDialog.tsx` — VERIFIED in session
- `apps/web-vite/app/components/patient/modals/NewClinicalNoteDialog.tsx` — VERIFIED in session
- `apps/web-vite/app/components/patient/modals/AddDiagnosisDialog.tsx` — VERIFIED in session
- `apps/web-vite/app/components/patient/modals/PrescribeMedicationDialog.tsx` — VERIFIED in session
- `apps/web-vite/app/components/patient/modals/EditPatientDialog.tsx` — VERIFIED in session
- `packages/ui/src/components/command.tsx` — VERIFIED in session
- `apps/web-vite/app/components/forms/form-hook.ts` — VERIFIED in session
- `apps/web-vite/app/globals.css` — VERIFIED in session
- `supabase/migrations/20260413033601_patient_medications.sql` — VERIFIED in session
- `supabase/migrations/20260413033602_seed_connect_khanect_clinical_record.sql` — VERIFIED in session
- `apps/web-vite/app/components/patient/workspace/PatientWorkspace.test.tsx` — VERIFIED in session
- `apps/web-vite/app/components/patient/workspace/PatientCommandPalette.test.tsx` — VERIFIED in session
- `apps/web-vite/app/components/patient/modals/RecordVitalsDialog.test.tsx` — VERIFIED in session
- `apps/web-vite/app/test/utils.tsx` — VERIFIED in session
- `.planning/phases/02-provider-patient-detail-premium/02-CONTEXT.md` — VERIFIED in session
- `.planning/phases/02-provider-patient-detail-premium/PHASE.md` — VERIFIED in session (partial)

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | The `patient_medications` migration and seed migration have already been applied to the Supabase DB (local + staging) | §9 | Connect@khanect.com tabs render empty until migrations run |
| A2 | `createAppointmentServerFn` exists somewhere in the server-fns directory (for NewAppointmentDialog) | §11 Risk 2 | NewAppointmentDialog cannot reuse an existing fn — needs a new server fn built |
| A3 | `insertTenantPatientClinicalNote` stores `created_by` in the DB and returns it in the query result | §11 Risk 4 | "Edit own notes (24h)" feature cannot be implemented without contract change |

**All other claims in this document are VERIFIED against actual files read during this research session.**

---

*Research complete. Planner can begin PLAN.md.*
