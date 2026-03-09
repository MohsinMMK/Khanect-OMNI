# Black Theme Emerald Dashboard Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Restore emerald dashboard chart tokens for the `black` color theme in both light and dark mode.

**Architecture:** Keep the dashboard components unchanged and fix the bug at the theme-token layer. Only the `black` color theme blocks in the global stylesheet will change, so all existing chart-token consumers benefit without custom per-component overrides.

**Tech Stack:** Next.js, React, Tailwind CSS v4, Vitest

---

### Task 1: Add the Failing Theme Test

**Files:**
- Create: `apps/web/src/features/settings/hooks/useColorTheme.test.ts`

**Step 1: Write the failing test**

Add a test that reads `apps/web/src/app/globals.css` and asserts:
- the light `black` theme block contains emerald `--chart-*` values
- the dark `black` theme block contains emerald `--chart-*` values
- the light and dark `black` theme blocks do not keep the old grayscale `--chart-1` values

**Step 2: Run test to verify it fails**

Run: `pnpm --dir apps/web exec vitest run src/features/settings/hooks/useColorTheme.test.ts`
Expected: FAIL because the current `black` theme block still uses grayscale chart tokens

### Task 2: Update Only the Black Theme Tokens

**Files:**
- Modify: `apps/web/src/app/globals.css`

**Step 1: Write minimal implementation**

In the `black` theme light/dark blocks:
- replace grayscale `--chart-1` through `--chart-5` with the emerald scale already used by the base theme

Do not change `warm`, `sage`, or `rose`.

**Step 2: Run test to verify it passes**

Run: `pnpm --dir apps/web exec vitest run src/features/settings/hooks/useColorTheme.test.ts`
Expected: PASS

### Task 3: Verify the Web App

**Files:**
- Modify: none

**Step 1: Run typecheck**

Run: `pnpm --dir apps/web run typecheck`
Expected: PASS

**Step 2: Summarize changed files**

Run: `git diff --stat`
Expected: only the new test, globals.css, and the two plan docs
