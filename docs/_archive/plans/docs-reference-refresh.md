# Docs Reference Refresh Plan

> Consolidated plan and design for refreshing the docs/reference directory.


---

## Source: 2026-03-23-docs-reference-refresh.md

# Docs Reference Refresh Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Refresh and restructure `docs/reference/` into a verified frontend reference map aligned with the live `apps/web-vite` codebase.

**Architecture:** Keep `docs/reference/` UI-first. Add a `reference-map/` bridge for live route, feature, and shell inventories; refresh persona-based `screen-specs/` into code-backed indexes; and tighten cross-cutting docs around real source files, semantic token guardrails, and current layout behavior.

**Tech Stack:** Markdown, TanStack Start + Vite+, React 19, TypeScript, Tailwind v4, `rg`, `git`, `git diff --check`

---

### Task 1: Create the New `reference-map/` Scaffolding

**Files:**
- Create: `docs/reference/reference-map/README.md`
- Create: `docs/reference/reference-map/routes.md`
- Create: `docs/reference/reference-map/features.md`
- Create: `docs/reference/reference-map/layout-and-shell.md`
- Create: `docs/reference/reference-map/source-of-truth.md`

**Step 1: Verify the live route groups and feature domains**

Run:

```bash
Get-ChildItem -Recurse 'apps/web-vite/app/app' -Filter page.tsx | Select-Object FullName
Get-ChildItem 'apps/web-vite/app/features' -Directory | Select-Object Name
```

Expected:
- route groups for `(auth)`, `(dashboard)`, `(provider)`, `(facilities)`, `(fulfillment)`, `(platform)`, and root `/`
- feature folders for `auth`, `billing`, `compliance`, `dashboard`, `documents`, `facilities`, `fulfillment`, `marketing`, `patients`, `platform-admin`, `provider`, `schedule`, `settings`, `staff`, `statistics`

**Step 2: Write `reference-map/README.md`**

Include:

```md
# Frontend Reference Map

Use this folder to navigate the live frontend by route, feature, and shell behavior.

- `routes.md` -> route inventory
- `features.md` -> feature ownership map
- `layout-and-shell.md` -> app shell and persona layout behavior
- `source-of-truth.md` -> doc authority rules
```

**Step 3: Write the four inventory docs**

Required content:
- `routes.md`: route, route group, wrapper file, primary page-content/component file, persona/owner, documentation coverage
- `features.md`: feature folder, primary purpose, pages/components entry points, linked screen-spec docs
- `layout-and-shell.md`: `app/layout.tsx`, `UniversalLayout`, persona route-group layouts, `RightSidebarDrawer`, `sidebar-config.ts`, platform layout exception
- `source-of-truth.md`: what is authoritative in `apps/web-vite`, `docs/20-design`, `docs/10-system`, and `AGENTS.md`

**Step 4: Verify the new folder is structurally complete**

Run:

```bash
Get-ChildItem 'docs/reference/reference-map' | Select-Object Name
git diff --check -- docs/reference/reference-map
```

Expected:
- all five files present
- no whitespace or conflict-marker issues

**Step 5: Commit**

```bash
git add docs/reference/reference-map
git commit -m "docs(reference): add frontend reference map indexes"
```

---

### Task 2: Refresh the Top-Level Entry Docs

**Files:**
- Modify: `docs/reference/README.md`
- Modify: `docs/reference/INDEX.md`

**Step 1: Capture the current drift points**

Run:

```bash
rg -n "RightSidebar|ProviderRightSidebar|screen-specs|frontend-patterns|mobile-healthcare" docs/reference/README.md docs/reference/INDEX.md
```

Expected:
- current entry docs reference legacy naming and do not expose route/feature lookup paths

**Step 2: Rewrite `docs/reference/README.md` as the main task-oriented entry page**

Required sections:
- quick-start table
- route / feature / persona / token / layout lookup paths
- links to `reference-map/`
- clear separation from `docs/10-system`, `docs/security`, and `docs/30-runbooks`

**Step 3: Rewrite `docs/reference/INDEX.md` as a compact verified cheat sheet**

Required sections:
- current layout constants from `apps/web-vite/app/app/globals.css` and `UniversalLayout.tsx`
- semantic token rules
- current shell files
- quick navigation matrix to `reference-map/` and `screen-specs/`
- remove stale or speculative structure claims

