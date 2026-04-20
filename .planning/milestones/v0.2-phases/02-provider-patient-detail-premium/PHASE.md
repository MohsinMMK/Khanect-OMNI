# Phase 02 — Provider Patient Detail Premium

**Status:** Planned
**Created:** 2026-04-13
**Target route:** `/provider/patients/:id`
**Target user:** Logged-in provider (doctor) viewing a patient from `/provider/patients`
**Test patient:** `connect@khanect.com` (only seeded patient)

---

## 1. Problem

The current provider patient detail page (`PatientRecordPageContent.tsx`) is:

- **Static and read-only.** No actions — can't add a vital, write a note, add a diagnosis, or prescribe.
- **Two tabs only** (Timeline + Notes) with minimal information density.
- **No clinical workflow.** Doesn't reflect what a doctor actually does during a patient encounter.
- **No seed content.** The single test patient `connect@khanect.com` has no vitals, labs, diagnoses, or notes — page renders empty everywhere.
- **Minimal motion.** Only basic `hover:bg-muted/50` transitions. No entrance animations, no skeletons, no optimistic updates.
- **No quick actions.** No command palette, no keyboard shortcuts, no print/export, no "start video consult" (despite LiveKit being in the stack).
- **No mutations.** Cannot edit patient demographics, upload a document, or update ABDM status.

## 2. Goal

Ship a premium, fully-functional clinical workspace for doctors that:

1. **Presents the full patient record** across a clinician-optimized layout (left identity rail + main content + optional right drawer).
2. **Supports the core doctor actions** inline: record vitals, add clinical note (SOAP), add diagnosis, prescribe medication, upload document, update demographics, complete task.
3. **Works end-to-end** with real Supabase data for the seeded test patient, with no mock fallbacks in production paths.
4. **Feels enterprise-grade.** Skeletons during loading, optimistic updates, toast feedback, accessible modals, audit-logged writes, graceful error boundaries.
5. **Adds purposeful motion.** Entrance animations (stagger on first load), micro-interactions on hover/active, tab transitions, modal reveals — all respecting `prefers-reduced-motion` per `docs/reference/motion/`.
6. **Ships a command palette** (`Cmd+K`) for jump-to-section, quick actions, and in-record search.

## 3. Non-goals

