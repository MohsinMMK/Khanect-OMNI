# AGENTS.md - Khanect Omni Health

> **Agent Instructions** — This file auto-loads at conversation start.  
> **Architecture:** See `CLAUDE.md` | **Deep Dive:** `.planning/codebase/` | **UI:** `docs/reference/`

---

## Project Overview

**Khanect OMNI** is a multi-tenant hospital management platform for 5-10 hospitals in Hyderabad, India. Multi-tenant isolation at hospital level with RLS policies. All patient data stays in India (DPDP Act 2023) — DigitalOcean BLR1 region.

| Component | Tech | Location |
|-----------|------|----------|
| Web Dashboard | Next.js 16 + React 19 | `apps/web/` |
| Patient Mobile | Expo 55 / React Native | `apps/mobile-patient/` |
| Staff Mobile | Expo 55 / React Native | `apps/mobile-staff/` |
| Backend | Go 1.24 + Encore.go | `services/backend/` |
| AI Service | Genkit v1.4.0 + LiveKit | `services/backend/agent/` |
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
pnpm --filter @khanect/web exec vitest run       # 218 tests
pnpm run preflight:release                       # Release blockers

# Backend
cd services/backend && go test ./...             # Go tests
encore check --tests                             # Schema check
```

---

## Key Directories

### Code
| Path | Purpose |
|------|---------|
| `apps/web/src/server/trpc/routers/` | tRPC API endpoints |
| `apps/web/src/features/` | Domain modules (auth, billing, patients, schedule, etc.) |
| `apps/web/src/lib/` | Service modules (auth, errors, supabase, trpc) |
| `apps/web/src/components/ui/` | Reusable UI (shadcn/Base UI) |
| `services/backend/agent/` | AI voice/chat service (26 files + 14 tests) |
| `packages/api-client/` | Zod schemas, tRPC types |
| `supabase/migrations/` | PostgreSQL migrations |

### Documentation
| Path | Purpose |
|------|---------|
| `CLAUDE.md` | Architecture & operating guide |
| `.planning/codebase/` | Deep docs: STACK, ARCHITECTURE, STRUCTURE, CONVENTIONS, TESTING, CONCERNS |
| `.planning/PROJECT.md` | Project overview |
| `.planning/ROADMAP.md` | Phases 1-15+ roadmap |
| `.planning/STATE.md` | Current state (Phase 11 complete, Phase 12 next) |
| `docs/reference/` | UI/design system (colors, spacing, typography, components, motion) |
| `docs/auth/` | Authentication architecture |
| `docs/security/` | Security guides |
| `docs/architecture/agents/` | AI agent system docs |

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
- **Current Mode:** `shadow` (logs but allows all)
- **⚠️ Server NOT deployed** — DO NOT switch to `enforce` mode
- **Prerequisites:** Deploy server, publish model, write tuples

### Verification Required
Before claiming work complete, run:
```bash
# Web changes
pnpm --filter @khanect/web run lint
pnpm --filter @khanect/web run typecheck
pnpm --filter @khanect/web exec vitest run
pnpm --filter @khanect/web run build

# Or full verification
pnpm nx run-many -t lint,typecheck,test,build --all
```

---

## Current State (2026-03-19)

| Milestone | Status |
|-----------|--------|
| Phases 1-7 | ✅ Complete |
| Phase 11 (LiveKit Voice) | ✅ Complete — backend + mobile UI on staging |
| Phase 12 (Escalation & Safety) | ✅ Complete — P0 detection, emergency UI, safety guardrails |
| Phase 13 (Adapters & Observability) | ✅ Complete — Prometheus metrics, Sentry, service adapters |
| Phase 15 (Clinical Agent) | ✅ Complete — Role-based access, consent, audit, provider sidebar |
| **Milestone v2.16** | ✅ **Archived** — See `.planning/milestones/v2.16-ROADMAP.md` |
| Phase 16 (Billing Agent) | 🔄 Planned — Ready for execution |
| Self-hosted Supabase | ✅ Operational on DOKS BLR1 |
| CI/CD | ✅ 57% faster builds |
| OpenFGA Enforcement | ⏸️ Blocked — server not deployed |
| Mobile EAS Credentials | ⏸️ Blocked — pending Apple/Google accounts |

### Test Status
- **Web:** 42+ files, 230+ tests passing (includes clinical/billing service tests)
- **Backend Go:** 32+ files, 230+ tests passing (includes agent access tests)
- **Mobile Patient:** 3+ files, 10+ tests
- **Mobile Staff:** 4 files, 35 tests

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
| DOKS Backend | K8s Secrets |
| VPS Web | `/opt/khanect/.env.production` |

---

## Reference Quick Links

| Need | Go To |
|------|-------|
| Architecture deep dive | `.planning/codebase/ARCHITECTURE.md` |
| File structure | `.planning/codebase/STRUCTURE.md` |
| Coding standards | `.planning/codebase/CONVENTIONS.md` |
| Testing patterns | `.planning/codebase/TESTING.md` |
| Known issues | `.planning/codebase/CONCERNS.md` |
| UI tokens | `docs/reference/INDEX.md` |
| UI quick ref | `docs/reference/08-design-system-quick-reference.md` |
| Screen specs | `docs/reference/screen-specs/` |
| shadcn compliance | `docs/reference/10-shadcn-compliance.md` |
| Auth architecture | `docs/auth/architecture.md` |
| Security guides | `docs/security/` |
| Agent architecture | `docs/architecture/agents/` |
| Project roadmap | `.planning/ROADMAP.md` |
| Current state | `.planning/STATE.md` |

---

> **Remember:** Always verify before claiming done. Run tests, typecheck, lint, and build. Never bypass tenant isolation. Security first.