**Step 4: Verify the top-level entry docs**

Run:

```bash
git diff --check -- docs/reference/README.md docs/reference/INDEX.md
```

Expected:
- no formatting issues

**Step 5: Commit**

```bash
git add docs/reference/README.md docs/reference/INDEX.md
git commit -m "docs(reference): refresh entry docs for live frontend map"
```

---

### Task 3: Rewrite `screen-specs/README.md` Around the Persona Matrix

**Files:**
- Modify: `docs/reference/screen-specs/README.md`

**Step 1: Verify current route and persona coverage**

Run:

```bash
Get-ChildItem -Recurse 'apps/web-vite/app/app' -Filter page.tsx | Select-Object FullName
Get-ChildItem -Recurse 'docs/reference/screen-specs' -File -Filter *.md | Select-Object FullName
```

Expected:
- live routes exceed current `screen-specs` coverage
- no `platform/` folder yet

**Step 2: Rewrite `screen-specs/README.md`**

Required sections:
- persona matrix
- route-group to persona mapping
- shell behavior summary
- documentation coverage rules
- links to each persona folder
- note that auth/public routes live in `reference-map/routes.md`

**Step 3: Replace stale sidebar language**

Remove or rewrite:
- `RightSidebar` / `ProviderRightSidebar` as current primary shell model
- old route coverage totals
- component lists that imply coverage that does not exist

Replace with:
- `UniversalLayout` for admin/provider/facilities/fulfillment
- `RightSidebarDrawer` as the shared drawer mechanism where applicable
- `PlatformLayout` as a separate shell path

**Step 4: Verify**

Run:

```bash
git diff --check -- docs/reference/screen-specs/README.md
```

Expected:
- clean diff

**Step 5: Commit**

```bash
git add docs/reference/screen-specs/README.md
git commit -m "docs(reference): rebuild screen specs index around personas"
```

---

### Task 4: Refresh the Admin Persona Index and Missing High-Value Admin Coverage

**Files:**
- Modify: `docs/reference/screen-specs/admin/README.md`
- Modify: `docs/reference/screen-specs/admin/dashboard.md`
- Modify: `docs/reference/screen-specs/admin/patients.md`
- Modify: `docs/reference/screen-specs/admin/schedule.md`
- Modify: `docs/reference/screen-specs/admin/settings.md`
- Modify: `docs/reference/screen-specs/admin/statistics.md`
- Modify: `docs/reference/screen-specs/admin/billing.md`
- Modify: `docs/reference/screen-specs/admin/documents.md`
- Modify: `docs/reference/screen-specs/admin/staff.md`
- Create: `docs/reference/screen-specs/admin/compliance.md`

**Step 1: Verify admin route ownership**

Run:

```bash
rg -n "@/features|UniversalLayout" apps/web-vite/app/app/(dashboard) -g "page.tsx"
Get-Content -Raw 'apps/web-vite/app/components/shared/layout/sidebar-config.ts'
```

Expected:
- admin coverage includes dashboard, staff, schedule, patients, billing, documents, statistics, compliance, settings, analytics, api-docs, ai-assistant
- sidebar config shows what is actually navigable vs. merely routed

**Step 2: Rewrite `admin/README.md` as a route inventory**

Required columns:
- route
- page wrapper file
- primary page-content/component file
- owning feature
- shell
- right-drawer behavior
- doc coverage status

**Step 3: Refresh existing high-value admin screen docs**

For each updated file:
- add exact wrapper file
- add primary page-content/component file
- remove stale sidebar assumptions
- align token, spacing, and layout notes to current code

**Step 4: Add `admin/compliance.md`**

Seed structure:

```md
# Compliance Screen

- Route: `/compliance`
- Wrapper: `apps/web-vite/app/app/(dashboard)/compliance/page.tsx`
- Primary component: `apps/web-vite/app/features/compliance/components/ComplianceDashboard.tsx`
- Shell note: currently wraps `UniversalLayout` in the page file itself
```

**Step 5: Verify**

Run:

```bash
git diff --check -- docs/reference/screen-specs/admin
```

Expected:
- clean markdown files
- admin index and screen docs agree with live app routes

**Step 6: Commit**

```bash
git add docs/reference/screen-specs/admin
git commit -m "docs(reference): refresh admin screen coverage"
```

