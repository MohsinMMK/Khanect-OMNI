# AGENTS.md - Khanect Omni Health

> **Agent Instructions** — This file auto-loads at conversation start.  
> **Architecture & ops:** See `CLAUDE.md` | **Deep Dive:** `.planning/codebase/` | **UI:** `docs/reference/`

---

## Project Overview

**Khanect OMNI** is a multi-tenant hospital management platform for 5-10 hospitals in Hyderabad, India. Multi-tenant isolation at hospital level with RLS policies. All patient data stays in India (DPDP Act 2023) — DigitalOcean BLR1 region.

| Component | Tech | Location |
|-----------|------|----------|
| Web Dashboard | TanStack Start + Vite+ (VP) + React 19 | `apps/web-vite/` |
| Patient Mobile | Expo 55 / React Native | `apps/mobile-patient/` |
| Staff Mobile | Expo 55 / React Native | `apps/mobile-staff/` |
| Backend | Go 1.26 + Encore.go | `services/backend/` |
| AI Service | Genkit v1.6.1 + LiveKit | `services/backend/agent/` |
| Database | PostgreSQL 16 (CloudNativePG) | Self-hosted Supabase on DOKS |

---

## Quick Commands

```bash
# Development
pnpm nx run web-vite:dev
pnpm nx run mobile-patient:dev
cd services/backend && encore run

# Verification (MUST run before claiming done)
pnpm nx run-many -t lint,typecheck,test,build --all
pnpm --filter @khanect/web-vite run test:run
pnpm run preflight:release
./scripts/test-backend.sh
encore check --tests

# VP CLI (run from apps/web-vite/)
cd apps/web-vite && pnpm run fmt      # format
cd apps/web-vite && pnpm run staged   # staged files
cd apps/web-vite && pnpm run analyze  # bundle viz
```

---

## Key Directories

### Code
| Path | Purpose |
|------|---------|
| `apps/web-vite/` | TanStack Start web surface |
| `apps/web-vite/app/routes/` | TanStack Router file-based routes |
| `apps/web-vite/app/lib/server-fns/` | Server functions with tenant/audit middleware |
| `apps/web-vite/app/components/` | React components (shell, tables, forms, voice) |
| `apps/mobile-patient/src/app/` | Expo Router app entry, layouts, screens |
| `apps/mobile-staff/src/app/` | Expo Router app entry, layouts, screens |
| `services/backend/` | Go Encore backend and API surface |
| `services/backend/agent/` | AI voice/chat service |
| `packages/api-client/` | tRPC types, Zod schemas |
| `packages/data-layer/` | TanStack Query hooks, Valibot contracts |
| `packages/shared/` | Shared utilities, constants, env loaders |
| `packages/ui/` | Shared UI primitives and components |
| `config/openfga/` | Authorization model and rollout config |
| `supabase/migrations/` | PostgreSQL migrations |
| `scripts/` | Preflight, verification, sync, and helper scripts |

### Documentation
| Path | Purpose |
|------|---------|
| `CLAUDE.md` | Architecture & operating guide |
| `.planning/codebase/` | Deep docs (STACK, ARCHITECTURE, STRUCTURE, CONVENTIONS, TESTING, CONCERNS, INTEGRATIONS) |
| `docs/reference/` | UI/design system |
| `docs/architecture/agents/` | AI agent architecture |
| `docs/auth/` | Authentication |
| `docs/security/` | Security |
| `docs/operations/` | Runbooks |

### Agent Skills (`.agents/skills/`)
| Skill | Use When |
|-------|----------|
| `brainstorming` | Creating features, building components |
| `writing-plans` | Multi-step task planning |
| `subagent-driven-development` | Executing plans with subagents |
| `test-driven-development` | Any feature/bugfix (red-green-refactor) |
| `systematic-debugging` | Bugs, test failures |
| `verification-before-completion` | Before claiming work complete |
| `gsd` | Multi-phase projects, milestones |
| `coss-ui-ux` | Frontend UI with shadcn patterns |
| `ui-ux-pro-max` | Design intelligence & UX review |
| `shadcn` | Managing shadcn/ui components |
| `using-git-worktrees` | Feature work needing isolation |
| `finishing-a-development-branch` | Complete work — merge/PR/cleanup |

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
- **Sidebar:** 200px expanded / 64px collapsed
- **RightSidebar:** 384px (`w-96`)

