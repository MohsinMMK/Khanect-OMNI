# AGENTS.md - Khanect Omni Health

> **Agent Instructions — Single Source of Truth**  
> This file auto-loads at conversation start. Covers architecture, ops, design system, skills, GSD workflow, and current state.  
> **Deep Dive:** `.planning/codebase/` (STACK, ARCHITECTURE, STRUCTURE, CONVENTIONS, TESTING, CONCERNS, INTEGRATIONS) | **UI:** `docs/20-design/`

---

## Project Overview

**Khanect OMNI** is a multi-tenant hospital management platform for 5–10 hospitals in Hyderabad, India. Multi-tenant isolation at hospital level with RLS policies. All patient data stays in India (DPDP Act 2023) — DigitalOcean BLR1 region.

| Component | Tech | Location |
|-----------|------|----------|
| Web Dashboard | TanStack Start + Vite+ (VP) + React 19 | `apps/web-vite/` |
| Patient Mobile | Expo 55 / React Native 0.83.0 | `apps/mobile-patient/` |
| Staff Mobile | Expo 55 / React Native 0.83.0 | `apps/mobile-staff/` |
| Backend | Go 1.26 + Encore.go v1.52.1 | `services/backend/` |
| AI Service | Genkit v1.6.1 + LiveKit | `services/backend/agent/` |
| Database | PostgreSQL 16 (CloudNativePG) | Self-hosted Supabase on DOKS BLR1 |

---

## Pi — Coding Agent Harness