- **Voice dictation of notes.** LiveKit is in the stack but voice note capture is deferred — we leave a button stub.
- **Full PHR/FHIR export.** ABDM health record linking UI is improved, but full FHIR resource generation is out of scope.
- **Imaging DICOM viewer.** Imaging studies listed with preview fallback; full viewer deferred.
- **Lab orders CPOE.** Labs remain view-only (they're ordered elsewhere in the platform).
- **Multi-patient context switching inside the detail page.** Back button only.
- **Real-time co-editing.** No Supabase Realtime subscriptions in this phase.
- **Admin patient detail page.** Separate route, kept as-is. Its dentistry-biased mock data stays isolated.

---

## 4. UX Specification

### 4.1 Page layout (desktop ≥ lg)

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ Breadcrumb: Patients / {Full Name}                               [⌘K button]  │
├─────────────────┬──────────────────────────────────────────┬─────────────────┤
│ IDENTITY RAIL   │ MAIN CONTENT                              │ QUICK ACTIONS   │
│ (sticky, 280px) │ (flex-1)                                  │ (sticky, 260px) │
│                 │                                           │                 │
│ • Avatar        │ Tabs: Summary | Clinical | Vitals |       │ • New note      │
│ • Full name     │        Notes | Visits & Orders            │ • Record vitals │
│ • DOB + age     │                                           │ • Add diagnosis │
│ • Gender        │ [Tab content — see §4.2]                  │ • Prescribe     │
│ • ABHA chip     │                                           │ • Upload doc    │
│ • Phone/email   │                                           │ • New appt      │
│ • Allergies     │                                           │ • Start video*  │
│   (red chip)    │                                           │                 │
│ • Active Dx     │                                           │ • Timeline feed │
│   (top 3 + n)   │                                           │   (last 6)      │
│ • Care team     │                                           │                 │
│                 │                                           │ *stub, future   │
└─────────────────┴──────────────────────────────────────────┴─────────────────┘
```

- Below `lg` (1024px): identity rail collapses into a top card; quick actions move into a bottom sheet trigger.
- Below `md`: tabs become a horizontally scrollable strip (already supported by shadcn Tabs).

### 4.2 Tab contents

**Summary** (default, cheapest to render first)
- 4 KPI cards: latest pulse / latest BP / active diagnoses count / open tasks
- Vitals trend (Area chart, last 8 readings, pulse + SpO2 overlay) — reuses existing recharts config
- Upcoming appointments (next 3)
- Recent clinical notes (last 3, collapsed)
- Allergy alert banner if any non-null allergy

**Clinical**
- Active problems (diagnoses with `status='active'`) with inline "Resolve" action
- Medications list (from new `patient_medications` table) with "Add medication" CTA
- Allergies (structured display with severity if present, else plain text)
- Past diagnoses (accordion, collapsed)

**Vitals**
- "Record vitals" primary button → modal with form (temp, pulse, BP sys/dia, SpO2, RR, notes)
- Full history table (virtualized if >24 rows)
- Three charts: pulse trend, BP trend (dual-line), SpO2 trend

**Notes**
- "New note" primary button → SOAP modal (title, noteType select, body textarea)
- Timeline list, newest first, with filter pills (All / Progress / Assessment / Plan / Consult)
- Each note expands in place to show full body; author badge + timestamp
- Own notes show "Edit" button (24h window); past-24h notes show "Append addendum"

**Visits & Orders**
- Upcoming appointments table (date, reason, status badge, "Start consult" action for same-day)
- Past appointments (last 10, "View all" to expand)
- Lab results timeline (read-only) with status badges (final/preliminary)
- Imaging studies (read-only) with "View report" if `reportSummary` present

### 4.3 Motion spec

All durations respect `prefers-reduced-motion`.

| Element | Interaction | Animation | Duration | Easing |
|---|---|---|---|---|
| Page entrance | first paint | stagger fade-in on identity rail → main → quick actions | 150ms / 50ms stagger | ease-out |
| Tab switch | click | opacity crossfade + 4px y-translate | 200ms | ease-out |
| KPI card | hover | scale(1.01) + shadow elevation | 200ms | ease-out |
| Modal open | `onOpenChange` | sheet slide from right 400px | 300ms | cubic-bezier(0.22, 1, 0.36, 1) |
| Toast | mutation success | slide + fade from bottom-right | 300ms | ease-out |
| Skeleton → content | data load | fade skeleton out, fade data in | 200ms | ease-in-out |
| Optimistic vital | mutation pending | row pulses emerald/10 background until settled | 1000ms loop | ease-in-out |
| Allergy banner | on mount if present | pulse ring 1x (subtle) | 600ms | ease-in-out |
| Chart area | data update | recharts built-in animation enabled | 400ms | ease-out |

**Implementation:** CSS transitions + `tw-animate-css` utilities (already in deps). No new motion library. For orchestrated entrance stagger, use CSS custom properties with `animation-delay` on child indices.

### 4.4 Command palette (`Cmd+K` / `Ctrl+K`)

Uses shadcn `Command` component. Sections:

1. **Navigate** — jump to tab (Summary / Clinical / Vitals / Notes / Visits)
2. **Actions** — New note / Record vitals / Add diagnosis / Prescribe / Upload document / New appointment
3. **Search in record** — fuzzy search across note titles + diagnoses + medications (client-side, existing data)
4. **Copy** — Copy patient ID / Copy ABHA / Copy phone / Copy email
5. **Back** — Back to patients list

### 4.5 Keyboard shortcuts

- `Cmd/Ctrl+K` — open command palette
- `g s` → go to Summary tab; `g c` → Clinical; `g v` → Vitals; `g n` → Notes; `g o` → Visits & Orders
- `n` — new note (when not in input)
- `v` — record vitals
- `Escape` — close modal / palette
- `?` — show shortcut help dialog

Implemented via a small `useKeyboardShortcuts` hook (no new dep).

### 4.6 Accessibility

- All interactive elements focus-visible rings (already established in the theme).
- Modals trap focus (shadcn Dialog handles this).
- Announce toast via `role="status"` / `aria-live="polite"` (sonner does this).
- Charts have accessible data tables as siblings (hidden visually via `sr-only`).
- Color meaning (severity, status) never conveyed by color alone — pair with icon + text.

---

## 5. Architecture

### 5.1 New files

```
apps/web-vite/app/components/patient/
├── workspace/
│   ├── PatientWorkspace.tsx              # new top-level layout replacing PatientRecordPageContent
│   ├── PatientIdentityRail.tsx           # left sticky column
│   ├── PatientQuickActions.tsx           # right sticky column
│   ├── PatientTimelineFeed.tsx           # right-column timeline (last 6 events, mixed types)
│   ├── PatientCommandPalette.tsx         # Cmd+K
│   ├── PatientAllergyBanner.tsx          # pulsing alert if allergies present
│   ├── PatientBreadcrumb.tsx             # top breadcrumb
│   └── useKeyboardShortcuts.ts
│
├── tabs/
│   ├── SummaryTab.tsx                    # default tab (replaces timeline)
│   ├── ClinicalTab.tsx                   # problems + meds + allergies
│   ├── VitalsTab.tsx                     # table + charts + record
│   ├── NotesTab.tsx                      # SOAP notes + add
│   └── VisitsOrdersTab.tsx               # appointments + labs + imaging
│
├── modals/
│   ├── RecordVitalsDialog.tsx            # form modal — uses TanStack Form + valibot
│   ├── NewClinicalNoteDialog.tsx         # SOAP form
│   ├── AddDiagnosisDialog.tsx            # ICD code + label + status
│   ├── PrescribeMedicationDialog.tsx     # medication form
│   ├── UploadDocumentDialog.tsx          # file + type + notes
│   ├── EditPatientDialog.tsx             # demographics edit
│   └── NewAppointmentDialog.tsx          # reuses existing appointment server fn
│
└── __tests__/
    ├── PatientWorkspace.test.tsx
    ├── RecordVitalsDialog.test.tsx
    ├── NewClinicalNoteDialog.test.tsx
    └── command-palette.test.tsx
```

### 5.2 Files to modify

- `apps/web-vite/app/routes/_authenticated._provider.provider_.patients_.$id.lazy.tsx`
  → swap `PatientRecordPageContent` for `PatientWorkspace`
- `apps/web-vite/app/routes/_authenticated._provider.provider_.patients_.$id.tsx`
  → add `patientMedicationsListQueryOptions` to the loader's `ensureQueryData`
- `apps/web-vite/app/components/patient/PatientRecordPageContent.tsx`
  → **keep** (still imported by admin route) — do not delete; admin uses different flow
- `apps/web-vite/app/lib/server-fns/patients.ts`
  → add 6 new mutation server fns (see §6.3)
- `apps/web-vite/app/lib/server/patients-data.ts`
  → add insert helpers for vitals, notes, diagnoses, medications; add update helper for patient
- `packages/data-layer/src/contracts/patients.ts`
  → add `PatientMedicationSchema`, `CreatePatientVitalInputSchema`, `CreatePatientClinicalNoteInputSchema`, `CreatePatientDiagnosisInputSchema`, `CreatePatientMedicationInputSchema`, `UpdatePatientInputSchema` (already present, widen)
- `packages/data-layer/src/patients/hooks.ts`
  → add mutation hooks: `useRecordVitalMutation`, `useAddClinicalNoteMutation`, `useAddDiagnosisMutation`, `usePrescribeMedicationMutation`, `useUpdatePatientMutation`
- `packages/data-layer/src/patients/query-options.ts`
  → add `patientMedicationsListQueryOptions`
- `packages/data-layer/src/runtime/types.ts`
  → extend `DataLayerRuntime.patients` with mutation methods + `listMedications`
- `apps/web-vite/app/lib/data-layer/runtime.ts` (confirm path during exec)
  → implement new runtime methods calling the new server fns

### 5.3 Data flow (mutation example — Record Vital)

```
User clicks "Record vitals" in QuickActions
  → RecordVitalsDialog opens (shadcn Dialog)
  → TanStack Form with valibot schema (CreatePatientVitalInputSchema)
  → onSubmit → useRecordVitalMutation.mutate(input)
    → TanStack Query mutation
    → optimistic: prepend provisional vital to patientRecordQueryOptions cache
    → runtime.patients.recordVital(input)
      → fetch /_serverFn/... (TanStack Start server fn)
        → jwtInterceptorMiddleware → tenantFunctionMiddleware
        → checkAuthorization({ action: 'patient.write.vital', resource: { type: 'patient', id } })
        → insertTenantPatientVital({ tenantId, patientId, data })
        → logAuditEvent({ event_type: 'data_write', action: 'create_vital', ... })
        → return inserted vital
    → onSuccess: invalidate patientKeys.record(id); toast.success("Vitals recorded")
    → onError: rollback optimistic, toast.error (safe message)
  → Dialog closes
```

---

## 6. Backend changes

### 6.1 New table: `patient_medications`

New migration: `supabase/migrations/YYYYMMDDHHMMSS_patient_medications.sql`

```sql
CREATE TABLE IF NOT EXISTS patient_medications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  prescribed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  name TEXT NOT NULL,
  generic_name TEXT,
  dosage TEXT,              -- e.g. "500mg"
  frequency TEXT,           -- e.g. "Twice daily"
  route TEXT,               -- e.g. "Oral"
  duration_days INTEGER,    -- e.g. 7, NULL = ongoing
  status TEXT NOT NULL DEFAULT 'active',  -- active | completed | discontinued
  instructions TEXT,
  prescribed_by UUID,
  prescriber_name TEXT,
  created_by UUID,
  updated_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_patient_medications_tenant_patient_prescribed
  ON patient_medications(tenant_id, patient_id, prescribed_at DESC);

ALTER TABLE patient_medications ENABLE ROW LEVEL SECURITY;

CREATE POLICY IF NOT EXISTS patient_medications_tenant_isolation
  ON patient_medications
  USING (tenant_id = current_setting('app.current_tenant')::UUID);
```

### 6.2 Schema deltas to data-layer contracts

Add to `packages/data-layer/src/contracts/patients.ts`:

```ts
export const PatientMedicationSchema = v.object({
  id: UuidSchema,
  prescribedAt: v.string(),
  name: v.string(),
  genericName: OptionalNullableTextSchema,
  dosage: OptionalNullableTextSchema,
  frequency: OptionalNullableTextSchema,
  route: OptionalNullableTextSchema,
  durationDays: v.optional(v.nullable(v.number())),
  status: v.string(),
  instructions: OptionalNullableTextSchema,
  prescriberName: OptionalNullableTextSchema,
})

export const CreatePatientVitalInputSchema = v.object({
  patientId: UuidSchema,
  temperatureC: v.optional(v.number()),
  pulseBpm: v.optional(v.number()),
  systolicBp: v.optional(v.number()),
  diastolicBp: v.optional(v.number()),
  oxygenSaturationPct: v.optional(v.number()),
  respiratoryRateBpm: v.optional(v.number()),
  notes: v.optional(v.string()),
})

export const CreatePatientClinicalNoteInputSchema = v.object({
  patientId: UuidSchema,
  noteType: v.picklist(['progress', 'assessment', 'plan', 'consult', 'discharge']),
  title: v.pipe(v.string(), v.minLength(1), v.maxLength(200)),
  body: v.pipe(v.string(), v.minLength(1)),
})

export const CreatePatientDiagnosisInputSchema = v.object({
  patientId: UuidSchema,
  label: v.pipe(v.string(), v.minLength(1), v.maxLength(200)),
  code: v.optional(v.string()),
  system: v.optional(v.picklist(['ICD-10', 'ICD-11', 'SNOMED'])),
  status: v.optional(v.picklist(['active', 'resolved', 'inactive'])),
  notes: v.optional(v.string()),
})

export const CreatePatientMedicationInputSchema = v.object({
  patientId: UuidSchema,
  name: v.pipe(v.string(), v.minLength(1)),
  dosage: v.optional(v.string()),
  frequency: v.optional(v.string()),
  route: v.optional(v.picklist(['Oral', 'IV', 'IM', 'Subcutaneous', 'Topical', 'Inhaled'])),
  durationDays: v.optional(v.number()),
  instructions: v.optional(v.string()),
})
```

Plus the mutation result schemas (echoing the entity shape after insert).

Add `PatientMedicationsListResult` to `runtime/types.ts` and extend `DataLayerRuntime.patients` with:

```ts
listMedications: (patientId: string) => Promise<{ medications: PatientMedication[]; warning?: string }>
recordVital: (input: CreatePatientVitalInput) => Promise<PatientVital>
addClinicalNote: (input: CreatePatientClinicalNoteInput) => Promise<PatientClinicalNote>
addDiagnosis: (input: CreatePatientDiagnosisInput) => Promise<PatientDiagnosis>
prescribeMedication: (input: CreatePatientMedicationInput) => Promise<PatientMedication>
updatePatient: (input: UpdatePatientInput) => Promise<PatientDetail>
```

### 6.3 New server functions

In `apps/web-vite/app/lib/server-fns/patients.ts`, add (mirroring existing `createPatientServerFn` pattern):

- `listPatientMedicationsServerFn` (GET) — `patient.read` authz
- `recordPatientVitalServerFn` (POST) — `patient.write.vital` authz, audit `data_write`/`create_vital`
- `addPatientClinicalNoteServerFn` (POST) — `patient.write.note` authz, audit
- `addPatientDiagnosisServerFn` (POST) — `patient.write.diagnosis` authz, audit
- `prescribeMedicationServerFn` (POST) — `patient.write.medication` authz, audit
- `updatePatientServerFn` (POST) — `patient.write` authz, audit `data_update`

Each enforces:
1. `jwtInterceptorMiddleware + tenantFunctionMiddleware`
2. `checkAuthorization` resource-level on patient id
3. Insert/update via service-role Supabase client with explicit `tenant_id`
4. `logAuditEvent` entry with `patient_id`, `resource_id`, `data_categories`
5. Returns parsed entity

### 6.4 Server data helpers

In `apps/web-vite/app/lib/server/patients-data.ts`, add:

- `fetchTenantPatientMedications({ tenantId, patientId })`
- `insertTenantPatientVital({ tenantId, patientId, data, actorUserId })`
- `insertTenantPatientClinicalNote({ tenantId, patientId, data, actorUserId, authorName })`
- `insertTenantPatientDiagnosis({ tenantId, patientId, data, actorUserId })`
- `insertTenantPatientMedication({ tenantId, patientId, data, actorUserId, prescriberName })`
- `updateTenantPatient({ tenantId, patientId, data, actorUserId })`

All use service-role client, set `tenant_id` explicitly, `created_by`/`updated_by` from actor.

---

## 7. Seed data for `connect@khanect.com`

Goal: when a doctor opens this patient, every tab has realistic content.

**Migration file:** `supabase/migrations/YYYYMMDDHHMMSS_seed_connect_khanect_clinical_record.sql`

Keep idempotent with `ON CONFLICT DO NOTHING` or WHERE clauses so it can re-run safely.

### 7.1 Discover patient id at migration time

```sql
DO $$
DECLARE
  v_patient_id UUID;
  v_tenant_id UUID;
BEGIN
  SELECT id, tenant_id INTO v_patient_id, v_tenant_id
  FROM patients WHERE email = 'connect@khanect.com' LIMIT 1;

  IF v_patient_id IS NULL THEN
    RAISE NOTICE 'connect@khanect.com patient not found — skipping seed';
    RETURN;
  END IF;

  -- … inserts below, parameterized by v_patient_id / v_tenant_id …
END $$;
```

### 7.2 Fill core demographics if missing

```sql
UPDATE patients SET
  first_name = COALESCE(NULLIF(first_name,''), 'Arjun'),
  last_name  = COALESCE(NULLIF(last_name,''), 'Reddy'),
  date_of_birth = COALESCE(date_of_birth, '1986-05-14'),
  gender = COALESCE(gender, 'male'),
  phone = COALESCE(phone, '+91 98765 12345'),
  blood_type = COALESCE(blood_type, 'O+'),
  allergies = COALESCE(allergies, 'Penicillin (severe), Peanuts (mild)'),
  medical_history = COALESCE(medical_history,
    'Hypertension (dx 2021); Type 2 Diabetes (dx 2023); Appendectomy 2010.'),
  city = COALESCE(city, 'Hyderabad'),
  state = COALESCE(state, 'Telangana'),
  country = COALESCE(country, 'India'),
  emergency_contact_name = COALESCE(emergency_contact_name, 'Priya Reddy'),
  emergency_contact_phone = COALESCE(emergency_contact_phone, '+91 98765 67890'),
  abha_number = COALESCE(abha_number, '14-2345-6789-0123')
WHERE id = v_patient_id;
```

### 7.3 Seed vitals (last 10 readings, weekly)

Insert 10 readings regressing from `now()` back 10 weeks, with realistic variation:

- pulse: 72–88 bpm (one spike to 102 at week -3)
- systolic: 128–148 (trending down)
- diastolic: 82–96
- SpO2: 96.5–99.0%
- temp: 36.6–37.2 °C
- RR: 14–18

### 7.4 Seed diagnoses

- Hypertension (ICD-10: I10, status=active, recorded 2021-03-12)
- Type 2 Diabetes Mellitus (ICD-10: E11.9, status=active, recorded 2023-06-18)
- Seasonal allergic rhinitis (ICD-10: J30.1, status=resolved, recorded 2024-11-05)

### 7.5 Seed medications (new `patient_medications` table)

- Metformin 500mg, Twice daily, Oral, ongoing, status=active
- Amlodipine 5mg, Once daily, Oral, ongoing, status=active
- Atorvastatin 10mg, Once at night, Oral, 90 days, status=active

### 7.6 Seed clinical notes (last 5)

Mix of SOAP note types (progress, assessment, plan) across the last 8 weeks, each with 2–4 paragraphs of realistic content referencing the other seeded data.

### 7.7 Seed lab results

- HbA1c 7.1% (ref 4.0–5.6, interpretation: elevated) — 2 weeks ago
- Fasting glucose 142 mg/dL (ref 70–99, elevated) — 2 weeks ago
- LDL 138 mg/dL, HDL 42 — 4 weeks ago
- CBC panel normal — 6 weeks ago

### 7.8 Seed imaging

- Chest X-ray PA view — 3 months ago — status=available — reportSummary: "No acute cardiopulmonary findings."

### 7.9 Seed appointments

- Upcoming (next 3 days): Follow-up consultation, status=scheduled
- Past (1 month ago): Initial consultation, status=completed
- Past (2 months ago): Diabetes review, status=completed

### 7.10 Seed ABDM link

Insert row into `abdm_abha_records` with `status='LINKED'`, `abha_number` matching patient, `kyc_status='VERIFIED'`.

Insert row into `abdm_consent_artifacts` with `status='GRANTED'`.

### 7.11 Seed tasks

- "Review HbA1c and adjust Metformin" (pending, priority=medium, due tomorrow)
- "Schedule ophthalmology referral" (pending, priority=low, due next week)
- "Patient education: diabetes self-monitoring" (completed)

---

## 8. Execution tasks

Track the checklist with GSD or simple `[x]` in this file. Execute **Track A first, then B–E can parallelize.** Commit after each task (conventional commit with scope `provider`).

### Track A — foundation (blocks all others)

- [ ] **A1.** Create migration `YYYYMMDDHHMMSS_patient_medications.sql` per §6.1. Run locally: `pnpm supabase db reset` (or apply via CI).
- [ ] **A2.** Extend `packages/data-layer/src/contracts/patients.ts` with new schemas per §6.2. Export types.
- [ ] **A3.** Extend `DataLayerRuntime.patients` interface per §6.2.
- [ ] **A4.** Add `patientMedicationsListQueryOptions` + `patientMedicationsKeys` to `packages/data-layer/src/patients/query-options.ts` + `query/keys.ts`.
- [ ] **A5.** Add mutation hooks (`useRecordVitalMutation`, etc.) to `packages/data-layer/src/patients/hooks.ts` with standard `onMutate`/`onError`/`onSettled` pattern that invalidates `patientKeys.record(patientId)`.
- [ ] **A6.** Add server data helpers (inserts + update) in `apps/web-vite/app/lib/server/patients-data.ts` per §6.4. Tests: `patients-data.test.ts` gets new cases (mock Supabase client or integration against local DB if available).
- [ ] **A7.** Add server functions per §6.3 with audit logging and authz.
- [ ] **A8.** Wire new methods into the web runtime (`apps/web-vite/app/lib/data-layer/runtime.ts`).
- [ ] **A9.** Verify: `pnpm --filter @khanect/web-vite run typecheck`, `pnpm --filter @khanect/data-layer run test`.

### Track B — seed data

- [ ] **B1.** Create `YYYYMMDDHHMMSS_seed_connect_khanect_clinical_record.sql` per §7. Idempotent.
- [ ] **B2.** Apply migration locally. Verify via `psql`: each of vitals, diagnoses, medications, clinical_notes, lab_results, imaging_studies, appointments, abdm rows has ≥1 row for the patient.
- [ ] **B3.** Open `/provider/patients/:id` in the current codebase — confirm the old page now shows real data (proves seed works before we rewrite the UI).

### Track C — workspace skeleton (UI layout)

- [ ] **C1.** Create `PatientWorkspace.tsx` with the 3-column layout per §4.1 and a placeholder for each slot.
- [ ] **C2.** Create `PatientIdentityRail.tsx` with avatar, name, DOB+age, ABHA, phone/email, allergies chip, active Dx list, care team (care team stub: "Dr. {current user}" for now).
- [ ] **C3.** Create `PatientQuickActions.tsx` with 7 action buttons (all disabled initially — wired in Track D).
- [ ] **C4.** Create `PatientBreadcrumb.tsx` + top bar with Cmd+K button.
- [ ] **C5.** Create `PatientAllergyBanner.tsx` — shows only if `patient.allergies` non-empty, pulses once on mount.
- [ ] **C6.** Create `PatientTimelineFeed.tsx` — last 6 mixed events (sort by timestamp across vitals/notes/diagnoses/appointments).
- [ ] **C7.** Swap the lazy route to render `<PatientWorkspace record={record} />` instead of `<PatientRecordPageContent />`.
- [ ] **C8.** Verify: visually inspect at `/provider/patients/:id` — all 3 columns render with real seeded data.

### Track D — tabs + mutations (the meat)

- [ ] **D1.** `SummaryTab.tsx` — KPI cards (reuse existing `MetricCard` pattern), vitals trend chart (reuse recharts config), upcoming appts, recent notes. Entrance stagger animation.
- [ ] **D2.** `ClinicalTab.tsx` — active problems list, medications list (needs loader update to prefetch medications), allergies, past diagnoses accordion.
- [ ] **D3.** `VitalsTab.tsx` — history table, 3 charts (pulse, BP dual-line, SpO2).
- [ ] **D4.** `NotesTab.tsx` — filter pills, expandable note cards, author badges.
- [ ] **D5.** `VisitsOrdersTab.tsx` — appointments + labs + imaging combined.
- [ ] **D6.** `RecordVitalsDialog.tsx` — TanStack Form + valibot, optimistic update on submit.
- [ ] **D7.** `NewClinicalNoteDialog.tsx` — same pattern, noteType select.
- [ ] **D8.** `AddDiagnosisDialog.tsx` — ICD code input + system select.
- [ ] **D9.** `PrescribeMedicationDialog.tsx`.
- [ ] **D10.** `UploadDocumentDialog.tsx` — uses existing documents upload path if available; else simple metadata-only insert.
- [ ] **D11.** `EditPatientDialog.tsx` — demographics form.
- [ ] **D12.** `NewAppointmentDialog.tsx` — wires to existing appointment creation path.
- [ ] **D13.** Wire each dialog's mutation to the matching hook. Optimistic update where appropriate (vitals, notes, diagnoses, medications).
- [ ] **D14.** Add toast (sonner) success + error messages using SafeMessage pattern.

### Track E — polish (can be last)

- [ ] **E1.** `PatientCommandPalette.tsx` — shadcn Command in a Dialog, keyboard `Cmd+K`.
- [ ] **E2.** `useKeyboardShortcuts.ts` — `g s/c/v/n/o`, `n`, `v`, `?`.
- [ ] **E3.** Motion: apply entrance stagger to identity rail + tab content on first mount and on tab change.
- [ ] **E4.** Motion: apply KPI card hover lift, modal slide, toast slide per §4.3.
- [ ] **E5.** Reduced-motion audit: every animated element wrapped in `motion-reduce:` utility or media query.
- [ ] **E6.** A11y audit: axe-core run on the detail page (`pnpm --filter @khanect/web-vite exec playwright test` with axe plugin if e2e specs are added; otherwise manual with Lighthouse/axe DevTools).
- [ ] **E7.** Error boundary wrapping the workspace (use existing `RouteErrorCard`).
- [ ] **E8.** Empty states with shadcn `Empty` for every tab when a section has no data (even after seed — e.g., filter with no match).

### Track F — tests + verification

- [ ] **F1.** `PatientWorkspace.test.tsx` — renders all 3 columns, switches tabs, respects no-allergies case.
- [ ] **F2.** `RecordVitalsDialog.test.tsx` — submits valid input, shows error on invalid, closes on success.
- [ ] **F3.** `NewClinicalNoteDialog.test.tsx` — SOAP note submission.
- [ ] **F4.** `command-palette.test.tsx` — opens on Cmd+K, navigates to tab, triggers action.
- [ ] **F5.** Data-layer contracts test: parse round-trip for new schemas.
- [ ] **F6.** Anti-regression: `scripts/check-migrated-stack-validators.mjs` still passes (new server fns use valibot, not Zod).
- [ ] **F7.** Verify end-to-end manually: `pnpm nx run web-vite:dev`, log in as provider, navigate to connect@khanect.com, exercise each action.

---

## 9. Verification gate (must all pass before claiming done)

```bash
pnpm --filter @khanect/web-vite run lint
pnpm --filter @khanect/web-vite run typecheck
pnpm --filter @khanect/web-vite exec vp test --run
pnpm --filter @khanect/data-layer run test
pnpm --filter @khanect/web-vite run build
node scripts/check-migrated-stack-validators.mjs   # no Zod in migrated stack
```

Manual verification:
- [ ] Log in as provider, open `/provider/patients`, click patient
- [ ] All 3 columns render, no empty states for seeded patient
- [ ] Each of the 5 tabs displays content
- [ ] Click "Record vitals" → dialog opens → submit → row appears optimistically → toast → persists after refresh
- [ ] Repeat for: new note, add diagnosis, prescribe, edit patient, upload doc, new appointment
- [ ] `Cmd+K` opens palette, navigation works, actions trigger
- [ ] `g n` jumps to Notes, `n` opens new-note dialog
- [ ] OS-level "reduce motion" → all animations become instant/minimal
- [ ] Resize to tablet → layout collapses cleanly
- [ ] Resize to mobile → tabs scroll, identity as top card, quick actions as bottom sheet
- [ ] Audit log shows entries for each write (check `supabase` → `audit_logs` table)
- [ ] Error in mutation → toast with safe message, optimistic update rolls back

---

## 10. Acceptance criteria

1. **Functional:** All 7 primary doctor actions (record vitals, new note, add diagnosis, prescribe, upload doc, edit patient, new appointment) work end-to-end with real DB persistence and audit logging.
2. **Content:** Seeded `connect@khanect.com` patient shows realistic content on every tab with no empty states.
3. **Performance:** Page TTI on dev build under 1.5s on localhost; tab switch under 200ms perceived.
4. **Accessibility:** No axe-core critical or serious violations. All interactions keyboard-navigable.
5. **Motion:** Every animation has a `prefers-reduced-motion` fallback.
6. **Tests:** Track F checklist complete, all green.
7. **Verification gate:** All 6 gate commands pass.
8. **Commit hygiene:** Each task commits atomically with `feat(provider):` / `fix(provider):` / `test(provider):` scope.

---

## 11. Open decisions (flag during execution)

These are judgments made in this plan without clarification — revisit if blockers arise:

- **D1. Tab count at 5** (Summary / Clinical / Vitals / Notes / Visits & Orders). If user feedback asks for fewer, collapse Notes into Clinical.
- **D2. No voice dictation.** Leaves a disabled "Dictate" button stub in `NewClinicalNoteDialog` for future LiveKit integration.
- **D3. `patient_medications` table is new.** If the backend Go service already has a meds concept (check `services/backend/patients/patient.go`), align naming before creating the table.
- **D4. Optimistic updates for vitals/notes/diagnoses/meds**, not for patient demographic edits (too much cross-cutting cache).
- **D5. Command palette scope is in-record only.** Cross-patient search (type a name) is out of scope for this phase.
- **D6. Timeline feed on right column is read-only.** Clicking an item scrolls to its tab but doesn't open a detail view (future).
- **D7. Care team** display is stubbed as "Dr. {current user name}" pulled from auth context. A real care-team table is a future phase.
- **D8. ABDM status display** is enhanced but no new ABDM flows (link/unlink) are added here — existing ABDM module handles that.

---

## 12. Risks & mitigations

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Seed migration fails because `connect@khanect.com` patient row doesn't exist yet | Medium | High (no test data) | Seed idempotently skips with NOTICE if patient missing; add a pre-seed that creates patient row if absent |
| Optimistic updates desync with server-returned IDs | Low | Medium | Use UUID v4 client-side, accept server overwrite on success |
| New `patient_medications` table conflicts with Go backend expectations | Medium | High | Check `services/backend/patients/` for existing med model before A1 |
| Mutation authz denies writes because `patient.write.*` actions aren't in the OpenFGA model | Medium | High | OpenFGA is in allow-all fallback (per CLAUDE.md) — safe short-term; when enforcement enabled, add actions to `config/openfga/authorization-model.fga` |
| Seed exceeds RLS and inserts fail | Low | High | Migration runs as service role — RLS not applied; verify |
| Token/context limits during execution | High | Medium | This plan is split into 6 tracks; execute in separate sessions of ≤ 2 tracks each |
| Flaky e2e tests due to timing | Medium | Low | Use `findBy*` + userEvent with proper waits; no arbitrary sleeps |

---

## 13. Follow-up ideas (out of scope)

- Voice-dictated SOAP notes via LiveKit agent
- Real-time collaborator cursors (Supabase Realtime)
- AI-assisted differential diagnosis suggestions (hook into Genkit agent)
- Patient portal view (read-only mirror for patient mobile app)
- FHIR R4 bundle export for ABDM upload
- Printable record (PDF via server-side render)
- Trending/anomaly detection on vitals
- E-prescribing integration with Indian pharmacy networks