### Components
```tsx
// Persona-based shell for all dashboard pages
import { AdminSidebar } from '@/components/shell/AdminSidebar'
export default function Page() {
  return (
    <div className="flex">
      <AdminSidebar />
      <main className="flex-1 p-4"><Content /></main>
    </div>
  )
}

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

## Critical Rules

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
- **Store ID:** `01KP6EDQ2TFVPJ70K81EB0EH0M` (staging)
- **Model ID:** `01KP6FG65C69GNAD8M4YW6KA58`
- **Current Mode:** Shadow mode active on staging; enforce-mode production overlay ready. Effectively `disabled` in production until `OPENFGA_*` env vars are set.
- **✅ Server deployed** — 2 replicas in `auth` namespace on DOKS BLR1
- **✅ Model published** — v1.1 published to staging store
- **✅ Model transformer** — `scripts/openfga/transform-model.mjs` uses official `@openfga/syntax-transformer`
- **✅ Tuple sync** — `scripts/openfga/sync-tuples.mjs` covers all 24 types; CronJob manifest ready
- **✅ Canary enforcement** — `OPENFGA_ENFORCE_CANARY_TENANTS` forces enforce per tenant
- **⚠️ Next:** Operator review of shadow logs → runtime env var rollout → enforce mode

### Verification Required
Before claiming work complete, run:
```bash
# Web changes (from apps/web-vite/)
cd apps/web-vite
pnpm exec vp lint
pnpm exec tsc --noEmit -p tsconfig.json --skipLibCheck
pnpm exec vp test --run
pnpm exec vp build

