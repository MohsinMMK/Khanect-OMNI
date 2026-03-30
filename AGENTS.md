# AGENTS.md - Khanect Omni Health

> **Agent Instructions** — This file auto-loads at conversation start.  
> **Architecture:** See `CLAUDE.md` | **Deep Dive:** `.planning/codebase/` | **UI:** `docs/reference/`

---

## Project Overview

**Khanect OMNI** is a multi-tenant hospital management platform for 5-10 hospitals in Hyderabad, India. Multi-tenant isolation at hospital level with RLS policies. All patient data stays in India (DPDP Act 2023) — DigitalOcean BLR1 region.

| Component | Tech | Location |
|-----------|------|----------|
| Web Dashboard | Next.js 16.2.0 + React 19 | `apps/web/` |
| Patient Mobile | Expo 55 / React Native | `apps/mobile-patient/` |
| Staff Mobile | Expo 55 / React Native | `apps/mobile-staff/` |
| Backend | Go 1.24 + Encore.go | `services/backend/` |
| AI Service | Genkit v1.4.0 + LiveKit | `services/backend/agent/` (40 src + 32 test files) |
| Database | PostgreSQL 16 (CloudNativePG) | Self-hosted Supabase on DOKS |

---

## Quick Commands

```bash
# Development
pnpm nx run web:dev                              # Web dev server
pnpm nx run mobile-patient:dev                   # Patient mobile
cd services/backend && encore run                # Backend + AI

# Verification (MUST run before claiming done)
pnpm nx run-many -t lint,typecheck,test,build --all
pnpm --filter @khanect/web exec vitest run       # 298 tests (55 test files)
pnpm run preflight:release                       # Release blockers

# Backend
cd services/backend && go test ./...             # Go tests

# E2E (Playwright — 5 specs, 5 browser targets)
pnpm --filter @khanect/web exec playwright test
pnpm --filter @khanect/web exec playwright test --project=chromium
encore check --tests                             # Schema check
```

---

## Key Directories

### Code
| Path | Purpose |
|------|---------|
| `apps/web/src/server/trpc/routers/` | tRPC API endpoints |
| `apps/web/src/features/` | Domain modules (auth, billing, patients, schedule, etc.) |
| `apps/web/src/lib/` | Service modules (auth, errors, supabase, trpc, trpc-rate-limit) |
| `apps/web/src/components/ui/` | Reusable UI (shadcn/Base UI) |
| `services/backend/agent/` | AI voice/chat service (40 src + 32 test files) |
| `services/backend/auditlog/` | Shared audit logging for DPDP compliance |
| `packages/api-client/` | Zod schemas, tRPC types |
| `supabase/migrations/` | PostgreSQL migrations |

### Documentation
| Path | Purpose |
|------|---------|
| `CLAUDE.md` | Architecture & operating guide |
| `.planning/codebase/` | Deep docs (3,300 lines): STACK, ARCHITECTURE, STRUCTURE, CONVENTIONS, TESTING, CONCERNS, INTEGRATIONS |
| `.planning/PROJECT.md` | Project overview |
| `.planning/ROADMAP.md` | Phases 1-18+ roadmap |
| `.planning/STATE.md` | Current state (v2.17 planning) |
| `docs/reference/` | UI/design system (colors, spacing, typography, 37 components, motion, accessibility, screen-specs) |
| `docs/architecture/agents/` | AI agent architecture (11 docs: orchestrator, sub-agents, voice, escalation, observability) |
| `docs/auth/` | Authentication (architecture, api-guide, troubleshooting, security-incident) |
| `docs/security/` | Security (auth-config, OpenFGA coverage, replay-protection, secrets, tenant-isolation) |
| `docs/operations/` | Runbooks (ABDM callback, LiveKit voice: observability, production, Android, pilot) |

