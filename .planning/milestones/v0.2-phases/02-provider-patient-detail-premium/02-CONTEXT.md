# Phase 02: Provider Patient Detail Premium — Context

**Gathered:** 2026-04-14
**Status:** Ready for planning
**Source:** PRD Express Path (PHASE.md)

---

<domain>
## Phase Boundary

Replace the static, read-only `PatientRecordPageContent.tsx` with a fully-functional clinical workspace (`PatientWorkspace`) for doctors at `/provider/patients/:id`. Delivers 5 tabs with real data, 7 write modals, a command palette, motion spec, keyboard shortcuts, accessibility, and full audit logging — all backed by real Supabase data for the seeded test patient `connect@khanect.com`.
</domain>

<decisions>
## Implementation Decisions

### Target route and patient
- Route: `_authenticated._provider.provider_.patients_.$id.lazy.tsx`
- Test patient: `connect@khanect.com` (only seeded patient) — all tabs must render non-empty for this patient
- `PatientRecordPageContent.tsx` is KEPT (admin route uses it) — do not delete

### Layout (desktop ≥ lg)
- 3-column: Identity Rail (sticky, 280px) | Main Content (flex-1, tabbed) | Quick Actions (sticky, 260px)
- Below lg: identity rail → top card; quick actions → bottom sheet trigger
- Below md: tabs → horizontally scrollable strip

### Identity Rail contents (locked)
- Avatar, full name, DOB + age, gender, ABHA chip, phone/email, allergies (red chip), active diagnoses (top 3 + n), care team

### Quick Actions panel contents (locked)
- New note, Record vitals, Add diagnosis, Prescribe, Upload doc, New appt, Start video (stub)
- Timeline feed (last 6 events, mixed types)

### 5 Tabs (locked order and names)
1. **Summary** — 4 KPI cards (latest pulse, latest BP, active Dx count, open tasks) + vitals area chart (last 8, recharts) + next 3 appointments + last 3 notes (collapsed) + allergy alert banner
2. **Clinical** — active problems with inline "Resolve" + medications list with "Add medication" CTA + allergies + past diagnoses (accordion)
3. **Vitals** — "Record vitals" primary button → modal; full history table (virtualized if >24 rows); 3 charts (pulse, BP dual-line, SpO2)
4. **Notes** — "New note" button → SOAP modal; timeline newest-first with filter pills (All / Progress / Assessment / Plan / Consult); own notes show "Edit" (24h window); past-24h → "Append addendum"
5. **Visits & Orders** — upcoming appointments table + past 10 + lab results timeline (read-only) + imaging (read-only)

### 7 Write Modals (locked)
1. `RecordVitalsDialog` — temp, pulse, BP sys/dia, SpO2, RR, notes; TanStack Form + Valibot
2. `NewClinicalNoteDialog` — SOAP: title, noteType select, body textarea
3. `AddDiagnosisDialog` — ICD code + label + status
4. `PrescribeMedicationDialog` — medication form
5. `UploadDocumentDialog` — file + type + notes
6. `EditPatientDialog` — demographics edit
7. `NewAppointmentDialog` — reuses existing appointment server fn

### Mutation data flow (locked pattern)
```
User action → Dialog (TanStack Form + Valibot) → useMutation → optimistic cache update
  → runtime.patients.method(input) → server fn → jwtInterceptorMiddleware → tenantFunctionMiddleware
  → checkAuthorization({ action, resource }) → insertHelper → logAuditEvent → return
→ onSuccess: invalidate query keys + toast.success
→ onError: rollback optimistic + toast.error (safe message)
```

### New DB table: `patient_medications` (locked schema)
```sql
CREATE TABLE IF NOT EXISTS patient_medications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  prescribed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  name TEXT NOT NULL,
  generic_name TEXT,
  dosage TEXT,
  frequency TEXT,
  route TEXT,
  duration_days INTEGER,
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
  ON patient_medications USING (tenant_id = current_setting('app.current_tenant')::UUID);
```

