# Web app migration to coss ui — design

**Date:** 2026-11-09
**Status:** final draft, awaiting owner approval (builder check done; open questions resolved)
**Research basis:** [`docs/20-design/coss-research-2026-11-09.md`](../../20-design/coss-research-2026-11-09.md). Every coss fact below (versions, item names, URLs) comes from it.

## 1. Intent and why

The owner wants the Khanect Omni Health web app (`apps/web-vite`, with the shared `packages/ui` / `@khanect/ui`) to follow **coss** (coss.com, by the Cal.com team) completely. coss is the single source of truth for the look, the components and the patterns, so the app uses whatever coss offers before anything else. The reason: coss is a mature, well-designed shadcn-style system built on Base UI, the stack the app already uses. Following it end to end gives a consistent, current design language, and the team stops maintaining a home-grown variant ("Luma / taupe" preset plus bespoke pieces).

In the owner's words: everything comes from coss, no custom-made things, the latest coss components and patterns, colors and design language followed "through and through", documentation included.

## 2. Goals

1. Every UI primitive in `@khanect/ui` is the coss registry version (`@coss/*`), installed with the shadcn CLI, not hand-written.
2. Every authenticated screen, the auth screens **and the marketing/landing pages** use coss components and coss particles (`@coss/p-*`) wherever a particle exists for the need.
3. The theme is the coss theme: the `@coss/colors-neutral` color tokens (including `info`, `success` and `warning`, plus the chart, code and sidebar tokens), radius `0.625rem`, light and dark.
4. Fonts are coss.com's own brand fonts, **Cal Sans** (sans, used for both body and headings, as on coss.com) and **Paper Mono** (mono). The app follows the Cal Sans typography guide: Bold headings at 64/40/32/24 px; body at 20/16/14 px with 150% line height; no letter-spacing; `font-synthesis: none`; `font-optical-sizing: auto`. This is the owner's decision, and it replaces the registry default of Inter + Geist Mono.
5. Icons are **lucide-react**, the library coss, particles and kloq ship with.
6. Scheduling screens use **kloq** (`@kloq/*`) instead of the hand-built Day/Week/Month timeline views. `ShiftCalendar.tsx` is dead code (it renders random mock shifts, and a test asserts that the schedule route does not use it), so it is deleted, not ported.
7. Project rules and guardrails enforce coss instead of Luma:
   - the `AGENTS.md` Design System section
   - `docs/20-design/*`
   - `scripts/audit-official-ui.mjs`, which runs as the CI `audit-official-ui` job
8. The app keeps working throughout: lint, typecheck, tests, build, the UI audit and the version audit all pass at every stage.

## 3. Non-goals

- **Mobile apps** (`apps/mobile-patient`, `apps/mobile-staff`) are untouched. The owner scoped this to the web application. expo-kloq is unpublished in any case.
- **The paid coss.com API platform** (email, SMS, scheduling API, sign, forms and the rest) is not adopted. Its data is processed in the US and PHI is barred without an Enterprise BAA, which conflicts with DPDP and BLR1 data residency.
- No backend, data-layer, server-function, RLS or routing changes beyond what a component swap forces.
- No new product features. Screens keep their current content and behaviour; only how they are built and how they look changes.
- Origin UI (legacy, Radix-based) is not used.

## 4. Anti-goals (what would make this a failure even if it "works")

- Patient data stored in the browser by kloq. kloq's defaults save events and sample data to `localStorage`, so every kloq instance must be controlled, with `storage={false}` and `defaultEvents={[]}`.
- Any coss asset copied from AGPL sources (`cosscom/coss` `packages/ui` or `apps/site`). Install only from `coss.com/ui/r`, `coss.com/kloq/r` and `coss.com/qnot/r`.
- Hand-made "coss-looking" components where a coss component or particle exists.
- Two sources of theme truth. Today `apps/web-vite/app/globals.css` copies the tokens from `packages/ui`. After the migration the coss tokens live in one place.
- A regression in tenant isolation, auth or accessibility (keyboard, focus, contrast) because of the swap.
- A long-lived half-migrated state where Hugeicons and Lucide, or sonner and coss Toast, coexist indefinitely. Mixed states are allowed only inside a stage, never at the end of the project.

## 5. Constraints

- **Stack:**
  - TanStack Start with Vite+ (run tools as `pnpm exec vp ...` from `apps/web-vite`)
  - React 19.2.7
  - Tailwind CSS v4 (^4.3.1)
  - pnpm + Nx monorepo, conventional commits
