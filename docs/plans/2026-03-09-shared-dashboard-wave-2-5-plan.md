# Shared Dashboard Wave 2.5 Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Make the shared dashboard easier to validate and easier to wire later by extracting fixtures, adding state surfaces, and introducing a small shadcn/Base UI interaction for the admin attention list.

**Architecture:** Keep routing and persona branching inside `DashboardPageClient`, but move mock content into a typed fixture module and render the main admin sections through focused feature components. New UI pieces stay in the dashboard feature layer and compose existing Base UI/shadcn primitives rather than custom control markup.

**Tech Stack:** Next.js App Router, React 19, TypeScript, Vitest, Testing Library, shadcn Base UI primitives, Tailwind CSS

---

### Task 1: Lock the new fixture/state behavior with tests

**Files:**
- Modify: `apps/web/src/features/dashboard/components/DashboardPageClient.test.tsx`

**Step 1: Write the failing tests**

Add assertions for:
- admin loading state skeleton/label rendering
- admin empty state rendering
- admin error state rendering
- attention filter behavior for `Critical`, `Today`, `Monitor`

**Step 2: Run test to verify it fails**

Run:

```bash
pnpm --dir apps/web exec vitest run src/features/dashboard/components/DashboardPageClient.test.tsx
```

Expected: FAIL because the current page has no dedicated state surfaces or filter interaction.

### Task 2: Extract dashboard fixtures and stateful subcomponents

**Files:**
- Create: `apps/web/src/features/dashboard/components/dashboard-fixtures.ts`
- Create: `apps/web/src/features/dashboard/components/DashboardStateCard.tsx`
- Create: `apps/web/src/features/dashboard/components/DashboardAttentionPanel.tsx`
- Modify: `apps/web/src/features/dashboard/components/DashboardPageClient.tsx`

**Step 1: Move typed fixtures out of the page**

Export the control-tower data and persona shortcuts from `dashboard-fixtures.ts`.

**Step 2: Add Base UI state components**

Use existing primitives:
- `Card`
- `Button`
- `Skeleton`
- `Separator`
- `ToggleGroup`
- `Badge`

**Step 3: Recompose the dashboard page**

Keep the current visual structure, but route the admin view through the extracted components and support explicit `loading`, `empty`, `error`, and default states.

**Step 4: Run test to verify it passes**

Run:

```bash
pnpm --dir apps/web exec vitest run src/features/dashboard/components/DashboardPageClient.test.tsx
```

Expected: PASS.

### Task 3: Verify final dashboard behavior

**Files:**
- Modify if needed: changed dashboard component files

**Step 1: Run targeted eslint**

```bash
pnpm --dir apps/web exec eslint src/features/dashboard/components/DashboardPageClient.tsx src/features/dashboard/components/DashboardPageClient.test.tsx src/features/dashboard/components/DashboardStateCard.tsx src/features/dashboard/components/DashboardAttentionPanel.tsx src/features/dashboard/components/dashboard-fixtures.ts src/components/ui/toggle.tsx src/components/ui/toggle-group.tsx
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