### Agent Skills (`.agents/skills/`)
| Skill | Use When |
|-------|----------|
| `brainstorming` | Creating features, building components |
| `writing-plans` | Multi-step task planning |
| `subagent-driven-development` | Executing plans with subagents |
| `test-driven-development` | Any feature/bugfix (red-green-refactor) |
| `systematic-debugging` | Bugs, test failures |
| `verification-before-completion` | Before claiming work complete |
| `gsd` | Multi-phase projects, milestones (44 commands) |
| `coss-ui-ux` | Frontend UI with shadcn patterns |
| `ui-ux-pro-max` | Design intelligence & UX review |
| `requesting-code-review` | Before merging major features |
| `receiving-code-review` | Handling code review feedback |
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
- **Padding:** 16px (`p-4`) — enforced by `UniversalLayout`
- **Spacing:** Use `gap-*` NOT `space-y-*` or `space-x-*`
- **Sidebar:** 200px expanded / 64px collapsed
- **RightSidebar:** 384px (`w-96`)

### Components
```tsx
// UniversalLayout for all dashboard pages
import { UniversalLayout } from '@/components/shared/layout'
export default function Page() {
  return (
    <UniversalLayout persona="admin">  {/* admin | provider | facilities | fulfillment */}
      <Content />
    </UniversalLayout>
  )
}

// Component pattern
import { cn } from '@/lib/utils'
export function Button({ className, ...props }: ButtonProps) {
  return <button className={cn('base-classes', className)} {...props} />
}
```

### Tokens
- **Colors:** Semantic OKLCH (`bg-card`, `text-foreground`, `border-input`)
- **Themes:** emerald (default), sky, teal — runtime switchable
- **Icons:** Phosphor via `@/components/icons/PhosphorIcon`
- **No hardcoded values:** Use Tailwind tokens or semantic CSS variables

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
- **Current Mode:** Effectively `disabled` — `authorizeAccess()` checks `isConfigured()` which returns false (no `OPENFGA_*` env vars)
- **⚠️ Server NOT deployed** — no pods on DOKS, no container on VPS, no env vars set
- **Prerequisites:** Deploy server, publish model, write tuples, set env vars, shadow mode first

### Security Enhancements (Recently Implemented)
- ✅ Backend audit logging implemented across all 5 domain services (DPDP compliant)
- ✅ tRPC rate limiting on all routes (Redis + in-memory fallback)
- ✅ HTTP security headers configured (CSP, HSTS, X-Frame-Options, etc.)
- Platform admin feature (15 files) has zero tests

### Verification Required
Before claiming work complete, run:
```bash
# Web changes
pnpm --filter @khanect/web run lint
pnpm --filter @khanect/web run typecheck   # regenerates Next route types before tsc
pnpm --filter @khanect/web exec vitest run
pnpm --filter @khanect/web run build

# Or full verification
pnpm nx run-many -t lint,typecheck,test,build --all
```

---

## Current State (2026-03-25)

| Milestone | Status |
|-----------|--------|
| **Milestone v2.16** | ✅ **Complete** — all 18 phases done |
| All 5 Agent Types | ✅ Triage, Booking, Clinical, Billing, Compliance with role-based access |
| LiveKit Voice Gateway | ⏸️ Not deployed yet — code/config ready, runtime blocked on infra + secrets |
| Mobile Compliance/Billing | ✅ Patient app views + automated alerts + scheduled audits |
| Mobile Patient App Web | ✅ Fixed LiveKit crash, NativeWind CSS, signup tenant association |
| Mobile User Login | ✅ User logged in via mobile patient app web runtime |
| Super Admin Platform | ✅ Cross-tenant hospital + user management |
| Self-hosted Supabase | ✅ Operational on DOKS BLR1 |
| CI/CD | ✅ ~12 min builds, NX affected |
| **Milestone v2.17** | 🔄 **In Progress** — Production Auth, Voice & ABDM |
| OpenFGA Enforcement | ⏸️ Blocked — server not deployed |
| ABDM Callback Verification | ⏸️ Blocked — needs sandbox credentials |
| Backend Audit Logging | ✅ Implemented across all 5 Go domain services |
| Mobile EAS Credentials | ⏸️ Blocked — pending Apple/Google accounts |

### Test Status
- **Web unit:** 45 Vitest files, 242 tests
- **Web e2e:** 5 Playwright specs (auth, navigation, critical-paths, ABDM) × 5 browsers
- **Backend Go:** 40 src + 32 test files
- **Mobile Patient:** 2 files, 6 tests
- **Mobile Staff:** 4 files, 35 tests
- **Shared:** 4 test files

---

## Agent Architecture

### Implemented Agents

