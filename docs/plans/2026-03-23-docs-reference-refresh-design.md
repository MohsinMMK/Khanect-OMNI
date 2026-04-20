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

- accurate against the live `apps/web` codebase
- faster to navigate by route, persona, feature, and shared shell concern
- explicit about source-of-truth boundaries
- detailed where the code is real, and explicit where documentation coverage is still partial

## Constraints

- Keep `docs/reference/` recognizable and UI-first
- Do not turn it into a second `.planning/codebase/`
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
├── README.md
├── INDEX.md
├── reference-map/
│   ├── README.md
│   ├── routes.md
│   ├── features.md
│   ├── layout-and-shell.md
│   └── source-of-truth.md
├── screen-specs/
│   ├── README.md
│   ├── admin/
│   ├── provider/
│   ├── facilities/
│   ├── fulfillment/
│   └── platform/
├── color-and-theme/
├── spacing-and-layout/
├── typography/
├── components/
├── motion/
├── accessibility/
├── frontend-patterns/
└── mobile/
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