### New Valibot schemas (locked names)
- `PatientMedicationSchema`
- `CreatePatientVitalInputSchema`
- `CreatePatientClinicalNoteInputSchema`
- `CreatePatientDiagnosisInputSchema`
- `CreatePatientMedicationInputSchema`
- `UpdatePatientInputSchema` (widen existing)

### New mutation hooks (locked names)
- `useRecordVitalMutation`
- `useAddClinicalNoteMutation`
- `useAddDiagnosisMutation`
- `usePrescribeMedicationMutation`
- `useUpdatePatientMutation`

### Motion spec (locked — all respect `prefers-reduced-motion`)
| Element | Animation | Duration | Easing |
|---|---|---|---|
| Page entrance | stagger fade-in: rail → main → quick actions | 150ms / 50ms stagger | ease-out |
| Tab switch | opacity crossfade + 4px y-translate | 200ms | ease-out |
| KPI card hover | scale(1.01) + shadow elevation | 200ms | ease-out |
| Modal open | sheet slide from right 400px | 300ms | cubic-bezier(0.22, 1, 0.36, 1) |
| Toast | slide + fade from bottom-right | 300ms | ease-out |
| Skeleton → content | fade out skeleton, fade in data | 200ms | ease-in-out |
| Optimistic vital | row pulses emerald/10 until settled | 1000ms loop | ease-in-out |
| Allergy banner | pulse ring 1x on mount | 600ms | ease-in-out |
Implementation: CSS transitions + `tw-animate-css`. No new motion library. Entrance stagger via CSS custom properties + `animation-delay` on child indices.

### Command palette (`Cmd+K` / `Ctrl+K`) — locked sections
1. Navigate — jump to tab
2. Actions — New note / Record vitals / Add diagnosis / Prescribe / Upload document / New appointment
3. Search in record — fuzzy across note titles + diagnoses + medications (client-side)
4. Copy — patient ID / ABHA / phone / email
5. Back — back to patients list
Uses shadcn `Command` component.

### Keyboard shortcuts (locked)
- `Cmd/Ctrl+K` — command palette
- `g s/c/v/n/o` — go to tab
- `n` — new note (when not in input)
- `v` — record vitals
- `Escape` — close modal/palette
- `?` — shortcut help dialog
Implemented via `useKeyboardShortcuts` hook (no new dep).

### Accessibility (locked)
- All interactive elements: focus-visible rings
- Modals: focus trap (shadcn Dialog)
- Toasts: `role="status"` / `aria-live="polite"` (sonner)
- Charts: accessible data tables as `sr-only` siblings
- Color meaning: always paired with icon + text (never color alone)

### Seed data requirement
The test patient `connect@khanect.com` must have non-empty data for every tab — requires adding seed rows for vitals, clinical notes, diagnoses, medications, lab results. Add to migration or a separate seed file.

### Claude's Discretion
- Exact file structure within the workspace/ folder (can adjust if better)
- Number and grouping of PLAN.md waves/tasks
- Exact skeleton shapes and loading states
- Tab virtualization threshold (PHASE.md says >24 rows for vitals table)
- Whether to use a single large plan or split into frontend/backend/data-layer plans
- Test file organization and coverage depth
</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Architecture & Stack
- `CLAUDE.md` — project conventions, tech stack, auth flow, hard rules
- `.planning/codebase/ARCHITECTURE.md` — system architecture
- `.planning/codebase/CONVENTIONS.md` — coding conventions
- `.planning/codebase/STACK.md` — full stack details

### UI & Design System
- `docs/reference/components.md` — shadcn/ui component catalog
- `docs/reference/motion/` — motion spec and `prefers-reduced-motion` requirements
- `docs/reference/color-theme.md` — OKLCH semantic tokens
- `docs/reference/accessibility.md` — accessibility requirements
- `docs/reference/frontend-patterns.md` — TanStack Query, server fn, optimistic update patterns

