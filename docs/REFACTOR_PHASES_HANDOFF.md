# Refactor Phases Handoff

Last updated: 2026-02-16  
Project: `D:\Khanect OMNI`  
Scope: codebase structure refactor (routes, feature ownership, module boundaries)

---

## 1. Goal

Refactor the project into clearer feature boundaries with minimal route duplication and predictable ownership:

1. Thin route wrappers in `src/app`.
2. Shared page-content modules in `src/features/*/pages`.
3. Domain-owned components in `src/features/<domain>/components`.
4. Reduced cross-feature imports (especially from `dashboard` into other domains).

---

## 2. Current Status Snapshot

### Completed

1. Phase 1: route dedup + shared page modules.
2. Phase 2: physical patient component migration to `src/features/patients/components`.
3. Facilities widgets moved from `dashboard` feature to `facilities` feature.

### Remaining

1. Phase 2.1: remove remaining dependency on `src/features/dashboard/components/PatientList.tsx`.
2. Phase 3: tighten domain boundaries across all features.
3. Phase 4: cleanup and lint debt reduction on touched scope.

---

## 3. Preflight Checklist (Run Every Time You Resume)

1. Confirm branch and working tree:
```powershell
git status --short
git branch --show-current
```

2. Install dependencies:
```powershell
bun install
```

3. Run baseline checks:
```powershell
bun run build
bun run lint
```

4. If global lint has legacy errors, use targeted lint on touched files only:
```powershell
bun x eslint "src/features/**/*.ts" "src/features/**/*.tsx" "src/app/**/*.tsx"
```

5. For dynamic segment files on Windows PowerShell, use `-LiteralPath`:
```powershell
Get-Content -Raw -LiteralPath "src/app/(dashboard)/patients/[id]/page.tsx"
```

---

## 4. Phase Plan

## Phase 1 (Completed): Route Dedup + Shared Pages

### What this phase did

1. Extracted shared settings logic to:
   - `src/features/settings/pages/SettingsPageContent.tsx`
2. Extracted shared schedule logic to:
   - `src/features/schedule/pages/SchedulePageContent.tsx`
3. Extracted shared patient list/detail page content to:
   - `src/features/patients/pages/PatientsIndexPageContent.tsx`
   - `src/features/patients/pages/PatientDetailsPageContent.tsx`
4. Converted app routes to thin wrappers for dashboard/provider/fulfillment/facilities personas.
5. Removed nested `AppShell` wrapping in analytics route.
6. Fixed duplicate `TenantProvider` wrapping in fulfillment schedule route.

### Key files touched

1. `src/app/(dashboard)/settings/page.tsx`
2. `src/app/(provider)/provider/settings/page.tsx`
3. `src/app/(fulfillment)/fulfillment/settings/page.tsx`
4. `src/app/(facilities)/facilities/settings/page.tsx`
5. `src/app/(dashboard)/schedule/page.tsx`
6. `src/app/(provider)/provider/schedule/page.tsx`
7. `src/app/(fulfillment)/fulfillment/schedule/page.tsx`
8. `src/app/(dashboard)/patients/page.tsx`
9. `src/app/(provider)/provider/patients/page.tsx`
10. `src/app/(dashboard)/patients/[id]/page.tsx`
11. `src/app/(provider)/provider/patients/[id]/page.tsx`
12. `src/app/(dashboard)/analytics/page.tsx`

### Acceptance criteria

1. No duplicated settings/schedule/patient page logic in app routes.
2. Each route page mostly composes feature modules.
3. `bun run build` succeeds.

---

## Phase 2 (Completed): Physical Patients Migration

### What this phase did

1. Moved patient modules from:
   - `src/features/dashboard/components/patients/*`
2. To:
   - `src/features/patients/components/*`
3. Updated `src/features/patients/components/index.ts` to local exports.
4. Deleted old folder `src/features/dashboard/components/patients`.
5. Kept wrapper routes pointing to `src/features/patients/pages`.

### New patient structure

```text
src/features/patients/
  components/
    clinical/
    sidebar/
    visit/
    PatientHeader.tsx
    mock-data.ts
    index.ts
  pages/
    PatientsIndexPageContent.tsx
    PatientDetailsPageContent.tsx
    index.ts
  index.ts
```

### Acceptance criteria

1. No references remain to `features/dashboard/components/patients`.
2. Patient routes render correctly.
3. Build passes.

### Verify

```powershell
rg -n "features/dashboard/components/patients" src
bun run build
```

---

## Phase 2.1 (Next): Remove `PatientList` Dependency on Dashboard

Current coupling still exists:

1. `src/features/patients/components/index.ts` imports `patients` and `visitTypeConfig` from:
   - `src/features/dashboard/components/PatientList.tsx`
