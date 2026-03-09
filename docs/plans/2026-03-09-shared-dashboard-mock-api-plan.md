# Shared Dashboard Mock API Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Move shared dashboard mock data behind a typed tRPC source so the dashboard UI reads from a server boundary instead of fixture arrays.

**Architecture:** Add a dashboard contract and service in the feature layer, expose it through a new `dashboard.controlTower` tRPC query, and refactor the existing client hook to call that query while preserving the preview-state UX used by the admin dashboard.

**Tech Stack:** Next.js App Router, React 19, TypeScript, tRPC, Zod, Vitest, Testing Library

---

### Task 1: Add failing tests for the new data boundary

**Files:**
- Create: `apps/web/src/features/dashboard/lib/dashboard-control-tower.test.ts`
- Modify: `apps/web/src/features/dashboard/hooks/useDashboardControlTowerData.test.ts`

**Step 1: Write the failing test**

- Add a service test that expects a typed control-tower payload with:
  - 4 metrics
  - 4 attention items
  - 6 action cards
  - 3 summary cards
  - 6 shared shortcuts
  - 4 provider shortcuts
- Refactor the hook test so default behavior expects:
  - initial `loading`
  - later `ready`
  - data loaded through the tRPC client

**Step 2: Run test to verify it fails**

Run:

```bash
pnpm --dir apps/web exec vitest run src/features/dashboard/lib/dashboard-control-tower.test.ts src/features/dashboard/hooks/useDashboardControlTowerData.test.ts
```

Expected:
- FAIL because the dashboard service module and async hook behavior do not exist yet.

### Task 2: Implement the dashboard contract and service

**Files:**
- Create: `apps/web/src/features/dashboard/lib/dashboard-control-tower.ts`

**Step 1: Write minimal implementation**

- Define Zod schemas and exported types for the dashboard payload.
- Export a `getDashboardControlTowerData()` function that returns the typed mock payload using the current fixture source.

**Step 2: Run targeted tests**

Run:

```bash
pnpm --dir apps/web exec vitest run src/features/dashboard/lib/dashboard-control-tower.test.ts
```

Expected:
- PASS

### Task 3: Expose the service through tRPC

**Files:**
- Create: `apps/web/src/server/trpc/routers/dashboard.ts`
- Modify: `apps/web/src/server/trpc/router.ts`

**Step 1: Write minimal implementation**

- Add a `dashboardRouter` with a `controlTower` query.
- Use a tenant-authenticated procedure consistent with dashboard access.
- Return the service payload directly.

**Step 2: Run targeted tests**

Run:

```bash
pnpm --dir apps/web exec vitest run src/features/dashboard/lib/dashboard-control-tower.test.ts
```

Expected:
- PASS with no regressions in contract shape.

### Task 4: Refactor the hook to use tRPC

**Files:**
- Modify: `apps/web/src/features/dashboard/hooks/useDashboardControlTowerData.ts`
- Modify: `apps/web/src/features/dashboard/hooks/useDashboardControlTowerData.test.ts`

**Step 1: Write minimal implementation**

- Replace direct fixture imports with a tRPC query call.
- Preserve forced preview modes:
  - `loading` returns loading state immediately
  - `empty` returns ready-like payload with empty metrics and attention items
  - `error` returns error state without client call
- Default behavior should:
  - start as `loading`
  - resolve to `ready` with server data

**Step 2: Run targeted tests**

Run:

```bash
pnpm --dir apps/web exec vitest run src/features/dashboard/hooks/useDashboardControlTowerData.test.ts src/features/dashboard/components/DashboardPageClient.test.tsx
```

Expected:
- PASS

### Task 5: Verify integration quality

**Files:**
- Modify only as needed from earlier tasks

**Step 1: Run verification**

Run:

```bash
pnpm --dir apps/web exec eslint src/features/dashboard/lib/dashboard-control-tower.ts src/features/dashboard/lib/dashboard-control-tower.test.ts src/features/dashboard/hooks/useDashboardControlTowerData.ts src/features/dashboard/hooks/useDashboardControlTowerData.test.ts src/server/trpc/routers/dashboard.ts src/server/trpc/router.ts
pnpm --dir apps/web run typecheck
pnpm --dir apps/web run build
```

Expected:
- All commands pass
