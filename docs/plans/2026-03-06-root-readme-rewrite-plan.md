# Root README Rewrite Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Rewrite the root README so it matches the current Khanect Omni Health repository structure, commands, and documentation entry points.

**Architecture:** Keep `CLAUDE.md` as the deeper project operating guide and make the root README the concise front door for engineers and AI assistants. The rewrite should remove stale marketing-heavy sections, replace outdated setup details, and route readers to the correct docs.

**Tech Stack:** Markdown, Git, pnpm, Nx, Go, Encore.go

---

### Task 1: Capture the approved documentation design

**Files:**
- Create: `docs/plans/2026-03-06-root-readme-rewrite-design.md`
- Create: `docs/plans/2026-03-06-root-readme-rewrite-plan.md`

**Step 1: Record the design**

Write the design decisions, scope, and target structure for the README rewrite in `docs/plans/2026-03-06-root-readme-rewrite-design.md`.

**Step 2: Verify the plan files exist**

Run: `Test-Path 'D:\Khanect OMNI\docs\plans\2026-03-06-root-readme-rewrite-design.md'`
Expected: `True`

**Step 3: Commit later with the README rewrite**

The plan files ship with the README update in the same documentation commit.

### Task 2: Rewrite the root README

**Files:**
- Modify: `README.md`
- Reference: `CLAUDE.md`
- Reference: `docs/README.md`
- Reference: `docs/reference/README.md`

**Step 1: Replace stale sections**

Remove the persona-driven product overview, outdated clone path, and stale environment setup instructions from `README.md`.

**Step 2: Add the current repo overview**

Add sections for repository overview, architecture, active apps and services, preferred local commands, verification commands, and the docs map.

**Step 3: Add contributor caveats**

Call out the preferred `pnpm + Nx` workflow, the lingering legacy Bun scripts in the root package, and the `shared:test` environment caveat noted in `CLAUDE.md`.

**Step 4: Review the README diff**

Run: `git diff -- README.md`
Expected: A focused rewrite of the root README with no unrelated file edits.

### Task 3: Verify, commit, and push

**Files:**
- Verify: `README.md`
- Verify: `docs/plans/2026-03-06-root-readme-rewrite-design.md`
- Verify: `docs/plans/2026-03-06-root-readme-rewrite-plan.md`

**Step 1: Check patch cleanliness**

Run: `git diff --check`
Expected: No output

**Step 2: Inspect staged diff summary**

Run: `git diff --stat`
Expected: Only the README rewrite and the two plan files

**Step 3: Commit**

Run:

```bash
git add README.md docs/plans/2026-03-06-root-readme-rewrite-design.md docs/plans/2026-03-06-root-readme-rewrite-plan.md
git commit -m "docs(readme): rewrite repo overview"
```

Expected: One documentation commit created on `master`

**Step 4: Push**

Run: `git push`
Expected: `master` updated on `origin`
