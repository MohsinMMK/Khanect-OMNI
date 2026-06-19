# Inpatient Chart Implementation Plan

> **Status: COMPLETE** (2026-06-19) — `InpatientOverviewCard` shipped with tests; registered in dashboard widget registry.

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Replace the admin dashboard's existing patient overview chart with a single inpatient-only chart card that approximates the supplied design reference.

**Architecture:** Extract the inpatient chart into a dedicated presentational component inside the web app, then render that component from the admin dashboard route. Keep route data fetching unchanged, but replace the old two-series Recharts chart with a one-series styled chart that owns its summary metric, striped fills, and value pills.

**Tech Stack:** React 19, TanStack Start, Recharts 3, Vitest, Testing Library

**Delivered:**
- `apps/web-vite/app/components/dashboard/InpatientOverviewCard.tsx`
- `apps/web-vite/app/components/dashboard/InpatientOverviewCard.test.tsx`
- Widget registration in `apps/web-vite/app/components/dashboard/widgets/registry.ts`

---

### Task 1: Add a failing component test

**Files:**
- Create: `apps/web-vite/app/components/dashboard/InpatientOverviewCard.test.tsx`

**Step 1: Write the failing test**

- Render the planned inpatient chart component with sample monthly data.
- Assert that the chart title, summary metric, caption, month labels, and value labels are visible.

**Step 2: Run test to verify it fails**

Run:
```bash
cd apps/web-vite
pnpm exec vp test --run app/components/dashboard/InpatientOverviewCard.test.tsx
```

Expected:
- FAIL because the component module does not exist yet.

### Task 2: Implement the inpatient chart component

**Files:**
- Create: `apps/web-vite/app/components/dashboard/InpatientOverviewCard.tsx`

**Step 1: Add the presentational component**

- Accept monthly inpatient data as props.
- Render a summary row with a large positive metric and support text.
- Render a Recharts bar chart with rounded bars, striped fills, and pill labels.

**Step 2: Re-run the component test**

Run:
```bash
cd apps/web-vite
pnpm exec vp test --run app/components/dashboard/InpatientOverviewCard.test.tsx
```

Expected:
- PASS.

### Task 3: Replace the old dashboard chart

**Files:**
- Modify: `apps/web-vite/app/routes/_authenticated._admin.dashboard.lazy.tsx`

**Step 1: Remove the old chart implementation**

- Delete the existing dual-series patient overview chart code and related chart-only state/imports.
- Keep the rest of the dashboard cards and data queries intact.

**Step 2: Render the new component**

- Map the existing monthly mock data to a single inpatient series and pass it to the new chart component.

### Task 4: Verify the web app checks for the changed surface

**Files:**
- No additional files.

**Step 1: Run focused verification**

Run:
```bash
cd apps/web-vite
pnpm run lint
pnpm run typecheck
pnpm exec vp test --run app/components/dashboard/InpatientOverviewCard.test.tsx
```

Expected:
- Lint passes.
- Typecheck passes.
- The new chart test passes.