# Shared Dashboard Wave 2 Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Turn the shared `/dashboard` route into an admin-focused control tower with clearer KPIs, action cards, and exception handling while preserving provider-specific fallback shortcuts.

**Architecture:** Keep the implementation inside the existing dashboard feature layer and branch the rendered content by resolved persona. Use small typed mock datasets to drive the admin dashboard sections so the structure is easy to test and easy to replace with real data later.

**Tech Stack:** Next.js App Router, React 19, TypeScript, Vitest, Testing Library, Tailwind CSS, existing UI card primitives

---

### Task 1: Lock the new admin control-tower behavior with tests

**Files:**
- Modify: `apps/web/src/features/dashboard/components/DashboardPageClient.test.tsx`

**Step 1: Write the failing tests**

Add assertions for:
- admin KPI labels and values
- `Needs attention` section rows
- admin action cards
- lower summary cards
- provider fallback still hiding admin-only content

**Step 2: Run the targeted test to verify it fails**

Run:

```bash
pnpm --dir apps/web exec vitest run src/features/dashboard/components/DashboardPageClient.test.tsx
```

Expected: FAIL because the current dashboard still renders the wave 1 summary layout.

**Step 3: Commit**

```bash
git add apps/web/src/features/dashboard/components/DashboardPageClient.test.tsx
git commit -m "test: define wave 2 shared dashboard behavior"
```

### Task 2: Implement the admin control-tower layout

**Files:**
- Modify: `apps/web/src/features/dashboard/components/DashboardPageClient.tsx`

**Step 1: Add typed dashboard datasets**

Define compact data structures for:
- admin KPI cards
- attention items
- admin action cards
- lower summary cards
- provider shortcuts

**Step 2: Render persona-specific layouts**

Keep provider users on a shortcut-only experience.

Render admin/staff users with:
- a revised hero
- 4 KPI cards
- a `Needs attention` list
- action cards for key handoff destinations
- 3 compact lower summary cards

**Step 3: Run the targeted test to verify it passes**

Run:

```bash
pnpm --dir apps/web exec vitest run src/features/dashboard/components/DashboardPageClient.test.tsx
```

Expected: PASS.

**Step 4: Commit**

```bash
git add apps/web/src/features/dashboard/components/DashboardPageClient.tsx apps/web/src/features/dashboard/components/DashboardPageClient.test.tsx
git commit -m "feat: build wave 2 shared dashboard control tower"
```

### Task 3: Verify the dashboard change against the web app gates

**Files:**
- Modify if needed: `apps/web/src/features/dashboard/components/DashboardPageClient.tsx`
- Modify if needed: `apps/web/src/features/dashboard/components/DashboardPageClient.test.tsx`

**Step 1: Run targeted tests**

Run:

```bash
pnpm --dir apps/web exec vitest run src/features/dashboard/components/DashboardPageClient.test.tsx
```

Expected: PASS.

**Step 2: Run typecheck**

Run:

```bash
pnpm --dir apps/web run typecheck
```

Expected: PASS.

**Step 3: Run build**

Run:

```bash
pnpm --dir apps/web run build
```

Expected: PASS.

**Step 4: Commit**

```bash
git add docs/plans/2026-03-09-shared-dashboard-wave-2-design.md docs/plans/2026-03-09-shared-dashboard-wave-2-plan.md apps/web/src/features/dashboard/components/DashboardPageClient.tsx apps/web/src/features/dashboard/components/DashboardPageClient.test.tsx
git commit -m "feat: upgrade shared dashboard to wave 2 control tower"
```