### Existing patient code to extend
- `apps/web-vite/src/routes/_authenticated._provider.provider_.patients_.$id.lazy.tsx` — current route (swap workspace in)
- `apps/web-vite/src/components/patient/PatientRecordPageContent.tsx` — current component (keep, reference patterns)
- `apps/web-vite/src/lib/server-fns/patients.ts` — existing server fns (add 6 new mutations)
- `apps/web-vite/src/lib/server/patients-data.ts` — existing query helpers (add insert helpers)
- `packages/data-layer/src/contracts/patients.ts` — Valibot schemas (add new ones)
- `packages/data-layer/src/patients/hooks.ts` — TanStack Query hooks (add mutation hooks)
- `packages/data-layer/src/patients/query-options.ts` — query options (add medications list)
- `packages/data-layer/src/runtime/types.ts` — DataLayerRuntime interface (extend)

### Auth & Security
- `docs/auth/api-guide.md` — server fn auth pattern
- `docs/security/auth-configuration.md` — tenant isolation rules
- `apps/web-vite/app/lib/auth/role-capabilities.ts` — role capabilities

### Supabase migrations
- `supabase/migrations/` — existing migrations (new migration goes here)
</canonical_refs>

<specifics>
## Specific Implementation Details

### New file tree (from PHASE.md §5.1)
```
apps/web-vite/src/components/patient/
├── workspace/
│   ├── PatientWorkspace.tsx
│   ├── PatientIdentityRail.tsx
│   ├── PatientQuickActions.tsx
│   ├── PatientTimelineFeed.tsx
│   ├── PatientCommandPalette.tsx
│   ├── PatientAllergyBanner.tsx
│   ├── PatientBreadcrumb.tsx
│   └── useKeyboardShortcuts.ts
├── tabs/
│   ├── SummaryTab.tsx
│   ├── ClinicalTab.tsx
│   ├── VitalsTab.tsx
│   ├── NotesTab.tsx
│   └── VisitsOrdersTab.tsx
├── modals/
│   ├── RecordVitalsDialog.tsx
│   ├── NewClinicalNoteDialog.tsx
│   ├── AddDiagnosisDialog.tsx
│   ├── PrescribeMedicationDialog.tsx
│   ├── UploadDocumentDialog.tsx
│   ├── EditPatientDialog.tsx
│   └── NewAppointmentDialog.tsx
└── __tests__/
    ├── PatientWorkspace.test.tsx
    ├── RecordVitalsDialog.test.tsx
    ├── NewClinicalNoteDialog.test.tsx
    └── command-palette.test.tsx
```

### Recharts usage
- Existing recharts config already in deps — reuse `Chart` wrapper from `@khanect/ui`
- 3 vitals charts: pulse trend (area), BP trend (dual-line), SpO2 trend (area)
- Summary tab: combined area chart (pulse + SpO2 overlay, last 8 readings)
- All charts: enable built-in recharts animation (400ms, ease-out)

### Icons
- Phosphor only (`@phosphor-icons/react`) — no Lucide
- Use `createIcon()` factory in `app/components/icons/phosphor.tsx` if needed
</specifics>

<deferred>
## Deferred (Non-goals from PHASE.md)

- Voice dictation of notes — LiveKit stub button only, no capture
- Full PHR/FHIR export — ABDM linking UI improved but no FHIR resource generation
- Imaging DICOM viewer — list + preview fallback only
- Lab orders CPOE — labs view-only
- Multi-patient context switching inside detail page
- Real-time co-editing (no Supabase Realtime subscriptions)
- Admin patient detail page — kept as-is, separate route
</deferred>

---

*Phase: 02-provider-patient-detail-premium*
*Context gathered: 2026-04-14 via PRD Express Path (PHASE.md)*