---

### Task 5: Refresh Provider, Facilities, and Fulfillment Persona Coverage

**Files:**
- Modify: `docs/reference/screen-specs/provider/README.md`
- Modify: `docs/reference/screen-specs/provider/dashboard.md`
- Modify: `docs/reference/screen-specs/provider/patients.md`
- Create: `docs/reference/screen-specs/provider/schedule.md`
- Create: `docs/reference/screen-specs/provider/settings.md`
- Modify: `docs/reference/screen-specs/facilities/README.md`
- Modify: `docs/reference/screen-specs/facilities/my-jobs.md`
- Create: `docs/reference/screen-specs/facilities/schedule.md`
- Create: `docs/reference/screen-specs/facilities/location-map.md`
- Create: `docs/reference/screen-specs/facilities/history.md`
- Create: `docs/reference/screen-specs/facilities/alerts.md`
- Create: `docs/reference/screen-specs/facilities/settings.md`
- Modify: `docs/reference/screen-specs/fulfillment/README.md`
- Modify: `docs/reference/screen-specs/fulfillment/fulfillment-board.md`
- Create: `docs/reference/screen-specs/fulfillment/queue.md`
- Create: `docs/reference/screen-specs/fulfillment/inventory.md`
- Create: `docs/reference/screen-specs/fulfillment/alerts.md`
- Create: `docs/reference/screen-specs/fulfillment/schedule.md`
- Create: `docs/reference/screen-specs/fulfillment/settings.md`

**Step 1: Verify the live routes and page wrappers**

Run:

```bash
rg -n "@/features|UniversalLayout" apps/web-vite/app/app/(provider) apps/web-vite/app/app/(facilities) apps/web-vite/app/app/(fulfillment) -g "page.tsx"
```

Expected:
- provider routes map partly to `patients`, `schedule`, `settings`, and inline dashboard composition
- facilities routes are partly inline with shared `SchedulePageContent` / `SettingsPageContent`
- fulfillment routes are partly inline with feature components plus shared schedule/settings pages

**Step 2: Rewrite the three persona READMEs as verified indexes**

Required columns:
- route
- page wrapper
- primary page-content/component
- owning feature
- layout shell
- right-drawer behavior
- doc coverage

**Step 3: Create the missing screen docs**

Each new file must state:
- route
- wrapper file
- primary live component/page-content file
- shell behavior
- shared dependencies
- known gaps if the page is still inline or mock-backed

**Step 4: Normalize the provider dashboard language**

Replace stale `ProviderRightSidebar` framing with the live model:
- provider persona uses `UniversalLayout`
- `RightSidebarDrawer` is shared
- dashboard body is route-level composition plus provider feature components

**Step 5: Verify**

Run:

```bash
git diff --check -- docs/reference/screen-specs/provider docs/reference/screen-specs/facilities docs/reference/screen-specs/fulfillment
```

Expected:
- all persona folders clean
- missing core route docs now exist

**Step 6: Commit**

```bash
git add docs/reference/screen-specs/provider docs/reference/screen-specs/facilities docs/reference/screen-specs/fulfillment
git commit -m "docs(reference): complete provider facilities and fulfillment coverage"
```

---

### Task 6: Add Platform Persona Coverage

**Files:**
- Create: `docs/reference/screen-specs/platform/README.md`
- Create: `docs/reference/screen-specs/platform/overview.md`
- Create: `docs/reference/screen-specs/platform/hospitals.md`
- Create: `docs/reference/screen-specs/platform/hospital-detail.md`
- Create: `docs/reference/screen-specs/platform/users.md`
- Create: `docs/reference/screen-specs/platform/settings.md`

**Step 1: Verify the platform route and shell model**

Run:

```bash
Get-Content -Raw 'apps/web-vite/app/app/(platform)/layout.tsx'
rg -n "@/features/platform-admin/pages" apps/web-vite/app/app/(platform) -g "page.tsx"
```

Expected:
- platform uses `PlatformLayout`, not `UniversalLayout`
- all platform routes point to `features/platform-admin/pages/*`

**Step 2: Create `platform/README.md`**

Required sections:
- route inventory
- shell exception note
- page wrapper files
- page-content files from `features/platform-admin/pages`
- doc coverage status

