# Admin Dashboard Grid Layout Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Restructure the admin dashboard content area into a 3-column by 2-row card grid with the inpatient chart fixed in the second card position.

**Architecture:** Keep the existing top metrics row unchanged, then introduce a second grid for the main dashboard cards. Reuse the existing `InpatientOverviewCard` and surround it with neutral placeholder cards that establish the final layout without inventing undefined product content.

**Tech Stack:** TanStack Start, React 19, Tailwind CSS, `@khanect/ui`

---

### Task 1: Restructure the dashboard content grid

**Files:**
- Modify: `apps/web-vite/app/routes/_authenticated._admin.dashboard.lazy.tsx`

**Step 1: Update the main dashboard layout**

- Keep the top summary cards as-is.
- Add a second grid with `lg:grid-cols-3` and two row spans.
- Place the future primary card in column 1 spanning two rows.
- Place `InpatientOverviewCard` in columns 2-3 on row 1.
- Add placeholder cards for row 2 column 2 and row 2 column 3.

**Step 2: Use neutral placeholder styling**

- Use `Card`, `CardHeader`, `CardTitle`, and `CardContent` from `@khanect/ui`.
- Keep placeholder copy minimal and clearly temporary.

**Step 3: Verify the dashboard builds**

Run:
- `pnpm --filter @khanect/web-vite run lint`
- `pnpm --filter @khanect/web-vite run typecheck`
- `pnpm --filter @khanect/web-vite exec vp test --configLoader native --run`
- `pnpm --filter @khanect/web-vite run build`

Expected:
- Lint passes
- Typecheck passes
- Tests pass
- Build passes, or any existing sandbox-related build blocker is documented with the exact error