- **Base UI:** move from `@base-ui/react` ^1.6.0 to **1.9.0**, pinned at the workspace level, because `@coss/chat` would otherwise pull in 1.8.0.
- **shadcn monorepo rules:** run `add` from `apps/web-vite`. Both `components.json` files must share `style`, `iconLibrary` and `baseColor`. Components install into `packages/ui`.
- **Known CLI pitfalls** (research §7d and §7e):
  - Do **not** run `init @coss/style` or `add @coss/style`. The font step breaks on Vite: it writes the wrong font family names, `@import "geist"` does not resolve, and the root font can turn monospace. Use `add @coss/ui @coss/colors-neutral` and wire fonts by hand:
    - **Cal Sans:** the `cal-sans` npm package (2.1.1, OFL-1.1, loaded with `@import "cal-sans"`), or self-hosted woff2 files from https://github.com/calcom/sans (latest v2.011). The builder chooses, but the result must include the variable upright and italic faces coss.com uses.
    - **Paper Mono:** not on npm (the npm package `paper-mono` is unrelated). Self-host the woff2 files from https://github.com/paper-design/paper-mono with its `OFL.txt` alongside.
    - Do not take either font from `cosscom/coss` (AGPL repo).
    - Remove the IBM Plex Sans, Raleway and JetBrains Mono packages and the `--font-heading` Raleway mapping.
  - `--dry-run` CSS previews are wrong on Tailwind v4, so check the real diff.
  - Composer's `@/lib/composer-editor` import lands in the wrong package.
- **Particle gotchas:**
  - Some particles import `next/link` or hard-code palette colors and hex values. Convert these to TanStack Router `Link` and to semantic tokens when adopting them.
  - The TanStack Table particles target **TanStack Table v9**; the app is on ^8.21.3.
- **kloq:**
  - Peers on React ^19.3.0, but no 19.3-only APIs were found.
  - Vendors 28 modified UI copies.
  - Hard-codes its tokens on `[data-kloq-root]`.
  - Uses its own registry: `"@kloq": "https://coss.com/kloq/r/{name}.json"` in `components.json`.
- **Breakpoint:** coss `useIsMobile` treats `md` as 800px; Tailwind's `md:` is 768px. Align them.
- **Project rules that stay:**
  - tenant isolation
  - the SafeMessage error pattern
  - JWT middleware first
  - semantic tokens only (no hex)
  - `gap-*` over `space-*`
  - `render={...}`, not `asChild` (coss also uses `render`)
- **Verification before done:**
  - `pnpm exec nx affected -t lint,typecheck,test,build --base=master`
  - `pnpm audit:official-ui:strict`
  - `node scripts/audit-versions.mjs --strict`
  - a browser check of the key screens

## 6. Decisions

### Made by the owner

- coss is the single source of truth for everything in the web app, documentation included. Nothing custom.
- Use everything coss offers for free: components, particles and kloq ("KLOQ calendar").
- Fonts: **Cal Sans + Paper Mono**, matching coss.com itself. The owner first chose Inter + Geist Mono and then changed to these.

### My calls (the owner did not object; listed so they can be checked)

- **Icons:** switch to **lucide-react** and retire `@hugeicons/*` and `app/components/icons/hugeicons.tsx`, which 169 files import.
- **Colors:** adopt the coss `info`/`success`/`warning` status tokens and the coss Badge and Alert variants. Drop the "no clinical color tokens" rule.
  - Badge loses `ghost` and `link`. Alert has no `destructive`; it uses `error`.
- **Scope:** includes the marketing/landing pages (`components/landing/`, the `index` and `website.*` routes) and the auth pages.
- **Charts:** coss has no chart component. Keep **Recharts** as the single documented exception, styled only with the coss `--chart-1..5` tokens.
- **Stat/KPI cards and the page kit:** coss has no stat or KPI pattern. Rebuild `page-kit.tsx` (PageSurface, PageHeader, StatCard, DataCard, ContentCard) as thin compositions of coss Card, CardFrame, Frame and Table `variant="card"`, following coss's own Cal.com example app (`AppHeader` and members-page patterns). These compositions are the only "app-level" components, and they contain no styling beyond coss components and tokens.
- **Other gaps:** file upload, kanban and the drag-and-drop dashboard grid have no coss equivalent. Keep their behaviour, rebuilt from coss primitives (Card, Button, Empty, Frame), with no bespoke styling.
- **Removals:** drop the 23 unused components and the ones coss has no counterpart for:
  - aspect-ratio, attachment, bento-grid, bubble, carousel, direction (replaced by `direction-provider`), marker, menubar, message, message-scroller, navigation-menu, native-select, resizable, sonner wrapper
  - item, rebuilt from Frame or Card