**Step 3: Create the five screen docs**

Minimum structure per file:

```md
# Platform Screen Name

- Route
- Wrapper file
- Primary page-content file
- Layout shell
- Supporting components
- Data hooks
- Known gaps
```

**Step 4: Verify**

Run:

```bash
git diff --check -- docs/reference/screen-specs/platform
```

Expected:
- new platform folder is clean and complete

**Step 5: Commit**

```bash
git add docs/reference/screen-specs/platform
git commit -m "docs(reference): add platform screen specs"
```

---

### Task 7: Tighten Cross-Cutting Docs Around Live Source Files

**Files:**
- Modify: `docs/reference/color-and-theme/README.md`
- Modify: `docs/reference/spacing-and-layout/README.md`
- Modify: `docs/reference/typography/README.md`
- Modify: `docs/reference/components/README.md`
- Modify: `docs/reference/frontend-patterns/README.md`
- Modify: `docs/reference/08-design-system-quick-reference.md`
- Modify: `docs/reference/10-shadcn-compliance.md`

**Step 1: Scan for stale or speculative claims**

Run:

```bash
rg -n "ProviderRightSidebar|RightSidebar\\b|analytics tracking|smart query|409 -> 248|Last Updated|legacy|middleware" docs/reference/color-and-theme docs/reference/spacing-and-layout docs/reference/typography docs/reference/components docs/reference/frontend-patterns docs/reference/08-design-system-quick-reference.md docs/reference/10-shadcn-compliance.md
```

Expected:
- at least some stale operational claims or legacy wording to remove

**Step 2: Add source-of-truth anchors**

Each updated file should link to relevant live code, for example:
- `apps/web-vite/app/app/globals.css`
- `apps/web-vite/app/app/layout.tsx`
- `apps/web-vite/app/components/shared/layout/UniversalLayout.tsx`
- `apps/web-vite/app/components/shared/layout/sidebar-config.ts`
- `apps/web-vite/app/features/settings/hooks/useColorTheme.ts`
- `apps/web-vite/app/features/settings/hooks/useColorTheme.test.ts`

**Step 3: Remove unverifiable claims**

Examples to rewrite:
- historical audit counts without a current source
- stale sidebar terminology
- patterns described as universal if only used by a subset of screens

**Step 4: Verify**

Run:

```bash
git diff --check -- docs/reference/color-and-theme docs/reference/spacing-and-layout docs/reference/typography docs/reference/components docs/reference/frontend-patterns docs/reference/08-design-system-quick-reference.md docs/reference/10-shadcn-compliance.md
```

Expected:
- clean docs

**Step 5: Commit**

```bash
git add docs/reference/color-and-theme docs/reference/spacing-and-layout docs/reference/typography docs/reference/components docs/reference/frontend-patterns docs/reference/08-design-system-quick-reference.md docs/reference/10-shadcn-compliance.md
git commit -m "docs(reference): align shared UI guidance with live code"
```

---

### Task 8: Rehome the Mobile Research Docs Under a Clearer Subfolder

**Files:**
- Create: `docs/reference/mobile/README.md`
- Move: `docs/reference/mobile-healthcare-ux-quick-reference.md` -> `docs/reference/mobile/quick-reference.md`
- Move: `docs/reference/mobile-healthcare-ux-research.md` -> `docs/reference/mobile/research.md`
- Modify: `docs/reference/README.md`
- Modify: `docs/reference/INDEX.md`

**Step 1: Verify current mobile doc references**

Run:

```bash
rg -n "mobile-healthcare-ux-quick-reference|mobile-healthcare-ux-research" docs/reference docs/README.md
```

Expected:
- current references point to top-level files

**Step 2: Move the two files and add a `mobile/README.md` index**

`mobile/README.md` should explain:
- these docs are mobile UX research/reference, not part of the core web shell map
- where they sit in the broader docs tree

**Step 3: Update inbound links**

Fix references from:
- `docs/reference/README.md`
- `docs/reference/INDEX.md`
- any other doc that points to the old top-level paths

**Step 4: Verify**

Run:

```bash
rg -n "mobile-healthcare-ux-quick-reference|mobile-healthcare-ux-research" docs/reference
git diff --check -- docs/reference
```

Expected:
- no lingering old paths
- clean diff

**Step 5: Commit**

