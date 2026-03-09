# Dashboard Release Cleanup Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Clean the dashboard worktree into small verified commits and push them incrementally to `master`.

**Architecture:** Preserve the current completed work on a local backup branch, then reconstruct the approved release batches on `master` so each commit is readable, testable, and safe to push independently.

**Tech Stack:** Git, Next.js, React, TypeScript, Vitest, ESLint, NX, GitHub Actions CI

---

### Task 1: Snapshot the current worktree safely

**Files:**
- Preserve all current tracked and untracked dashboard changes

**Step 1: Create a local backup branch**

Run:

```bash
git switch -c codex/dashboard-release-backup
git add .
git commit -m "chore: snapshot dashboard release work"
```

**Step 2: Return to `master`**

Run:

```bash
git switch master
```

Expected:
- `master` is clean
- backup branch retains the full current state

### Task 2: Rebuild batch 1 on `master`

**Files:**
- Provider clinical workspace files only

**Step 1: Restore batch 1 files from the backup branch**

**Step 2: Run targeted verification**

Run:

```bash
pnpm --dir apps/web exec vitest run src/app/(provider)/provider/page.test.tsx src/features/dashboard/components/ClinicalWorklistPanel.test.tsx src/features/dashboard/components/VisitDetails.test.tsx
pnpm --dir apps/web run typecheck
```

**Step 3: Commit and push**

```bash
git add <batch-1-files>
git commit -m "feat: move clinical workspace into provider home"
git push origin master
```

### Task 3: Rebuild batch 2 on `master`

**Files:**
- Shared dashboard UI, preview states, Base UI toggles, dashboard fixtures, and the fixture-backed hook state

**Step 1: Restore batch 2 files from the backup branch**

**Step 2: Run targeted verification**

Run:

```bash
pnpm --dir apps/web exec vitest run src/features/dashboard/components/DashboardPageClient.test.tsx
pnpm --dir apps/web run typecheck
```

**Step 3: Commit and push**

```bash
git add <batch-2-files>
git commit -m "feat: build shared dashboard control tower ui"
git push origin master
```

### Task 4: Rebuild batch 3 on `master`

**Files:**
- Dashboard mock API boundary through tRPC

**Step 1: Restore the final hook, lib, and tRPC files from the backup branch**

**Step 2: Run broader web verification**

Run:

```bash
pnpm nx run-many -t lint --all --exclude=backend
pnpm nx run-many -t typecheck --all --exclude=backend
pnpm nx run-many -t test --all --exclude=backend
pnpm nx run-many -t build --all --exclude=backend
pnpm run preflight:web-runtime
```

**Step 3: Commit and push**

```bash
git add <batch-3-files>
git commit -m "feat: load dashboard control tower through trpc"
git push origin master
```

### Task 5: Commit and push docs separately

**Files:**
- `docs/plans/2026-03-09-*.md` dashboard planning docs

**Step 1: Commit docs**

```bash
git add docs/plans/2026-03-09-*.md
git commit -m "docs: add dashboard implementation plans"
git push origin master
```