2. Dashboard and shared patient pages still rely on this source-of-truth.

### Objective

Move shared patient dataset/config/type exports into the patients feature so dashboard imports from patients, not the other way around.

### Detailed execution steps

1. Create new module:
   - `src/features/patients/data/patient-list.ts`
2. Move these exports from `src/features/dashboard/components/PatientList.tsx`:
   - `PriorityLevel`
   - `patients`
   - `priorityConfig`
   - `visitTypeConfig`
3. Update `src/features/dashboard/components/PatientList.tsx`:
   - Import those moved exports from `@/features/patients/data/patient-list`.
   - Keep only UI component logic in this file.
4. Update `src/features/patients/components/index.ts`:
   - Export from `@/features/patients/data/patient-list` instead of dashboard path.
5. Update any direct imports to old path:
```powershell
rg -n "dashboard/components/PatientList" src
```
6. Update dashboard exports if needed:
   - `src/features/dashboard/components/index.ts`
7. Run verification:
```powershell
bun x eslint "src/features/patients/**/*.ts" "src/features/patients/**/*.tsx" "src/features/dashboard/components/PatientList.tsx" "src/app/(dashboard)/dashboard/page.tsx"
bun run build
```

### Acceptance criteria

1. `src/features/patients/components/index.ts` has zero imports from `dashboard` feature.
2. `rg -n "dashboard/components/PatientList" src/features/patients` returns nothing.
3. Build succeeds.

---

## Phase 3: Domain Boundary Hardening

### Objective

Ensure feature ownership follows one-way boundaries and reduce accidental coupling.

### Rules

1. `src/app` can import from any feature.
2. Feature A should not import from Feature B unless explicitly shared by design.
3. Shared UI stays in:
   - `src/components/ui`
   - `src/components/shared`

### Audit commands

```powershell
rg -n "from '@/features/" src/features
rg -n "from '@/features/dashboard/" src/features
rg -n "from '@/features/patients/" src/features
rg -n "from '@/features/settings/" src/features
```

### Refactor strategy

1. If a module is used by 2+ features, move it to a neutral location:
   - `src/components/shared` for UI/presentation
   - `src/lib` for utility logic
   - `src/features/<domain>/data` for domain data
2. Keep pages in `src/features/*/pages`.
3. Keep route files in `src/app` thin and declarative.

### Acceptance criteria

1. No circular feature dependencies.
2. Cross-feature imports are intentional and documented.
3. Feature folders are internally coherent.

---

## Phase 4: Cleanup, Validation, and Documentation

### Cleanup tasks

1. Remove unused exports and dead files.
2. Remove obsolete comments mentioning old paths.
3. Normalize barrel exports in each feature root.

### Validation checklist

1. Build:
```powershell
bun run build
```

2. Lint touched scope:
```powershell
bun x eslint "src/features/**/*.ts" "src/features/**/*.tsx" "src/app/**/*.tsx"
```

3. Route smoke-test:
   - `/dashboard`
   - `/patients`
   - `/patients/[id]`
   - `/provider/patients`
   - `/provider/patients/[id]`
   - `/settings`
   - `/provider/settings`
   - `/fulfillment/settings`
   - `/facilities/settings`
   - `/schedule`
   - `/provider/schedule`
   - `/fulfillment/schedule`

4. Optional production parity:
```powershell
bun run build
bun run dev
```

### Documentation tasks

1. Update `AGENTS.md` phase status if scope changed.
2. Update `README.md` structure tree if folders changed.
3. Keep this file updated after each completed phase.

---

## 5. Suggested Commit Strategy

Use small reviewable commits:

1. `refactor(settings): extract shared SettingsPageContent and thin route wrappers`
2. `refactor(schedule): extract SchedulePageContent and remove duplicate provider wrapping`
3. `refactor(patients): centralize list/detail pages in features/patients/pages`
4. `refactor(facilities): move facilities widgets out of dashboard feature`
5. `refactor(patients): move patient component tree to features/patients/components`
6. `refactor(patients-data): move PatientList exports to features/patients/data` (Phase 2.1)

---

## 6. Rollback and Recovery

If a phase breaks multiple routes:

1. Revert only that phase commit:
```powershell
git revert <commit-hash>
```

2. If work is uncommitted, restore single files surgically:
```powershell
git checkout -- "path/to/file.tsx"
```

3. Re-run:
```powershell
bun run build
```

Avoid destructive resets on shared branches.

---

## 7. Quick Resume Commands

When you come back later:

```powershell
git status --short
rg -n "Phase 2.1|Phase 3|Phase 4" docs/REFACTOR_PHASES_HANDOFF.md
rg -n "dashboard/components/PatientList|features/dashboard/components/patients" src
bun run build
```

Then continue from the next unchecked phase.