```bash
git add docs/reference
git commit -m "docs(reference): organize mobile ux references"
```

---

### Task 9: Final Coverage Audit and Integration Pass

**Files:**
- Modify as needed: `docs/reference/**/*`

**Step 1: Re-run route and doc coverage scans**

Run:

```bash
Get-ChildItem -Recurse 'apps/web-vite/app/app' -Filter page.tsx | Select-Object FullName
Get-ChildItem -Recurse 'docs/reference/screen-specs' -File -Filter *.md | Select-Object FullName
```

Expected:
- every persona route group has an index and core screen coverage

**Step 2: Re-run stale reference scans**

Run:

```bash
rg -n "ProviderRightSidebar|middleware/index.ts|SharedSidebar|w-fit \\(~384px\\)|Last Updated: 2026-03-16" docs/reference
```

Expected:
- no stale references except where explicitly retained with context

**Step 3: Run final formatting verification**

Run:

```bash
git diff --check -- docs/reference docs/plans
```

Expected:
- no whitespace errors

**Step 4: Review the changed doc tree**

Run:

```bash
git diff --stat -- docs/reference docs/plans
git status --short -- docs/reference docs/plans
```

Expected:
- only the planned reference-doc changes are present

**Step 5: Commit**

```bash
git add docs/reference docs/plans
git commit -m "docs(reference): refresh frontend reference map"
```



---

## Source: 2026-03-23-docs-reference-refresh-design.md

# Docs Reference Refresh Design

**Date:** 2026-03-23
**Scope:** `docs/reference/`
**Status:** Approved design

## Problem

`docs/reference/` is useful, but it has drifted away from the live frontend in three ways:

1. route and persona coverage are incomplete
2. shared shell/layout behavior is partially stale
3. lookup paths are optimized for static reading, not for fast code navigation

The result is a reference set that is readable but not reliably accurate enough to use as an operational frontend map.

## Goal

Turn `docs/reference/` into a verified, UI-first frontend reference map that is:

- accurate against the live `apps/web-vite` codebase
- faster to navigate by route, persona, feature, and shared shell concern
- explicit about source-of-truth boundaries
- detailed where the code is real, and explicit where documentation coverage is still partial

## Constraints

- Keep `docs/reference/` recognizable and UI-first
- Do not turn it into a second system-architecture folder
- Preserve persona-based screen navigation
- Prefer code-backed tables and exact file references over speculative prose
- Keep auth/public routes out of persona folders

## Recommended Approach

Use a hybrid reference-map model:

- keep the current cross-cutting UI folders
- keep `screen-specs/` persona-based
- add a new `reference-map/` layer that bridges live code structure to the UI reference docs

This keeps the docs familiar while making them much easier to trust and use.

## Proposed Folder Shape

```text
docs/reference/
â”œâ”€â”€ README.md
â”œâ”€â”€ INDEX.md
â”œâ”€â”€ reference-map/
â”‚   â”œâ”€â”€ README.md
â”‚   â”œâ”€â”€ routes.md
â”‚   â”œâ”€â”€ features.md
â”‚   â”œâ”€â”€ layout-and-shell.md
â”‚   â””â”€â”€ source-of-truth.md
â”œâ”€â”€ screen-specs/
â”‚   â”œâ”€â”€ README.md
â”‚   â”œâ”€â”€ admin/
â”‚   â”œâ”€â”€ provider/
â”‚   â”œâ”€â”€ facilities/
â”‚   â”œâ”€â”€ fulfillment/
â”‚   â””â”€â”€ platform/
â”œâ”€â”€ color-and-theme/
â”œâ”€â”€ spacing-and-layout/
â”œâ”€â”€ typography/
â”œâ”€â”€ components/
â”œâ”€â”€ motion/
â”œâ”€â”€ accessibility/
â”œâ”€â”€ frontend-patterns/
â””â”€â”€ mobile/
```

## Persona Model

`screen-specs/` remains the primary screen-navigation surface, with personas treated explicitly.

### Persona Coverage

- `admin/`
  - `/dashboard`, `/staff`, `/schedule`, `/patients`, `/billing`, `/documents`, `/statistics`, `/compliance`, `/settings`, and related admin routes
- `provider/`
  - `/provider`, `/provider/patients`, `/provider/patients/[id]`, `/provider/schedule`, `/provider/settings`
