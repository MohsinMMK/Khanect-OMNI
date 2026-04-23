# AGENTS.md - Khanect Omni Health

> **Agent Instructions** — This file auto-loads at conversation start.  
> **Architecture & ops:** See `CLAUDE.md` | **Deep Dive:** `.planning/codebase/` | **UI:** `docs/reference/`

---

## Project Overview

**Khanect OMNI** is a multi-tenant hospital management platform for 5–10 hospitals in Hyderabad, India. Multi-tenant isolation at hospital level with RLS policies. All patient data stays in India (DPDP Act 2023) — DigitalOcean BLR1 region.

For the full architecture overview (components, tech stack, hosting), see **`CLAUDE.md`**.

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

**Note:** `vp check` runs format + lint. Run `tsc --noEmit` separately for typecheck. Both pass cleanly.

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
| `AGENTS.md` | Agent instructions, skills, design system, current state |
| `.planning/codebase/` | Deep docs (STACK, ARCHITECTURE, STRUCTURE, CONVENTIONS, TESTING, CONCERNS, INTEGRATIONS) |
| `docs/reference/` | UI/design system, tokens, patterns, screen specs |
| `docs/architecture/agents/` | AI agent architecture |
| `docs/auth/` | Authentication flows, server functions, troubleshooting |
| `docs/security/` | Security, OpenFGA, secret management, tenant isolation |
| `docs/operations/` | Operational runbooks (ABDM, voice/LiveKit, mobile) |
| `docs/api/` | Backend API endpoints and service structure |
| `docs/database/` | Schema, RLS policies, multi-tenant data isolation |
| `docs/mobile/` | Mobile app architecture and patterns |
| `docs/onboarding/` | New developer setup |
| `docs/plans/` | Implementation plans and scoped follow-up work |
| `docs/testing/` | Enterprise test upgrade plans |
| `docs/troubleshooting/` | Consolidated debugging guides |
| `docs/archive/` | Historical documentation |
| `docs/compliance/` | ABDM milestones, compliance documentation |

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
- **Production Store ID:** `01KMAFXRDVDKGQAP3VQT11STQD` (name: `khanect-omni`)
- **Production Model ID:** `01KMAFYH20WW80C93MFG644649`
- **Current Mode:** `shadow` mode active on production. Canary tenant enforcement (`OPENFGA_ENFORCE_CANARY_TENANTS`) implemented. Runtime env vars (`OPENFGA_API_URL`, `STORE_ID`, `MODEL_ID`, `API_TOKEN`) are rolled out in `apps-production`.
- **Server deployed** — 2 replicas in `auth` namespace on DOKS BLR1
- **Model published** — v1.1 published to production store
- **Model transformer** — `scripts/openfga/transform-model.mjs` uses official `@openfga/syntax-transformer`
- **Tuple sync** — `scripts/openfga/sync-tuples.mjs` covers all 24 types; CronJob manifest ready
- **Canary enforcement** — `OPENFGA_ENFORCE_CANARY_TENANTS` forces enforce per tenant
- **Next:** Operator review of shadow logs → enforce mode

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

---

## Current State

**Milestone v0.5 COMPLETE** ✅ | **Production Hardening v0.6-op IN PROGRESS** 🔄  
For full milestone details, active blockers, and infrastructure status, see **`CLAUDE.md`**.

### Recently Shipped (v0.5)
- **Staging environment completely removed** — K8s namespaces (`apps-staging`, `voice-staging`), DO LoadBalancer, DOCR tags, DNS records, CI/CD workflows, and all code references deleted
- OpenFGA model expanded to 24 types with canary tenant enforcement
- CI test sharding (4 shards), Playwright E2E critical paths (12 specs)
- Backend test hardening: 72 `*_test.go` files across 21 packages, all green
- Mobile EAS build workflow + store submission prep
- Shadow→enforce transition script and model transformer (`@openfga/syntax-transformer`)

### Production Hardening v0.6-op (In Progress)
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

### Test Status
- **Web unit:** 82 Vitest files, ~379 tests (4-shard CI)
- **Root tests:** 6 files, 57 tests
- **Web e2e:** 12 Playwright spec files
- **Backend Go:** 72 `*_test.go` files across 21 packages, all passing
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
| Tech stack | `.planning/codebase/STACK.md` |
| UI tokens | `docs/reference/INDEX.md` |
| Screen specs | `docs/reference/screen-specs/` |
| shadcn compliance | `docs/reference/10-shadcn-compliance.md` |
| Accessibility | `docs/reference/accessibility/` |
| Auth architecture | `docs/auth/architecture.md` |
| Security guides | `docs/security/` |
| Agent architecture | `docs/architecture/agents/` |
| Voice operations | `docs/operations/voice/` |
| ABDM operations | `docs/operations/abdm/` |
| API endpoints | `docs/api/` |
| Database schema | `docs/database/` |
| Mobile architecture | `docs/mobile/` |
| Onboarding | `docs/onboarding/` |
| Implementation plans | `docs/plans/` |
| Testing plans | `docs/testing/` |
| Troubleshooting | `docs/troubleshooting/` |
| Historical docs | `docs/archive/` |
| Compliance | `docs/compliance/` |

---

> **Remember:** Always verify before claiming done. Run tests, typecheck, lint, and build. Never bypass tenant isolation. Security first.
