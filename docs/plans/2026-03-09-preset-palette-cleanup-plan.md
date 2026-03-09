# Preset Palette Cleanup Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Replace the app's legacy custom palette system with three shadcn preset-derived palettes across light and dark mode while keeping the existing Base UI architecture.

**Architecture:** The refactor keeps `next-themes` for mode switching and keeps `base-nova` as the component foundation. Palette behavior moves to a reduced `data-color-theme` layer with only `emerald`, `sky`, and `teal`, and app code stops referencing removed palette names such as `accent-pink`, `accent-sage`, and `cream`.

**Tech Stack:** Next.js 16, React 19, Tailwind CSS v4, shadcn Base UI, Vitest

---

### Task 1: Lock the New Palette Contract with Failing Tests

**Files:**
- Modify: `apps/web/src/features/settings/hooks/useColorTheme.test.ts`
- Create or Modify: `apps/web/src/features/dashboard/components/StatsBentoCards.test.tsx`

**Step 1: Write the failing theme contract test**

Assert that:
- `DEFAULT_COLOR_THEME` is `emerald`
- `resolveColorTheme` accepts only `emerald`, `sky`, and `teal`
- `globals.css` contains palette blocks for the new theme ids
- `globals.css` no longer contains `black`, `warm`, `sage`, or `rose` palette blocks

**Step 2: Run test to verify it fails**

Run: `pnpm --dir apps/web exec vitest run src/features/settings/hooks/useColorTheme.test.ts`

Expected: FAIL because the current theme ids and CSS blocks still use the old palette model.

**Step 3: Strengthen representative UI token tests**

Update representative UI assertions so no tested component still depends on removed palette names.

**Step 4: Run test to verify it fails correctly**

Run: `pnpm --dir apps/web exec vitest run src/features/dashboard/components/StatsBentoCards.test.tsx`

Expected: FAIL only if the component or fixture layer still carries removed palette names.

### Task 2: Rebuild the Global Palette Layer

**Files:**
- Modify: `apps/web/src/app/globals.css`

**Step 1: Replace the old palette blocks**

Remove the `black`, `warm`, `sage`, and `rose` blocks and add:
- `[data-color-theme="emerald"]`
- `[data-color-theme="sky"]`
- `[data-color-theme="teal"]`
- the corresponding `.dark[...]` variants

Use the token values derived from presets:
- `a203Dk` for emerald
- `a4q2WO` for sky
- `a57deS` for teal

**Step 2: Remove legacy palette alias definitions**

Delete unused legacy alias variables from the root and theme blocks where possible:
- `accent-yellow`
- `accent-pink`
- `accent-sage`
- `accent-green`
- `cream`
- `cream-dark`

Keep only semantic tokens and reduced chart helper tokens required by the app.

**Step 3: Run the failing theme test**

Run: `pnpm --dir apps/web exec vitest run src/features/settings/hooks/useColorTheme.test.ts`

Expected: PASS for the new palette contract, or fail with exact missing token assertions that guide the next minimal edit.

### Task 3: Update Theme State and Appearance Settings

**Files:**
- Modify: `apps/web/src/features/settings/hooks/useColorTheme.ts`
- Modify: `apps/web/src/components/shared/providers/ThemeProvider.tsx`
- Modify: `apps/web/src/features/settings/components/appearance/AppearanceTab.tsx`

**Step 1: Replace the palette ids in state**

Update:
- `THEME_OPTIONS`
- `ColorThemeId`
- `DEFAULT_COLOR_THEME`
- previews shown in settings

Use the new ids:
- `emerald`
- `sky`
- `teal`

**Step 2: Keep light/dark behavior unchanged**

Do not replace `next-themes`. Only keep its role as the mode switcher.

**Step 3: Run targeted tests**

Run: `pnpm --dir apps/web exec vitest run src/features/settings/hooks/useColorTheme.test.ts`

Expected: PASS.

### Task 4: Replace Legacy Palette Classes Across the App

**Files:**
- Modify: `apps/web/src/components/ui/bento-grid.tsx`
- Modify: `apps/web/src/features/dashboard/components/Timeline.tsx`
- Modify: `apps/web/src/features/dashboard/components/StatsCard.tsx`
- Modify: `apps/web/src/features/billing/components/WaitingBills.tsx`
- Modify: `apps/web/src/features/billing/components/LatestTransactions.tsx`
- Modify: `apps/web/src/features/billing/components/BillingPage.tsx`
- Modify: `apps/web/src/features/billing/components/RevenueDonut.tsx`
- Modify: `apps/web/src/features/billing/components/InvoiceTable.tsx`
- Modify: `apps/web/src/features/statistics/components/**/*`
- Modify: `apps/web/src/features/schedule/components/**/*`
- Modify: `apps/web/src/features/settings/components/profile/ProfileTab.tsx`
- Modify: `apps/web/src/app/(auth)/login/page.tsx`
- Modify: `apps/web/src/app/(auth)/signup/page.tsx`

**Step 1: Replace palette-name classes with semantic or chart-driven alternatives**

Examples:
- `bg-accent-pink` -> semantic or chart token mapped by purpose
- `bg-accent-green` -> semantic or chart token mapped by purpose
- `bg-cream` -> `bg-muted` or `bg-secondary` depending on intent
- `text-accent-pink` -> `text-primary` or chart token style depending on intent

**Step 2: Remove palette-name variant types where they are part of local APIs**

Simplify local enums and style maps so they no longer encode legacy palette names.

**Step 3: Run focused search to verify cleanup**

Run:
- `rg -n "accent-pink|accent-sage|accent-yellow|accent-green|bg-cream|cream-dark|data-color-theme=\\\"black\\\"|data-color-theme=\\\"warm\\\"|data-color-theme=\\\"sage\\\"|data-color-theme=\\\"rose\\\"" apps/web/src`

Expected: no matches in active app source other than historical docs or intentionally retained migration comments.

### Task 5: Update Representative Regression Tests

**Files:**
- Modify: `apps/web/src/features/dashboard/components/StatsBentoCards.test.tsx`
- Modify or Create: tests for appearance/theme if needed

**Step 1: Update tests to reflect the new palette model**

Assert representative components:
- use semantic or chart tokens
- do not reference removed palette names

**Step 2: Run targeted test suite**

Run:
- `pnpm --dir apps/web exec vitest run src/features/settings/hooks/useColorTheme.test.ts src/features/dashboard/components/StatsBentoCards.test.tsx src/features/dashboard/components/RightSidebar.test.tsx`

Expected: PASS.

### Task 6: Verify App-Wide Stability

**Files:**
- Modify: none

**Step 1: Run lint on touched frontend files**

Run a targeted eslint pass over changed files.

**Step 2: Run typecheck**

Run: `pnpm --dir apps/web run typecheck`

Expected: PASS.

**Step 3: Run production build**

Run: `pnpm --dir apps/web run build`

Expected: PASS.

**Step 4: Summarize leftover risks**

Run:
- `git diff --stat`
- `git status --short`

Expected: only intended theme-cleanup changes plus pre-existing unrelated local changes.