This project is developed inside **[Pi](https://pi.dev)** (`@mariozechner/pi-coding-agent`), a minimal terminal coding harness. Pi provides the tool layer (`read`, `bash`, `edit`, `write`, `web_search`, `code_search`, etc.) and skill system that agents use to interact with this codebase.

### Running Pi
```bash
# Global install
npm install -g @mariozechner/pi-coding-agent

# Start in this repo
pi
```

Pi auto-loads `AGENTS.md` at conversation start. Use `/skill:name` to load skills on demand.

### Project Pi Configuration (`.pi/`)

| Path | Purpose |
|------|---------|
| `.pi/gsd/` | GSD workflow agents, hooks, prompts, and workflows |
| `.pi/gsd/agents/` | GSD sub-agent definitions (planner, executor, verifier, etc.) |
| `.pi/gsd/hooks/` | Context monitor, workflow guard, statusline hooks |
| `.pi/gsd/prompts/` | GSD command prompt templates |
| `.pi/gsd/workflows/` | Workflow definitions (cleanup, convergence, etc.) |
| `.pi/batch-history.json` | Taskplane batch execution history |
| `.pi/diagnostics/` | Session diagnostics and event logs |

### Pi Skills Used in This Project

Pi loads skills from `.agents/skills/` (project) and `~/.agents/skills/` (global). Key skills:

| Skill | Use When |
|-------|----------|
| `gsd-next`, `gsd-plan-phase`, `gsd-execute-phase` | GSD workflow steps |
| `shadcn` | Adding, fixing, or styling shadcn/ui components |
| `coss-ui-ux` | Frontend UI/UX implementation and restyling |
| `saas-ui-master` | Design system, color palettes, theming decisions |
| `livekit-agents` | Building voice AI agents |
| `test-driven-development` | Writing tests before implementation |
| `systematic-debugging` | Debugging test failures or unexpected behavior |
| `using-superpowers` | Discovering and loading skills dynamically |
| `verification-before-completion` | Pre-commit verification checks |
| `simplify` | Code review and optimization passes |

> **Tip:** Use `/skill:using-superpowers` or type `find-skills` to discover available skills dynamically.

### Pi Tools Available

Pi exposes these tools to agents working on this codebase:

| Tool | Purpose |
|------|---------|
| `read` | Read file contents (text + images) |
| `bash` | Execute shell commands (ls, grep, find, test, build, etc.) |
| `edit` | Precise string replacement in files |
| `write` | Create or overwrite files |
| `web_search` | Web research via Perplexity/Exa/Gemini |
| `code_search` | Code examples and API docs from GitHub, Stack Overflow |
| `fetch_content` | Extract readable content from URLs, YouTube, GitHub repos |
| `Agent` / `dispatch_agent` | Spawn subagents for parallel or isolated work |
| `ralph_start` / `ralph_done` | Iterative development loops with checkpoints |

### Pi Sessions & Context

- **Session branching:** Use `/branch` to fork a conversation thread
- **Compaction:** Use `/compact` to summarize context when approaching token limits
- **Context files:** Pi loads `AGENTS.md` automatically; additional context can be loaded via `/include <path>`
- **MCP integration:** Profile-based MCP gateway via `.mcp.json` — see MCP Server Configuration section for Pi `mcp` tool usage

---

## Architecture

```text
Client (web/mobile) -> Server Functions -> Supabase + Go backend
                        \-> /api/ai/* endpoints on Go agent service
```

- **Web:** TanStack Start + Vite+ (`vp`) + React 19. `vite` is aliased to `@voidzero-dev/vite-plus-core` via pnpm overrides. **Always run Vite+ tools through `vp`** from `apps/web-vite/`. `__root.tsx` renders the full HTML shell with `<HeadContent />` and `<Scripts />`. `app/client.tsx` hydrates `document` via `StartClient`.
- **Mobile:** Expo 55 / React Native — patient + staff apps.
- **Backend:** Go modular monolith with Encore.go. Services: `auth`, `tenant`, `rbac`, `patients`, `appointments`, `billing`, `inventory`, `reports`, `abdm`, `jobs`, `security`, `observability`, `agent`, `inpatient`, `mobile`, `referrals`, `fulfillment`.
- **AI:** Go `agent` service using Genkit v1.6.1, LiveKit voice gateway (`server-sdk-go/v2`).
- **Database:** CloudNativePG (PG 16) in-cluster on DOKS BLR1 — 8 Encore databases + 1 Supabase web database. Self-hosted Supabase (GoTrue, PostgREST, Realtime, Kong). Migrations in `supabase/migrations/` + `services/backend/*/migrations/`.
- **Auth:** Supabase Auth (GoTrue) for JWT; OpenFGA fine-grained authorization at `config/openfga/` (env-gated; `shadow` mode active in production, `enforce` pending operator review).

### Key Codebase Folders

| What | Where |
|---|---|
| Web surface | `apps/web-vite/` |
| Routes | `apps/web-vite/app/routes/` — TanStack Router file-based routing |
| Server functions | `apps/web-vite/app/lib/server-fns/` — `createServerFn` with tenant/audit middleware |
| Server data | `apps/web-vite/app/lib/server/` — Supabase query helpers (server-only) |
| Shell / Layout | `apps/web-vite/app/components/shell/` — AppShell, TopNav, AppSidebar, RightSidebarDrawer |
| Components | `apps/web-vite/app/components/` — tables, forms, voice, ai |
| Auth | `apps/web-vite/app/lib/auth/` — role guards, OpenFGA client |
| Mobile patient | `apps/mobile-patient/src/app/` — Expo Router layouts, screens, flows |
| Mobile staff | `apps/mobile-staff/src/app/` — Expo Router layouts, screens, flows |
| Data layer | `packages/data-layer/` — tenant-safe hooks, Valibot contracts, query keys |
| API client | `packages/api-client/` — tRPC types, Zod schemas |
| Shared | `packages/shared/` — validators, env loaders, constants, types, Supabase helpers |
| UI package | `packages/ui/` — shadcn/ui components (see shadcn/ui section below) |
| OpenFGA auth | `apps/web-vite/app/lib/auth/openfga-client.ts` |
| OpenFGA model | `config/openfga/authorization-model.fga` + `config/openfga/lifecycle.json` |
| Agent service | `services/backend/agent/` — Genkit + LiveKit voice and chat |
| Backend root | `services/backend/` — Encore app, Go services, infra configs |
| DB migrations | `supabase/migrations/` + `services/backend/*/migrations/` |

---

## Agent Skills

This project has **35+ skills** across `.agents/skills/` and `.claude/skills/`.  
Key skill categories:

| Category | Skills |
|----------|--------|
| **GSD / Project Management** | `gsd`, `gsd-next`, `gsd-plan-phase`, `gsd-execute-phase`, `gsd-verify-work`, `writing-plans`, `executing-plans`, `verification-before-completion` |
| **Frontend / UI** | `coss-ui-ux`, `ui-ux-pro-max`, `shadcn`, `saas-ui-master`, `web-design-guidelines`, `building-native-ui` |
| **Testing & Quality** | `test-driven-development`, `systematic-debugging`, `receiving-code-review`, `requesting-code-review` |
| **Mobile / Expo** | `expo-deployment`, `expo-cicd-workflows`, `expo-dev-client`, `expo-tailwind-setup`, `upgrading-expo`, `use-dom`, `expo-api-routes` |
| **AI / Voice** | `livekit-agents`, `brainstorming`, `subagent-driven-development` |
| **DevOps / Infra** | `using-git-worktrees`, `finishing-a-development-branch`, `dispatching-parallel-agents` |
| **Discovery** | `find-skills`, `using-superpowers` |

> To discover skills dynamically, use the `find-skills` skill or browse `.agents/skills/`.

### GSD Templates (`.gsd/templates/`)
- `accessibility-checklist.md` — WCAG 2.1 AA compliance
- `hipaa-checklist.md` — PHI handling & compliance
- `frontend-checklist.md` — Security, performance, mobile
- `frontend-execution.md` — Web/mobile implementation
- `backend-execution.md` — API/database implementation
- `design-execution.md` — Design tokens & components

---

## Design System Standards

### Layout & Spacing
- **Padding:** 16px (`p-4`) — enforced by layout components
- **Spacing:** Use `gap-*` NOT `space-y-*` or `space-x-*`
- **Sidebar:** 240px expanded / 64px collapsed
- **RightSidebar:** 480px (`w-[480px]` drawer panel) — opens on demand from the top navbar, no persistent rail

### Components
```tsx
// Shell layout — AppShell wraps all authenticated routes
import { AppShell } from '@/components/shell/AppShell'
export default function Page() {
  return <AppShell><Content /></AppShell>
}

// Persona sidebar config drives the left nav
import { adminSidebarConfig } from '@/components/shell/admin-sidebar-config'
// Dropdown groups: flat items + collapsible sub-menus
// See: SidebarNavDropdown, isDropdownItem(), SidebarMenuSub

// Component pattern
import { cn } from '@khanect/ui'
export function Button({ className, ...props }: ButtonProps) {
  return <button className={cn('base-classes', className)} {...props} />
}
```

### Tokens
- **Colors:** Semantic OKLCH (`bg-card`, `text-foreground`, `border-input`)
- **Themes:** emerald (default), sky, teal — runtime switchable
- **Icons:** Phosphor only via `@phosphor-icons/react` — `lucide-react` and `@radix-ui/react-icons` removed. All icons use `createIcon()` factory in `app/components/icons/phosphor.tsx`
- **No hardcoded values:** Use Tailwind tokens or semantic CSS variables

---

## shadcn/ui Components (Monorepo Pattern)

This project uses the official shadcn/ui **monorepo pattern**. All UI components live in `packages/ui/` and are exported through `@khanect/ui`.

### Import Pattern

```tsx
// ✅ Barrel import — most common
import { Button, Card, CardHeader, Badge } from "@khanect/ui";
import { cn } from "@khanect/ui";

// ✅ Sub-path import — for tree-shaking granularity
import { Button } from "@khanect/ui/components/button";
import { cn } from "@khanect/ui/lib/utils";
import { useIsMobile } from "@khanect/ui/hooks/use-mobile";
```

### Adding New Components

```bash
cd apps/web-vite
pnpm dlx shadcn@latest add button card dialog
pnpm dlx shadcn@latest add @magicui/bento-grid
```

The CLI automatically installs to `packages/ui/src/components/`, updates `packages/ui/src/index.ts`, and handles dependencies.

### Available Components
`alert`, `avatar`, `badge`, `bento-grid`, `button`, `card`, `chart`, `checkbox`, `collapsible`, `command`, `dialog`, `dropdown-menu`, `input`, `label`, `progress`, `scroll-area`, `select`, `separator`, `sheet`, `sidebar`, `skeleton`, `table`, `tabs`, `textarea`, `tooltip`

### Component Configuration

**`apps/web-vite/components.json`:** aliases `ui` → `@khanect/ui`, `utils` → `@khanect/ui/lib/utils`, `hooks` → `@khanect/ui/hooks`

**`packages/ui/components.json`:** aliases `components` → `@khanect/ui/components`, `utils` → `@khanect/ui/lib/utils`, `hooks` → `@khanect/ui/hooks`

---

## Critical Rules & Conventions

### Security & Compliance
| Rule | Status |
|------|--------|
| ✅ Never bypass tenant isolation | RLS policies enforce this |
| ✅ Never expose internal errors | Use SafeMessage pattern |
| ✅ Never store secrets in code | Use env vars only |
| ✅ Never skip JWT validation | Required on all API routes |
| ✅ All patient data in India | DPDP Act 2023 compliance |

### OpenFGA Authorization
- **Model:** `config/openfga/authorization-model.fga`
- **Production Store ID:** `01KMAFXRDVDKGQAP3VQT11STQD` (name: `khanect-omni`)
- **Production Model ID:** `01KMAFYH20WW80C93MFG644649`
- **Current Mode:** `shadow` mode active on production. Canary tenant enforcement (`OPENFGA_ENFORCE_CANARY_TENANTS`) implemented. Runtime env vars (`OPENFGA_API_URL`, `STORE_ID`, `MODEL_ID`, `API_TOKEN`) are rolled out in `apps-production`.
- **Server deployed** — 2 replicas in `auth` namespace on DOKS BLR1
- **Model published** — v1.1 published to production store
- **Model transformer** — `scripts/openfga/transform-model.mjs` uses official `@openfga/syntax-transformer`
- **Tuple sync** — `scripts/openfga/sync-tuples.mjs` covers all 24 types; CronJob manifest ready
- **Canary enforcement** — `OPENFGA_ENFORCE_CANARY_TENANTS` forces enforce per tenant
- **Next:** Operator review of shadow logs → enforce mode

### General Conventions
- **Commits:** Conventional commits (`feat`, `fix`, `refactor`, `test`, `docs`, `chore`) with scope
- **Toolchain:** pnpm + Nx — do not use Bun (`bun.lock` gitignored)
- **API:** App traffic via server functions; AI endpoints on Go under `/api/ai/*`
- **Auth flow:** `jwtInterceptorMiddleware` → `tenantFunctionMiddleware` → JWT validation → tenant context → authorization. `jwtInterceptorMiddleware` is required for cross-origin auth.
- **OpenFGA modes:** `disabled` | `shadow` | `enforce`
- **Icons:** Phosphor only (`@phosphor-icons/react`) — no Lucide or Radix
- **UI system:** shadcn/Base UI, semantic OKLCH tokens (`emerald`, `sky`, `teal`)
- **Build:** Vendor chunk splitting, brotli+gzip, lazy devtools, intent preloading
- **Error handling:** SafeMessage pattern, error boundaries, correlation IDs

### What NOT to Do
- Never bypass tenant isolation — all queries MUST go through RLS
- Never expose internal error details to clients
- Never store secrets in code
- Never skip JWT validation in API routes
- Never commit `.env` files or API keys

---

## Current State

**Milestone v0.5 COMPLETE** ✅ | **Production Hardening v0.6-op COMPLETE** ✅ | **Feature Velocity v0.7 COMPLETE** ✅  
For full milestone details, active blockers, and infrastructure status, see `.planning/STATE.md` and `.planning/ROADMAP.md`.

### Historical Milestones

#### v0.3 — Enforcement & Test Debt
- **Wave 6 Migration:** `apps/web-vite/src/` → `app/` (424 files). Unified `vite.config.ts` replaces `.mjs` + `vitest.config.mjs` + `tanstack-router.config.ts`. Documentation sweep (500+ markdown files) and stale file cleanup (62 files + 6 dirs).
- **Root Test Suite Repair:** Removed stale integration tests importing non-existent `@/lib/auth` module; added missing `react-native-worklets@0.8.0` to mobile apps.
- **Inpatient Management:** Wards/beds schema, bed board UI, admission/discharge flows, backend Go tests + web server-function tests (239 passing), tenant isolation, `data_write` audit logging.
- **Document Storage & Provider Video:** `patient-documents` Supabase Storage bucket with RLS, upload/download helpers, signed URLs, `VideoCallDialog` with LiveKit, audit logging for video calls.
- **Enterprise optimization:** Phosphor icons only (Lucide/Radix removed), vendor chunk splitting, brotli+gzip compression, TanStack versions pinned, lazy devtools, VP CLI scripts (`fmt`, `staged`, `analyze`).
- **Platform admin:** `_platform` route group with cross-tenant hospital/staff CRUD.
- **Security hardening:** Backend audit logging across 5 domain services, tRPC rate limiting (Redis + fallback), HTTP security headers, server-side 24h clinical note edit window, break-glass emergency access, ECDSA JWT validation.
- **OpenFGA:** Shadow mode active; enforce-mode overlay ready. Model published to store.
- **LiveKit:** Production deployed on DOKS BLR1 (`voice.khanect.com`) with latency tracking and DPDP consent gate.
- **Billing:** Summary UI, payment ledger, scheduled reports, `.xlsx` export via `excelize/v2`, Supabase Storage buckets.
- **Mobile clinical workspace:** Vitals, notes, diagnoses, MAR on staff mobile with WatermelonDB v2.

#### v0.4 — Clinical & Financial Features
- **Insurance Claims:** Full data-layer contracts, hooks, query-options, runtime integration, 6 server functions (list, get, create, update, updateStatus, uploadDocument), UI components (ClaimsTable, ClaimStatusBadge, CreateClaimSheet, ClaimDetailSheet, ClaimFilters), route integration in billing page with "Claims" tab.
- **Lab/Radiology:** `LabResultsTab` with grouped orders, `NewLabOrderDialog` for creating lab orders, integrated into `PatientWorkspace` (tab + quick actions + command palette). Fixed `getOrderResults` runtime bug and added `getLabOrderResultsServerFn` with direct Supabase query.
- **Cross-Hospital Referrals:** Fixed `ReferralListResponseSchema` to use `ReferralDetailSchema`, added `ReferralDetailSheet`, integrated `CreateReferralModal` into `PatientWorkspace`, updated `ReferralsPanel` to show names instead of IDs.
- **Component Tests:** 6 new test files covering ClaimsTable (4 tests), LabResultsTab (3 tests), NewLabOrderDialog (3 tests), ReferralsPanel (3 tests), CreateReferralModal (3 tests), ReferralDetailSheet (4 tests). All 20 tests passing.

#### v0.5 — Authorization Hardening & Test Infrastructure
- **OpenFGA Model Expansion:** Expanded from 3 types → 24 types covering all domain actions. Generated valid `model.json`. Committed.
- **Test Hardening:** Vitest sharding config (`VITEST_SHARD`/`VITEST_SHARD_TOTAL`), backend test script (`scripts/test-backend.sh`), CI error message fix.
- **Tuple Sync Expansion:** `sync-tuples.mjs` now generates tenant relation tuples for all 20 domain-scoped types (billing, staff, document, etc.).
- **Canary Tenant Enforcement:** `OPENFGA_ENFORCE_CANARY_TENANTS` env var forces enforce mode for specific tenants regardless of global mode. 2 new tests. Expanded `DEFAULT_ENFORCE_ROUTES` with `/ai-insights`, `/ai-assistant`, `/referrals`, `/statistics`, `/voice`, `/engagement/`.
- **Shadow→Enforce Transition Script:** `scripts/openfga/transition-mode.mjs` validates OpenFGA health, model publishing, tuple sync drift, and outputs safe kubectl patch commands.
- **Mobile EAS Build Workflow:** `.github/workflows/eas-build.yaml` with change detection, manual dispatch, and graceful skip when `EXPO_TOKEN` unavailable. Store submission checklist created.
- **OpenFGA Model Transformer:** `scripts/openfga/transform-model.mjs` replaces Go temp script with official `@openfga/syntax-transformer`. Generates clean UTF-8 `model.json` with normalization. `--check` flag for CI gating.
- **CI Test Sharding:** Web-vite tests split into 4 parallel shards via `VITEST_SHARD`/`VITEST_SHARD_TOTAL`. New `test-web-vite` CI job with matrix strategy. `test:changed` script for local fast feedback.
- **Playwright E2E Critical Paths:** 6 new spec files (appointment booking, patient registration, bed management, billing/payments, role-based access, break-glass security). Multi-role fixtures with auto-skip on missing test users.
- **Backend Test Hardening:** Billing claims + read-path tests, appointment tenant isolation, inpatient safety tests, missing-tenant validation across all 4 packages.
- **Auth Test Fixes:** Fixed JWT `kid` header and `TokenService` middleware initialization in `api_test.go` and `service_test.go`. All 21 backend packages now green.

#### v0.6-op — Production Hardening
- **Sidebar / Shell Refactor** — Complete adversarial cleanup review applied ✅
  - `TopNav.tsx` replaces `MobileHeader` on all breakpoints; right sidebar rail removed entirely
  - Admin sidebar restructured: 7 root tabs + 3 dropdown groups (Engagement, Compliance, AI & Tools)
  - Icon sizing standardized: nav 20px (`size-5`), body 16px (`text-base`), sidebar labels 14px (`text-sm`)
  - Sidebar widths: 240px expanded / 64px collapsed; drawer gap 16px on all sides
  - `SidebarShell.tsx` deleted (orphaned); nested `<main>` fixed; `as any` casts documented as known pattern
  - Keyboard a11y fixed in settings; React key collision resolved; notification dot made conditional
- **Web-vite production deployment** — 2 replicas running at `omni.khanect.com` ✅
  - Fixed `@tanstack/react-start/server` client bundle leak via `.server.ts` convention
  - Created `infra/docker/web-vite-start.mjs` Node.js HTTP wrapper for TanStack Start handler
  - Single-stage Dockerfile (pnpm symlinks don't survive cross-stage COPY)
  - Health/readiness probes: `curl /api/health` → `{"status":"ok"}`
  - **CRITICAL FIX:** `web-vite-env` K8s secret was empty — patched with correct Supabase, API, LiveKit, OpenFGA values. Deployment restarted.
  - **CRITICAL FIX:** NetworkPolicy `allow-ingress-nginx` blocked port 3000 — patched live and in manifest (`infra/k8s/base/network-policies.yaml`)
- **Bundle optimization (Batch A–D)** — Production build output reduced **65%** (20.2MB → 7.0MB) ✅
  - Disabled production source maps (`sourcemap: false`) — -88% source map size
  - Removed unused `@fontsource-variable/inter` import — -200KB JS/CSS
  - `gcTime` reduced 30min → 5min in query client — lower memory pressure
  - Router prefetch upgraded `intent` → `viewport` — faster perceived load
  - `font-display: swap` added — eliminates FOIT
  - `VideoCallDialog` lazy-loaded with Suspense — LiveKit only loads on demand
  - Rolldown code-splitting groups for `livekit` and `ui` vendor chunks
- **LiveKit dedicated TURN LB** — `livekit-turn-blr1` at `209.38.127.32`, DNS `turn.voice.khanect.com` ✅
- **Backend LiveKit config** — Patched with internal K8s service URL (`livekit-livekit-server.voice.svc.cluster.local:80`) ✅
- **OpenFGA enforce rollout** — Production store active (`01KMAFXRDVDKGQAP3VQT11STQD`), model published, runtime env vars deployed, `shadow` mode. Kustomize overlay fixed from `enforce` → `shadow`. Blocked on operator review before flipping to `enforce` ⏸️

#### v0.7 — Feature Velocity Sprint (30 features across 6 phases)
- **Phase 01 — Shell & Navigation:** Global Command Palette (Cmd+K), Notification Center, Recent Activity widget, Keyboard Shortcuts overlay, Right Sidebar AI Assistant panel
- **Phase 02 — Settings Hardening:** General Settings persistence, Notification Preferences backend, Reminder Settings backend, Integration Settings validation, Profile Settings backend
- **Phase 03 — Patient Management:** Advanced Patient Filters, Bulk Patient Actions, Vitals Tracking widget, Clinical Notes tab, Medication History widget
- **Phase 04 — Clinical & Operations:** Bed Board view, Lab Results widget, Task Management Kanban board, Staff Shift Calendar, Inventory Alert widget
- **Phase 05 — Billing & Compliance:** Invoice Export (PDF), Claims Processing workflow, Audit Log Viewer, Consent Manager, Anonymization Manager
- **Phase 06 — AI & Engagement:** Real AI Chat integration, Smart Alert Rules, Health Education widget, Appointment Reminders Manager, Health Timeline visualization

### Active / Blockers
- 🔄 **OpenFGA enforce:** Shadow mode active. Canary tenant enforcement implemented. Transition script ready. Runtime env vars deployed. Blocked on operator review of shadow logs before flipping to `enforce`.
- ⏸️ **ABDM callback verification:** Blocked — needs sandbox credentials.
- ⏸️ **Mobile EAS store submit:** Blocked — pending Apple/Google Developer accounts.
- ✅ **LiveKit production:** Deployed in `voice` namespace, 2 replicas, TURN LB at `209.38.127.32` (`turn.voice.khanect.com`). Backend patched with internal K8s service URL.
- ✅ **Web-vite production:** 2 replicas running at `omni.khanect.com`. Health/ready probes passing.
- ✅ **Staging removal:** All staging namespaces (`apps-staging`, `voice-staging`), DOCR tags, and DNS records deleted. Savings ~$19/mo.

### Test Status
- **Web unit:** 82 Vitest files, ~379 tests (4-shard CI)
- **Root tests:** 6 files, 57 tests
- **Web e2e:** 12 Playwright spec files (auth, patients, schedule, billing, facilities, staff roles, security, a11y, tenant isolation)
- **Backend Go:** 72 `*_test.go` files across 21 packages, all passing
- **Mobile Patient:** 8 test files
- **Mobile Staff:** 10 test files
- **Shared / Packages:** 29 test files
- **Full monorepo:** `pnpm nx run-many -t test --all` — 8/8 projects passing

---

## Commands

```bash
# Development
pnpm nx run web-vite:dev
pnpm nx run mobile-patient:dev
pnpm nx run mobile-staff:dev
cd services/backend && encore run

# Verification (MUST run before claiming done)
pnpm nx run-many -t lint,typecheck,test,build --all
pnpm --filter @khanect/web-vite run test:run
pnpm run preflight:release
./scripts/test-backend.sh
encore check --tests

# E2E (Playwright — 12 committed spec files)
pnpm --filter @khanect/web-vite exec playwright test --project=chromium

# VP CLI (from apps/web-vite/)
cd apps/web-vite && pnpm run fmt      # format
cd apps/web-vite && pnpm run staged   # staged files
cd apps/web-vite && pnpm run analyze  # bundle viz
```

**Note:** `vp check` runs format + lint. Run `tsc --noEmit` separately for typecheck. Both pass cleanly.

---

## Infrastructure & CI/CD

### Hosting Split
| What | Where |
|------|-------|
| Web App (TanStack Start) | DOKS BLR1 — `apps-production` |
| Domain & DNS | Hostinger |
| CI Runners + Monitoring | Hostinger VPS (`194.164.149.3`) |
| Backend (Go Encore) | DOKS BLR1 — same namespaces, cluster `333fde02-fa8d-421a-9df6-245640e1fb11` |
| Supabase Services | DOKS BLR1 — `supabase` namespace, `db.khanect.com` |
| PostgreSQL | CloudNativePG in-cluster, PG 16, 10 databases |
| Redis | DOKS BLR1 — `data` namespace, Redis 7.4 StatefulSet |

### CI/CD
- **Runners:** 2× self-hosted on Hostinger VPS, 3GB RAM each
- **NX Affected:** Only builds changed projects (PR vs base, push vs HEAD~1)
- **Check status:** `gh run list --limit 3` or `bash scripts/check-ci.sh`
- **Deploy Production:** `encore build docker --config infra-config` → DOCR → DOKS
- **Deploy Production:** Manual `workflow_dispatch` with confirmation gate

### Known Tech Debt
See `.planning/codebase/CONCERNS.md` for the full audit (tech debt, security risks, performance bottlenecks, fragile areas, and test coverage gaps).

Key items:
- OpenFGA server deployed in `auth` namespace, production store active (`01KMAFXRDVDKGQAP3VQT11STQD`), model published — currently `shadow` mode, blocked on operator review before `enforce`
- LiveKit production deployed — TURN LB at `209.38.127.32`, backend configured with internal service URL
- Platform admin area has targeted tests, broader coverage incomplete
- `packages/api-client` and `packages/ui` lack dedicated unit tests
- Encore Cloud auto-deploy disabled (manual only)
- Web-vite full test suite (~380 tests) takes ~280s; use `--shard=N/4` for local fast feedback
- Large untested Go files: `reports/service.go` (1,285 lines), `rbac/permissions.go` (703 lines), `abdm/repository.go` (629 lines), `security/jwt/validator.go` (470 lines)

---

## Secret Management

**Local dev:** `cp .env.example .env.local` — needs `SUPABASE_SERVICE_ROLE_KEY` and `UPSTASH_REDIS_REST_TOKEN`.

**Production secrets:**
- CI/CD → GitHub Secrets
- DOKS runtime → K8s Secrets (`web-vite-env`, service secrets)
- Supabase JWT source of truth → `scripts/generate-supabase-jwt.sh`
- Hostinger VPS → runner-local credentials only

**Never commit `.env.local` to git.**

---

## MCP Server Configuration (Docker MCP Toolkit)

Profile-based gateway wrapper (`C:\Users\Acer\.docker\mcp\mcp-gateway-wrapper.ps1`) switches enabled servers via `MCP_PROFILE`.

| Profile | Enabled Servers | Tool Count |
|---------|-----------------|------------|
| `lean` (default) | context7, fetch, tavily, prometheus | 20 |
| `platform` | kubernetes, terraform, hostinger-mcp-server | 156 |
| `observability` | grafana, prometheus | 62 |
| `content` | obsidian, tavily, context7, fetch | 26 |
| `all` | all 11 servers | 251 |

### Pi MCP Integration

Pi connects to MCP servers via the **`mcp` tool** (gateway to Docker MCP toolkit). Pi auto-discovers MCP tools from configured servers and exposes them as native tools.

| Pi Command | Purpose |
|------------|---------|
| `mcp({ server: "name" })` | List tools from a server |
| `mcp({ tool: "name", args: "{}" })` | Call an MCP tool |
| `mcp({ search: "query" })` | Search MCP tools by name/description |
| `mcp({ describe: "tool_name" })` | Show tool parameters |
| `mcp({ connect: "server-name" })` | Connect and refresh metadata |
| `mcp({ action: "ui-messages" })` | Retrieve UI session messages |

**Example:**
```typescript
// List tools from supabase MCP server
mcp({ server: "supabase" })

// Call a specific tool
mcp({ tool: "supabase_query", args: '{"table":"patients"}' })

// Search for a tool
mcp({ search: "kubernetes pod" })
```

**Mode precedence:** `tool (call)` > `connect` > `describe` > `search` > `server (list)` > `action` > nothing (status)

### Client Configurations
- **Pi** — `.mcp.json` in repo root (auto-loaded)
- **Kimi CLI** — `C:\Users\Acer\.kimi\mcp-docker.json`
- **Claude Code** — `C:\Users\Acer\.claude\settings.json`
- **Codex CLI** — `C:\Users\Acer\.codex\mcp.json`
- **OpenCode** — `C:\Users\Acer\.opencode\opencode.json`

### Usage
```powershell
# Set profile and start Pi (auto-loads .mcp.json)
$env:MCP_PROFILE = "platform"
pi

# Or with explicit config
pi --mcp-config-file .mcp.json
```

### Dynamic MCP Tools (always available in Pi)
- `mcp-find`, `mcp-add`, `mcp-remove`, `mcp-config-set`, `mcp-exec`, `code-mode`

> **Important:** `mcp-add` and `mcp-remove` are **session-scoped**.

---

## Common Patterns

### Vite+ Rule
> **Agent rule:** Whenever you need to run `vite`, `vitest`, `rolldown`, or any other Vite+ bundled tool, run it through `vp` from `apps/web-vite/` (`cd apps/web-vite; pnpm exec vp <command>`). Use `pnpm exec vp --help` to discover available commands.

### Server Function
```ts
import { jwtInterceptorMiddleware, tenantFunctionMiddleware } from './middleware';

export const getPatients = createServerFn({ method: 'GET' })
  .middleware([jwtInterceptorMiddleware, tenantFunctionMiddleware])
  .handler(async ({ context }) => {
    // context.userId, context.tenantId, context.role available
    return fetchPatients(context.tenantId)
  });
```

**Important:** `jwtInterceptorMiddleware` must be **first** in the middleware chain.

### Error Handling
```ts
// Never expose internal errors
throw new Error('Failed to load patient')
```

### Commits
```
feat(schedule): add appointment booking
fix(auth): resolve JWT expiration
refactor(billing): simplify invoice generation
test(dashboard): add control tower tests
docs(api): update server function docs
```

---

## GSD Quick Start

### Canonical Trigger
Type exactly: `GSD START`

### Required Agent Behavior
When a user says `GSD START`, the agent must:
1. Treat the upstream GSD repo and this repo's local `.claude` GSD files as the source of truth.
2. Prefer this repo's local GSD command and workflow files under `.claude/commands/gsd/` and `.claude/get-shit-done/workflows/`.
3. Load the matching GSD command file before taking any action.
4. Load the workflow referenced by that command before summarizing, planning, or asking follow-up questions.
5. State the active GSD command and current workflow step explicitly.
6. If the user only says `GSD START` with no other command, default to the repo-local `gsd:next` command/workflow.

### Short Form For New Chats
If a model does not automatically follow the `GSD START` trigger, use:
```text
GSD START. Use this repo's local .claude GSD files plus the upstream GSD repo as source of truth. Load the matching GSD command and workflow first, state the active workflow step, then continue.
```

---

## Documentation Reference

### Architecture & Codebase Deep Dives
| Need | Go To |
|------|-------|
| Tech stack details | `.planning/codebase/STACK.md` |
| Architecture overview | `.planning/codebase/ARCHITECTURE.md` |
| File structure conventions | `.planning/codebase/STRUCTURE.md` |
| Coding standards | `.planning/codebase/CONVENTIONS.md` |
| Testing patterns | `.planning/codebase/TESTING.md` |
| Known issues & tech debt | `.planning/codebase/CONCERNS.md` |
| External integrations | `.planning/codebase/INTEGRATIONS.md` |

### Documentation Hub
All docs live under `docs/` with a flat numbered structure. See **`docs/README.md`** for the full map. Quick links:

| Need | Go To |
|------|-------|
| Design system / screen specs | `docs/20-design/index.md` |
| Auth, security & OpenFGA | `docs/10-system/auth-and-security.md` |
| System & agent architecture | `docs/10-system/architecture.md` |
| API endpoints | `docs/10-system/api.md` |
| Database schema / RLS | `docs/10-system/database.md` |
| Voice / ABDM / deployment ops | `docs/30-runbooks/voice.md` |
| Troubleshooting | `docs/30-runbooks/troubleshooting.md` |
| Mobile architecture | `docs/20-design/mobile.md` |
| Onboarding | `docs/00-start/onboarding.md` |
| Implementation plans | `docs/40-plans/README.md` |
| Historical docs | `docs/_archive/README.md` |

---

> **Remember:** Always verify before claiming done. Run tests, typecheck, lint, and build. Never bypass tenant isolation. Security first.
