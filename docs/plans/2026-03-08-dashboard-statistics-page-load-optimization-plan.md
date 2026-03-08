# Dashboard and Statistics Page-Load Optimization Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Reduce first-load client work on the dashboard and statistics routes by moving route shells back to server components and restricting hydration to the interactive surfaces that actually need it.

**Architecture:** The statistics route will read typed search params in a server page, render only the active tab, and delegate URL updates to a small client controls component. The dashboard route will become a server page that mounts a dedicated client island for tenant-context usage and patient-selection state, avoiding a top-level client page for the entire route.

**Tech Stack:** Next.js App Router, React 19, TypeScript, Vitest, Tailwind CSS, Recharts, Next dynamic imports

---

### Task 1: Add typed statistics route-state parsing

**Files:**
- Create: `apps/web/src/features/statistics/lib/statistics-route-state.ts`
- Create: `apps/web/src/features/statistics/lib/statistics-route-state.test.ts`

**Step 1: Write the failing test**

Cover:
- missing params fall back to `overview`, `30d`, `all`
- invalid `tab` falls back to `overview`
- invalid `range` falls back to `30d`
- empty `department` falls back to `all`
- valid values are preserved

**Step 2: Run test to verify it fails**

Run:

```bash
pnpm --dir apps/web exec vitest run src/features/statistics/lib/statistics-route-state.test.ts
```

Expected: FAIL because the route-state utility does not exist yet.

**Step 3: Write minimal implementation**

Implement:
- a `StatisticsTabKey` union
- a `StatisticsDateRangeKey` union
- a `StatisticsRouteState` type
- a `parseStatisticsRouteState(searchParams)` helper with safe defaults

Keep it pure and framework-light so it is easy to test.

**Step 4: Run test to verify it passes**

Run:

```bash
pnpm --dir apps/web exec vitest run src/features/statistics/lib/statistics-route-state.test.ts
```

Expected: PASS

**Step 5: Commit**

```bash
git add apps/web/src/features/statistics/lib/statistics-route-state.ts apps/web/src/features/statistics/lib/statistics-route-state.test.ts
git commit -m "test: add statistics route state parser"
```

### Task 2: Refactor statistics controls into a narrow client controller

**Files:**
- Create: `apps/web/src/features/statistics/components/StatisticsControls.tsx`
- Modify: `apps/web/src/features/statistics/components/StatisticsHeader.tsx`
- Modify: `apps/web/src/features/statistics/components/StatisticsTabs.tsx`

**Step 1: Write the failing test**

Add a focused component test that asserts:
- clicking a tab requests the expected next state
- changing the date range requests the expected next state
- changing the department requests the expected next state

If routing is awkward to mock, test a pure `buildStatisticsSearchParams()` helper extracted into the same module.

**Step 2: Run test to verify it fails**

Run:

```bash
pnpm --dir apps/web exec vitest run src/features/statistics/components/StatisticsControls.test.tsx
```

Expected: FAIL because the controller or helper does not exist yet.

**Step 3: Write minimal implementation**

Create `StatisticsControls.tsx` that:
- is the only client controller for statistics route state
- reads the current state from props
- updates the URL with `useRouter()` and `useSearchParams()`
- renders `StatisticsHeader` and `StatisticsTabs`

Keep `StatisticsHeader` and `StatisticsTabs` presentational. Do not let them own route state.

**Step 4: Run test to verify it passes**

Run:

```bash
pnpm --dir apps/web exec vitest run src/features/statistics/components/StatisticsControls.test.tsx
```

Expected: PASS

**Step 5: Commit**

```bash
git add apps/web/src/features/statistics/components/StatisticsControls.tsx apps/web/src/features/statistics/components/StatisticsHeader.tsx apps/web/src/features/statistics/components/StatisticsTabs.tsx apps/web/src/features/statistics/components/StatisticsControls.test.tsx
git commit -m "refactor: isolate statistics route controls"
```

### Task 3: Convert the statistics page to a server shell and split active tab loading

**Files:**
- Modify: `apps/web/src/app/(dashboard)/statistics/page.tsx`
- Create: `apps/web/src/features/statistics/components/StatisticsActiveTab.tsx`
- Create if needed: `apps/web/src/features/statistics/components/ChartCardSkeleton.tsx`
- Modify as needed:
  - `apps/web/src/features/statistics/components/overview/OverviewTab.tsx`
  - `apps/web/src/features/statistics/components/operations/OperationsTab.tsx`
  - `apps/web/src/features/statistics/components/financial/FinancialTab.tsx`
  - `apps/web/src/features/statistics/components/clinical/ClinicalTab.tsx`

**Step 1: Write the failing test**

Add a focused test around the active-tab renderer that proves:
- only the requested tab key is selected
- an invalid key falls back to overview

Prefer testing a pure mapping helper if the server page itself is inconvenient to test directly.

**Step 2: Run test to verify it fails**

Run:

