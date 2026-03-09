# Shared Dashboard Mock Adapter Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Add a typed mock-backed dashboard adapter so the shared dashboard consumes one control-tower contract instead of importing fixture data directly.

**Architecture:** Keep fixtures as the temporary source of truth, but route them through a feature-side hook that owns preview-state mapping and returns one typed payload for the shared dashboard. The page and child components stay presentation-focused and receive data from the adapter boundary instead of from the fixture module.

**Tech Stack:** Next.js App Router, React 19, TypeScript, Vitest, Testing Library

---

### Task 1: Lock the adapter contract with a failing test

**Files:**
- Create: `apps/web/src/features/dashboard/hooks/useDashboardControlTowerData.test.ts`

**Step 1: Write the failing tests**

Cover:
- the `ready` state returns metrics, attention items, actions, and summaries
- `loading`, `empty`, and `error` preview states override the state while preserving the contract shape

**Step 2: Run test to verify it fails**

Run:

```bash
pnpm --dir apps/web exec vitest run src/features/dashboard/hooks/useDashboardControlTowerData.test.ts
```

Expected: FAIL because the hook does not exist yet.

### Task 2: Implement the adapter and refactor the page

**Files:**
- Create: `apps/web/src/features/dashboard/hooks/useDashboardControlTowerData.ts`
- Modify: `apps/web/src/features/dashboard/components/DashboardPageClient.tsx`
- Modify if needed: `apps/web/src/features/dashboard/components/dashboard-fixtures.ts`

**Step 1: Implement the typed hook**

Return:
- `state`
- `metrics`
- `attentionItems`
- `actionCards`
- `summaryCards`
- shared/provider shortcuts if needed by the page

**Step 2: Refactor the page to consume the hook**

Remove direct fixture imports from `DashboardPageClient.tsx` and read from the hook output instead.

**Step 3: Run the hook and page tests**

Run:

```bash
pnpm --dir apps/web exec vitest run src/features/dashboard/hooks/useDashboardControlTowerData.test.ts src/features/dashboard/components/DashboardPageClient.test.tsx
```

Expected: PASS.

### Task 3: Verify final behavior

**Files:**
- Modify if needed: changed dashboard hook/component files

**Step 1: Run targeted eslint**

```bash
pnpm --dir apps/web exec eslint src/features/dashboard/hooks/useDashboardControlTowerData.ts src/features/dashboard/hooks/useDashboardControlTowerData.test.ts src/features/dashboard/components/DashboardPageClient.tsx
```

Expected: PASS.

**Step 2: Run typecheck**

```bash
pnpm --dir apps/web run typecheck
```

Expected: PASS.

**Step 3: Run build**

```bash
pnpm --dir apps/web run build
```

Expected: PASS.