| Agent | Access Level | Key Features |
|-------|--------------|--------------|
| **Triage** | All roles FULL | Symptom assessment, department routing, urgency detection |
| **Booking** | All roles FULL | Appointment search, booking, cancellation, slot availability |
| **Clinical** | Patient READ, Nurse/Provider/Admin FULL | Patient records, lab summaries, care plans, vitals |
| **Billing** | Patient/Nurse/Provider READ, Staff/Admin FULL | Invoices, payments, insurance, GST calculation |
| **Compliance** | Provider READ, Admin FULL | Consent audit, DPDP checks, ABDM verification, reports |

### AI Models
- **Primary:** Anthropic `claude-3-7-sonnet` (per-agent preferred provider)
- **Secondary:** Google `gemini-2.5-flash`
- **Config:** Env-variable overrides per agent type

### Voice Gateway (LiveKit)
- LiveKit-based architecture with Genkit voice pipeline
- P0 emergency detection, safety screening, circuit breakers
- Silence detection, CGO-conditional audio publishing
- **Status:** Deployed to staging, needs physical device testing + LiveKit Cloud credentials

### Deep Docs
Full agent architecture documentation at `docs/architecture/agents/` (11 documents covering orchestrator, sub-agents, voice workflows, escalation, access control, tenant isolation, observability, model governance, and implementation status).

---

## Common Patterns

### tRPC Procedure
```ts
export const scheduleRouter = router({
  getAppointments: roleProcedure(['provider', 'admin'])
    .input(GetAppointmentsSchema)
    .query(async ({ ctx, input }) => {
      await authorizeAccess({
        userId: ctx.userId,
        tenantId: ctx.tenantId,
        object: `patient:${input.patientId}`,
        relation: 'can_read',
      })
      // implementation
    }),
})
```

### Error Handling
```ts
import { SafeMessage, safeError } from '@/lib/errors'
// Never expose internal errors
throw safeError('Failed to load patient', { cause: error })
```

### Commits
```
feat(schedule): add appointment booking
fix(auth): resolve JWT expiration
refactor(billing): simplify invoice generation
test(dashboard): add control tower tests
docs(api): update tRPC procedure docs
```

---

## Environment & Secrets

| Environment | Location |
|-------------|----------|
| Local dev | `.env.local` (gitignored) |
| CI/CD | GitHub Secrets |
| DOKS Runtime | K8s Secrets (`web-env`, service secrets, `supabase-jwt`) |
| Hostinger Runner Host | Runner-local Docker / `doctl` auth and tooling |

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
| UI quick ref | `docs/reference/08-design-system-quick-reference.md` |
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

## GSD Quick Start

Use this section in any new chat, with any LLM, when you want strict GSD behavior from the start.

### Canonical Trigger

Type exactly:

```text
GSD START
```

### Required Agent Behavior

When a user says `GSD START`, the agent must:

1. Treat the upstream GSD repo (`https://github.com/gsd-build/get-shit-done`) and this repo's local `.claude` GSD files as the source of truth.
2. Prefer this repo's local GSD command and workflow files under `.claude/commands/gsd/` and `.claude/get-shit-done/workflows/`.
3. Load the matching GSD command file before taking any action.
4. Load the workflow referenced by that command before summarizing, planning, or asking follow-up questions.
5. State the active GSD command and current workflow step explicitly.
6. If the user only says `GSD START` with no other command, default to the repo-local `gsd:next` command/workflow.
7. After running the `gsd:next` workflow, tell the user the next GSD action for this repo and ask what they want to do next only if the workflow requires user input.

### Strictness Rules

- Do not paraphrase GSD behavior from memory when command/workflow files exist.
- Do not use globally installed GSD copies ahead of the repo-local `.claude` version.
- Do not skip from "state lookup" to freeform advice; route through the relevant GSD command first.
- If repo-local GSD and upstream GSD differ, prefer the repo-local `.claude` implementation for this repository and note the difference briefly.

### Short Form For New Chats

If a model does not automatically follow the `GSD START` trigger, use:

```text
GSD START. Use this repo's local .claude GSD files plus the upstream GSD repo as source of truth. Load the matching GSD command and workflow first, state the active workflow step, then continue.
```

---

> **Remember:** Always verify before claiming done. Run tests, typecheck, lint, and build. Never bypass tenant isolation. Security first.