```bash
pnpm --dir apps/web exec vitest run src/features/statistics/components/StatisticsActiveTab.test.tsx
```

Expected: FAIL because the active-tab renderer does not exist yet.

**Step 3: Write minimal implementation**

Change the page to:
- remove `'use client'`
- accept `searchParams`
- parse route state with `parseStatisticsRouteState`
- render `StatisticsControls`
- render `StatisticsActiveTab`

Inside `StatisticsActiveTab`:
- render only the active tab
- use `next/dynamic` only where it materially defers heavy chart bundles
- keep fallbacks visually aligned with existing card sizes

Avoid a full rewrite of every chart component. Split the route entry and the heavy panels first.

**Step 4: Run tests and build to verify it passes**

Run:

```bash
pnpm --dir apps/web exec vitest run src/features/statistics/components/StatisticsActiveTab.test.tsx src/features/statistics/lib/statistics-route-state.test.ts src/features/statistics/components/StatisticsControls.test.tsx
pnpm --dir apps/web run typecheck
```

Expected: PASS

**Step 5: Commit**

```bash
git add apps/web/src/app/(dashboard)/statistics/page.tsx apps/web/src/features/statistics/components/StatisticsActiveTab.tsx apps/web/src/features/statistics/components apps/web/src/features/statistics/lib
git commit -m "refactor: server-render statistics route shell"
```

### Task 4: Convert the dashboard page to a server shell with one client island

**Files:**
- Modify: `apps/web/src/app/(dashboard)/dashboard/page.tsx`
- Create: `apps/web/src/features/dashboard/components/DashboardPageClient.tsx`
- Modify as needed:
  - `apps/web/src/features/dashboard/components/index.ts`
  - `apps/web/src/features/dashboard/components/GreetingHeader.tsx`

**Step 1: Write the failing test**

Add a focused component test for the new client island that verifies:
- the selected patient defaults correctly
- changing the selected patient updates the visit detail pane

Do not try to test the server page directly if the behavior lives in the client island.

**Step 2: Run test to verify it fails**

Run:

```bash
pnpm --dir apps/web exec vitest run src/features/dashboard/components/DashboardPageClient.test.tsx
```

Expected: FAIL because the client island does not exist yet.

**Step 3: Write minimal implementation**

Move into `DashboardPageClient.tsx`:
- `useTenant()`
- the selected patient `useState`
- the loading guard
- the current patient list and visit details composition
- the super-admin badge

Make the route page a server component that renders the client island and preserves the existing layout contract.

**Step 4: Run test and type-check to verify it passes**

Run:

```bash
pnpm --dir apps/web exec vitest run src/features/dashboard/components/DashboardPageClient.test.tsx
pnpm --dir apps/web run typecheck
```

Expected: PASS

**Step 5: Commit**

```bash
git add apps/web/src/app/(dashboard)/dashboard/page.tsx apps/web/src/features/dashboard/components/DashboardPageClient.tsx apps/web/src/features/dashboard/components/index.ts apps/web/src/features/dashboard/components/GreetingHeader.tsx apps/web/src/features/dashboard/components/DashboardPageClient.test.tsx
git commit -m "refactor: server-render dashboard route shell"
```

### Task 5: Verify the optimization end to end

**Files:**
- Modify if needed: touched dashboard and statistics files
- Modify if needed: `docs/plans/2026-03-08-dashboard-statistics-page-load-optimization-design.md`
- Modify if needed: `docs/plans/2026-03-08-dashboard-statistics-page-load-optimization-plan.md`

**Step 1: Run focused tests**

Run:

```bash
pnpm --dir apps/web exec vitest run src/features/statistics/lib/statistics-route-state.test.ts src/features/statistics/components/StatisticsControls.test.tsx src/features/statistics/components/StatisticsActiveTab.test.tsx src/features/dashboard/components/DashboardPageClient.test.tsx
```

Expected: PASS

**Step 2: Run web type-check**

Run:

```bash
pnpm --dir apps/web run typecheck
```

Expected: PASS

**Step 3: Run production build**

Run:

```bash
pnpm --dir apps/web run build
```

Expected: PASS with no new route compilation failures.

**Step 4: Manual review**

Confirm:
- `/statistics` loads with the overview tab by default
- changing statistics tab, range, and department updates the URL
- reloading a statistics URL preserves the selected view
- `/dashboard` still shows the greeting, patient list, visit details, and super-admin badge

**Step 5: Commit**

```bash
git add apps/web/src/app/(dashboard)/dashboard/page.tsx apps/web/src/app/(dashboard)/statistics/page.tsx apps/web/src/features/dashboard/components apps/web/src/features/statistics/components apps/web/src/features/statistics/lib docs/plans/2026-03-08-dashboard-statistics-page-load-optimization-design.md docs/plans/2026-03-08-dashboard-statistics-page-load-optimization-plan.md
git commit -m "refactor: optimize dashboard and statistics route loading"
```