# Or full verification
pnpm nx run-many -t lint,typecheck,test,build --all
```

**Note:** `vp check` is currently broken due to root `vite.config.ts` ES module scope issue. Use `vp lint` + `tsc --noEmit` separately.

---

## Current State (2026-04-21)

**Milestone v0.3 — Phase 03 (Enforcement & Test Debt) COMPLETE** ✅

### Recently Completed
- ✅ **Wave 6 Migration:** `apps/web-vite/src/` → `app/` (424 files). Unified `vite.config.ts` replaces `.mjs` + `vitest.config.mjs` + `tanstack-router.config.ts`.
- ✅ **Documentation Sweep:** 500+ markdown files synced to new paths, auth patterns, and `vp test --run` commands.
- ✅ **Stale File Cleanup:** 62 debug/temp files + 6 empty directories removed; `.gitignore` updated.
- ✅ **Root Test Suite Repair:** Removed stale integration tests importing non-existent `@/lib/auth` module; added missing `react-native-worklets` to mobile apps.
- ✅ **Inpatient Management:** Wards/beds schema, bed board UI, admission/discharge, Go + web tests (239 passing), tenant isolation, audit logging.
- ✅ **Document Storage & Provider Video:** `patient-documents` Storage bucket with RLS, upload/download helpers, signed URLs, `VideoCallDialog` with LiveKit, audit logging.
- ✅ **Enterprise optimization:** Phosphor-only icons, vendor chunk splitting, brotli+gzip, TanStack pins, lazy devtools, VP CLI scripts.
- ✅ **Security hardening:** Backend audit logging, tRPC rate limiting, HTTP security headers, 24h note edit window, break-glass emergency access, ECDSA JWT validation.
- ✅ **OpenFGA:** Shadow mode active on staging; enforce-mode production overlay ready.
- ✅ **LiveKit:** Staging deployed on DOKS BLR1 with latency tracking and DPDP consent gate.
- ✅ **Billing:** Summary UI, payment ledger, scheduled reports, `.xlsx` export.
- ✅ **Mobile clinical workspace:** Vitals, notes, diagnoses, MAR on staff mobile.
- ✅ **Root test suite fix:** Standardized all packages on `vp test --run`; installed `jsdom` for `@khanect/ui`; added `--passWithNoTests` for packages without test files. Full `pnpm nx run-many -t test --all` green (8 projects).
- ✅ **Sprint B — Backend Coverage:** 66 new integration tests across auth middleware, patients, appointments, billing, inpatient. `encore test` fully green.
- ✅ **Revoked user gates:** Backend `EncoreAuthHandler` blocks revoked/suspended/inactive users (403). Frontend login (`client + server`) checks profile status and rejects blocked users. Authenticated layout redirects inactive users to `/account-inactive`. `tenantFunctionMiddleware` and `validateJwtAndGetContext` enforce status checks.
- ✅ **v0.4 — Insurance Claims:** Full data-layer contracts, hooks, query-options, runtime integration, 6 server functions (list, get, create, update, updateStatus, uploadDocument), UI components (ClaimsTable, ClaimStatusBadge, CreateClaimSheet, ClaimDetailSheet, ClaimFilters), route integration in billing page with "Claims" tab.
- ✅ **v0.4 — Lab/Radiology:** `LabResultsTab` with grouped orders, `NewLabOrderDialog` for creating lab orders, integrated into `PatientWorkspace` (tab + quick actions + command palette). Fixed `getOrderResults` runtime bug and added `getLabOrderResultsServerFn` with direct Supabase query.
- ✅ **v0.4 — Cross-Hospital Referrals:** Fixed `ReferralListResponseSchema` to use `ReferralDetailSchema`, added `ReferralDetailSheet`, integrated `CreateReferralModal` into `PatientWorkspace`, updated `ReferralsPanel` to show names instead of IDs.
- ✅ **v0.4 — Component Tests:** 6 new test files covering ClaimsTable (4 tests), LabResultsTab (3 tests), NewLabOrderDialog (3 tests), ReferralsPanel (3 tests), CreateReferralModal (3 tests), ReferralDetailSheet (4 tests). All 20 tests passing.
- ✅ **v0.5 — OpenFGA Model Expansion:** Expanded from 3 types → 24 types covering all domain actions. Generated valid `model.json`. Committed.
- ✅ **v0.5 — Test Hardening:** Vitest sharding config (`VITEST_SHARD`/`VITEST_SHARD_TOTAL`), backend test script (`scripts/test-backend.sh`), CI error message fix.
- ✅ **v0.5 — Tuple Sync Expansion:** `sync-tuples.mjs` now generates tenant relation tuples for all 20 domain-scoped types (billing, staff, document, etc.).
- ✅ **v0.5 — Canary Tenant Enforcement:** `OPENFGA_ENFORCE_CANARY_TENANTS` env var forces enforce mode for specific tenants regardless of global mode. 2 new tests. Expanded `DEFAULT_ENFORCE_ROUTES` with `/ai-insights`, `/ai-assistant`, `/referrals`, `/statistics`, `/voice`, `/engagement/`.
- ✅ **v0.5 — Shadow→Enforce Transition Script:** `scripts/openfga/transition-mode.mjs` validates OpenFGA health, model publishing, tuple sync drift, and outputs safe kubectl patch commands.
- ✅ **v0.5 — Mobile EAS Build Workflow:** `.github/workflows/eas-build.yaml` with change detection, manual dispatch, and graceful skip when `EXPO_TOKEN` unavailable. Store submission checklist created.
- ✅ **v0.5 — OpenFGA Model Transformer:** `scripts/openfga/transform-model.mjs` replaces Go temp script with official `@openfga/syntax-transformer`. Generates clean UTF-8 `model.json` with normalization. `--check` flag for CI gating.
- ✅ **v0.5 — CI Test Sharding:** Web-vite tests split into 4 parallel shards via `VITEST_SHARD`/`VITEST_SHARD_TOTAL`. New `test-web-vite` CI job with matrix strategy. `test:changed` script for local fast feedback.
- ✅ **v0.5 — Playwright E2E Critical Paths:** 6 new spec files (appointment booking, patient registration, bed management, billing/payments, role-based access, break-glass security). Multi-role fixtures with auto-skip on missing test users.
- ✅ **v0.5 — Backend Test Hardening:** Billing claims + read-path tests, appointment tenant isolation, inpatient safety tests, missing-tenant validation across all 4 packages.
- ✅ **v0.5 — Auth Test Fixes:** Fixed JWT `kid` header and `TokenService` middleware initialization in `api_test.go` and `service_test.go`. All 21 backend packages now green.

### Active / Blockers
- ⏸️ **ABDM callback verification:** Needs sandbox credentials.
- 🔄 **OpenFGA enforce:** Shadow mode active. Canary tenant enforcement implemented. Transition script (`scripts/openfga/transition-mode.mjs`) ready. Model transformer (`scripts/openfga/transform-model.mjs`) ensures `model.json` stays in sync with DSL. Blocked on operator review of shadow logs and runtime env var rollout before flipping to enforce.
- ⏸️ **Mobile EAS store submit:** EAS build workflow and store submission checklist ready. Blocked on Apple Developer / Google Play accounts.
- ⏸️ **LiveKit production:** Pending DNS + node firewall + secrets. Observability namespace mismatch RESOLVED.
- ⏸️ **ABDM sandbox verification:** Backend callback HMAC+ECDSA verification fully tested. Blocked on sandbox credentials.

### Test Status
- **Web unit:** 82 Vitest files, ~379 tests (all passing via 4-shard CI)
- **Root tests:** 6 files, 57 tests
- **Web e2e:** 12 Playwright spec files covering auth, patients, schedule, billing, facilities, staff roles, security, a11y, tenant isolation
- **Backend Go:** 72 `*_test.go` files across 21 packages, all passing (`encore test ./...`)
- **Mobile Patient:** 8 test files
- **Mobile Staff:** 10 test files
- **Shared / Packages:** 29 test files
- **Full monorepo:** `pnpm nx run-many -t test --all` — 8/8 projects passing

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

## Reference Quick Links

| Need | Go To |
|------|-------|
| Architecture deep dive | `.planning/codebase/ARCHITECTURE.md` |
| File structure | `.planning/codebase/STRUCTURE.md` |
| Coding standards | `.planning/codebase/CONVENTIONS.md` |
| Testing patterns | `.planning/codebase/TESTING.md` |
| Known issues & tech debt | `.planning/codebase/CONCERNS.md` |
| External integrations | `.planning/codebase/INTEGRATIONS.md` |
| UI tokens | `docs/reference/INDEX.md` |
| Screen specs | `docs/reference/screen-specs/` |
| shadcn compliance | `docs/reference/10-shadcn-compliance.md` |
| Accessibility | `docs/reference/accessibility/` |
| Auth architecture | `docs/auth/architecture.md` |
| Security guides | `docs/security/` |
| Agent architecture | `docs/architecture/agents/` |
| Voice operations | `docs/operations/voice/` |
| ABDM operations | `docs/operations/abdm/` |
| Project roadmap | `.planning/ROADMAP.md` |
| Current state | `.planning/STATE.md` |

---

> **Remember:** Always verify before claiming done. Run tests, typecheck, lint, and build. Never bypass tenant isolation. Security first.