- **Renames** follow coss, keeping coss's own legacy aliases where it ships them:
  - dropdown-menu → menu
  - hover-card → preview-card
  - button-group → group
  - input-otp → otp-field
  - sheet → drawer, since coss marks Sheet as legacy
- **Toasts:** sonner → coss Toast (`toastManager`). This affects 36 files and about 67 calls.
- **Command palettes:** cmdk → coss Command, which is items-driven.
- **Date picking:** react-day-picker → `@daypicker/react` via `@coss/calendar` and the date-picker particles.
- **Filter builder:** qnot is **not** adopted now. No screen needs a query builder today; it can be added later.
- **coss Chat/Composer:** not adopted now, because no current screen needs them. The AI assistant screens keep their current structure, rebuilt with coss primitives.
- **kloq is a viewer, not an editor.** The data layer has only one schedule mutation, a status change (`useSetScheduleEventStatusMutation`). Because §3 rules out new features and backend changes, every kloq instance:
  - disables drag-to-create, move and resize;
  - turns off quick-add, design mode, the command palette, ICS copy/export and the Reset control;
  - keeps opening an event, where the existing status-change flow runs;
  - fetches events by visible range with `onRangeChange`.

  Making the calendar editable is a later feature, not part of this migration.
- **Typography reach:** the Cal Sans guide sizes apply to page-level headings and body copy, set through the page-kit compositions and base styles. coss components keep their shipped sizes, including 12px badges and table metadata, so `packages/ui` files never diverge from the registry.
- **Theme provider:** keep the app's own light/dark/system provider in `app/lib/theme/`. coss needs only the `.dark` class, which the provider already toggles.
- **Rollout:** staged, on one feature branch, with each stage green before the next. Proposed order:
  1. foundation (deps, tokens, fonts, icons)
  2. primitives
  3. shell and page kit
  4. screens by area
  5. scheduling on kloq
  6. marketing and auth
  7. rules, docs and audit

  The final stage-by-stage plan is written after approval.
- **Clinical status colors keep their current meaning.** Statuses are mapped one-for-one onto coss variants, with no new color meanings:
  - Whatever is red/destructive today (critical lab flags, critical alerts, cancelled or no-show where it is red now) uses coss `destructive` or `error`.
  - Whatever is neutral today stays neutral (`outline` or `secondary`).
  - coss `info` and `success` are used only where the screen already shows a faint info or success tint.
  - No amber/green triage coding is introduced. Recoloring clinical statuses needs a clinical review and is out of scope. (The owner delegated this call; it is chosen as the patient-safety-preserving option.)
- **Marketing pages become neutral coss.** The owner asked that coss colors and design language be followed throughout, so the landing pages drop the teal, coral and near-black brand palette and the bespoke hero type. They are rebuilt from coss components and tokens with Cal Sans per its guide (no negative tracking). The Khanect logo and copy stay. `audit-official-ui` stops skipping `landing/`. (The owner delegated this call.)
- **Who builds:** this Claude Code session implements the plan directly and verifies each stage, using subagents and workflows for parallel work. The `AGENTS.md` "Planner / Grok Execution Boundary" describes the Pi harness; the owner delegated the choice and this session carries out the build. (The owner delegated this call.)
- **Merging:** each stage merges to `master` as its own PR once CI is green. Production deploys are a manual `workflow_dispatch`, so merging does not ship anything. Production is deployed once, after the last stage. Each stage is cut so it is visually complete on its own: for example, the icon swap happens in one stage across all files, never partly. Each PR rebases on `master` before merging.
- **Plan location:** the implementation plan goes in `docs/40-plans/`, which `AGENTS.md` names as the place for plans.

## 7. Left to the builder

- Which particle fits each screen. Prefer a particle whenever one matches the need.
- How to map the 149 Hugeicons in use onto Lucide equivalents.
- Whether to upgrade TanStack Table to v9 (to use the table particles as-is) or adapt the particles to v8.
- How to wire kloq to the existing appointments and shift data (server functions plus `onCommit` and `onRangeChange`), and whether kloq's vendored UI copies can point at `@khanect/ui`.
- Exact audit-script rules. The intent is that it enforces coss: no Hugeicons, no hex, no non-coss Badge or Alert variants, no `asChild`, and no imports from removed components.
- How to keep test coverage at least where it is. The owner wants thorough tests, so new compositions get tests.
