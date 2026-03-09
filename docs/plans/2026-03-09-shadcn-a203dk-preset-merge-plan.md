# Shadcn a203Dk Preset Merge Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Apply shadcn preset `a203Dk` to `apps/web` in merge mode without overwriting the current Base UI component layer.

**Architecture:** Use the shadcn CLI from `apps/web` to update the preset-managed config and theme foundation, then inspect the resulting diff and retain only changes that fit the current codebase. Presentational components remain stable while the shared UI foundation is refreshed.

**Tech Stack:** Next.js App Router, React 19, Tailwind CSS v4, shadcn/ui Base, pnpm

---

### Task 1: Apply the Preset Safely

**Files:**
- Modify: `apps/web/components.json`
- Modify: `apps/web/src/app/globals.css`
- Modify: any preset-touched config files reported by the shadcn CLI

**Step 1: Capture the current state**

Run: `git status --short`
Expected: clean worktree before preset changes

**Step 2: Apply the preset in merge mode**

Run: `pnpm dlx shadcn@latest init --preset a203Dk --force --no-reinstall`
Expected: shadcn updates config/theme files without reinstalling all components

**Step 3: Refresh project metadata**

Run: `pnpm dlx shadcn@latest info --json`
Expected: updated project config describing the new preset state

**Step 4: Review file diff**

Run: `git diff -- apps/web/components.json apps/web/src/app/globals.css`
Expected: only preset-related config/theme changes

### Task 2: Smart-Merge Affected Foundation Files

**Files:**
- Modify: `apps/web/components.json`
- Modify: `apps/web/src/app/globals.css`
- Modify: any touched file that requires preserving local project conventions

**Step 1: Inspect changes**

Run: `git diff --stat`
Expected: exact list of files changed by preset application

**Step 2: Keep project-specific conventions**

- Preserve Base UI usage
- Preserve phosphor icon configuration
- Preserve import aliases and existing path structure
- Remove any preset output that conflicts with the current app setup

**Step 3: Re-check the diff**

Run: `git diff`
Expected: intentional, reviewable changes only

### Task 3: Verify the Result

**Files:**
- Test: `apps/web` verification commands

**Step 1: Run lint**

Run: `pnpm --dir apps/web exec eslint src/app/globals.css`
Expected: pass or no relevant JS/TS lint target required

**Step 2: Run typecheck**

Run: `pnpm --dir apps/web run typecheck`
Expected: PASS

**Step 3: Run build**

Run: `pnpm --dir apps/web run build`
Expected: PASS

**Step 4: Summarize changed files**

Run: `git diff --stat`
Expected: concise summary of the preset merge footprint