- `facilities/`
  - `/facilities`, `/facilities/schedule`, `/facilities/map`, `/facilities/history`, `/facilities/alerts`, `/facilities/settings`
- `fulfillment/`
  - `/fulfillment`, `/queue`, `/inventory`, `/alerts`, `/fulfillment/schedule`, `/fulfillment/settings`
- `platform/`
  - `/platform`, `/platform/hospitals`, `/platform/hospitals/[id]`, `/platform/users`, `/platform/settings`

### Non-Persona Routes

Auth/public routes are documented in `reference-map/routes.md`, not under persona folders:

- `/`
- `/login`
- `/signup`
- `/consent/[id]`

## Content Contract

The refresh splits documentation responsibility into three layers.

### 1. `reference-map/`

Purpose: answer "what exists and where is it implemented?"

Characteristics:

- code-backed inventory docs
- route, feature, shell, and ownership tables
- low prose, high verification value

### 2. `screen-specs/`

Purpose: answer "how does this live screen behave?"

Characteristics:

- persona-owned screen docs
- route, wrapper file, primary page-content file, supporting components, shell behavior
- explicit `known gaps` section when documentation coverage is incomplete

### 3. Cross-cutting folders

Purpose: answer "what shared UI rules constrain implementation?"

Characteristics:

- normative shared rules only
- source-of-truth file references
- links to guardrails/tests when rules are enforced

## Screen Doc Template

Each screen doc should standardize on:

- purpose
- route and route group
- wrapper file
- primary feature/page-content file
- supporting components
- layout shell
- navigation source
- data/state dependencies
- current implementation notes
- known doc gaps
- related references

## Persona README Template

Each persona README becomes an index, not a brochure.

Required sections:

- persona scope
- route inventory
- route group
- wrapper file
- primary page-content file
- owning feature
- shell behavior
- sidebar config source
- right-drawer behavior
- coverage status
- links to child docs

## Source-of-Truth Rules

The refreshed docs should make these boundaries explicit:

- `reference-map/*` defers to live code inventories
- `screen-specs/*` describe live UX and page composition
- cross-cutting docs define shared UI standards only when they match current implementation
- if docs and code disagree, code wins and the doc must be updated or marked stale

## Known Live-Code Anchors

These files anchor the refresh:

- `apps/web-vite/app/app/layout.tsx`
- `apps/web-vite/app/app/(dashboard)/layout.tsx`
- `apps/web-vite/app/app/(provider)/layout.tsx`
- `apps/web-vite/app/app/(facilities)/layout.tsx`
- `apps/web-vite/app/app/(fulfillment)/layout.tsx`
- `apps/web-vite/app/app/(platform)/layout.tsx`
- `apps/web-vite/app/app/**/page.tsx`
- `apps/web-vite/app/components/shared/layout/UniversalLayout.tsx`
- `apps/web-vite/app/components/shared/layout/RightSidebarDrawer.tsx`
- `apps/web-vite/app/components/shared/layout/sidebar-config.ts`
- `apps/web-vite/app/app/globals.css`
- `apps/web-vite/app/features/**`

## Key Drift To Correct

- `screen-specs/README.md` still describes legacy sidebar assumptions
- persona coverage is incomplete, especially for `platform`
- some existing docs describe routes or sidebar behavior not backed by the current route tree
- some routes use dedicated `features/*/pages/*PageContent.tsx` files, while others still render inline at the route layer; the docs must reflect both patterns accurately

## Desired Outcome

After the refresh:

- route lookup is fast
- persona ownership is explicit
- shell/layout behavior is documented once in the right place
- screen coverage gaps are visible
- cross-cutting docs link directly to the live source files they depend on
- `docs/reference/` becomes dependable enough to use as a first-stop frontend navigation surface

## Verification Strategy

- compare route coverage against `apps/web-vite/app/app`
- compare feature coverage against `apps/web-vite/app/features`
- scan for stale references to removed or inactive structures
- run `git diff --check -- docs/reference docs/plans`

## Implementation Handoff

The next step is an implementation plan that:

1. adds `reference-map/`
2. refreshes top-level entry docs
3. rewrites persona indexes
4. adds missing persona/screen coverage
5. tightens cross-cutting docs around live source-of-truth files
