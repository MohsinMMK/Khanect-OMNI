# AGENTS.md - Khanect Omni Health

> **Agent Instructions** — This file is automatically loaded at the start of every conversation.
> For detailed architecture, see `CLAUDE.md`. For UI/design references, see `docs/reference/`.

---

## Quick Context

**Khanect OMNI** is a multi-tenant hospital management platform for 5-10 hospitals in Hyderabad, India.

- **Web:** Next.js 16 + React 19 + TypeScript (`apps/web/`)
- **Mobile:** Expo 55 / React Native (`apps/mobile-patient/`, `apps/mobile-staff/`)
- **Backend:** Go 1.24 + Encore.go (`services/backend/`)
- **AI:** Go agent service with Genkit v1.4.0
- **Database:** PostgreSQL via Supabase
- **Auth:** OpenFGA fine-grained authorization
- **UI:** shadcn `base-nova` + Base UI primitives + Tailwind v4 with OKLCH tokens

---

## Your Responsibilities

1. **Verify before claiming done** — Always run tests, lint, typecheck, and build before saying work is complete
2. **Follow existing patterns** — Match the codebase style; don't introduce new patterns without reason
3. **Minimal changes** — Make the smallest change that solves the problem
4. **Security first** — Never bypass tenant isolation, never expose internal errors to clients
5. **DPDP Act 2023 compliance** — All patient data stays in India (DigitalOcean BLR1)

---

## Critical Commands

```bash
# Verification (run these before claiming done)
pnpm nx run-many -t lint,typecheck,test,build --all    # Full gate
pnpm --filter @khanect/web run lint                    # Web lint
pnpm --filter @khanect/web run typecheck               # Web typecheck
pnpm --filter @khanect/web exec vitest run             # Web tests (218 tests)
pnpm --filter @khanect/web run build                   # Web build

# Development
pnpm nx run web:dev                                    # Start web dev server

# Release readiness
pnpm run preflight:release                             # Check release blockers

# Web audits (from apps/web/)
pnpm run lint:layout                                   # Check 16px spacing
pnpm run audit:shadcn                                  # Check shadcn compliance
pnpm run audit:hardcoded                               # Find hardcoded values
```

---

## Key Locations

| What | Where |
|------|-------|
| tRPC routers | `apps/web/src/server/trpc/routers/` |
| Feature modules | `apps/web/src/features/{auth,billing,dashboard,patients,schedule,settings,statistics}/` |
| Service modules | `apps/web/src/lib/{auth,schedule,supabase,trpc}/` |
| Shared UI components | `apps/web/src/components/ui/` |
| Layout system | `apps/web/src/components/shared/layout/UniversalLayout.tsx` |
| Config system | `apps/web/src/config/` |
| Design tokens | `apps/web/src/app/globals.css` |
| OpenFGA model | `config/openfga/authorization-model.fga` |

---

## Design System Standards

### Spacing
- **Layout padding:** 16px (`p-4`) — enforced by `UniversalLayout`
- **Component gaps:** Use `gap-*` not `space-y-*` or `space-x-*`
- **No hardcoded values:** Use Tailwind tokens or semantic CSS variables

### Components
- Use Base UI primitives as the foundation
- shadcn patterns: composition over configuration
- Icons: Phosphor icons via `@/components/icons/PhosphorIcon`
- Colors: Semantic OKLCH tokens (emerald, sky, teal variants)

### Layout
```tsx
// Use UniversalLayout for all dashboard layouts
import { UniversalLayout } from '@/components/shared/layout'

export default function Page() {
  return (
    <UniversalLayout persona="admin">  {/* or 'provider', 'facilities', 'fulfillment' */}
      <YourContent />
    </UniversalLayout>
  )
}
```

---

## Available Skills

Invoke skills by reading their `SKILL.md` before starting related work:

| Skill | Use When | Path |
|-------|----------|------|
| `brainstorming` | Creating features, building components, adding functionality | `.agents/skills/brainstorming/SKILL.md` |
| `coss-ui-ux` | Frontend UI with COSS/Base UI/shadcn patterns | `.agents/skills/coss-ui-ux/SKILL.md` |
| `gsd` | Multi-phase projects, milestones, structured execution | `.agents/skills/gsd/SKILL.md` |
| `systematic-debugging` | Bugs, test failures, unexpected behavior | `.agents/skills/systematic-debugging/SKILL.md` |
| `test-driven-development` | Any feature, bugfix, or refactoring | `.agents/skills/test-driven-development/SKILL.md` |
| `writing-plans` | Multi-step tasks before touching code | `.agents/skills/writing-plans/SKILL.md` |
| `subagent-driven-development` | Implementation plans with independent tasks | `.agents/skills/subagent-driven-development/SKILL.md` |
| `verification-before-completion` | Before claiming work is complete | `.agents/skills/verification-before-completion/SKILL.md` |
| `finishing-a-development-branch` | Deciding how to integrate completed work | `.agents/skills/finishing-a-development-branch/SKILL.md` |
| `receiving-code-review` | When receiving code review feedback | `.agents/skills/receiving-code-review/SKILL.md` |
| `requesting-code-review` | Before merging major features | `.agents/skills/requesting-code-review/SKILL.md` |
| `using-git-worktrees` | Feature work needing isolation | `.agents/skills/using-git-worktrees/SKILL.md` |
| `ui-ux-pro-max` | Choosing styles, color palettes, typography, charts | `.agents/skills/ui-ux-pro-max/SKILL.md` |

---

## Common Patterns

### Adding a New Page
1. Create route in `apps/web/src/app/(dashboard)/`
2. Use `UniversalLayout` with appropriate persona
3. Follow 16px padding standard
4. Use `gap-*` for spacing between elements
5. Run `pnpm run lint:layout` to verify

### Adding a New Component
1. Place in appropriate feature folder or `components/ui/`
2. Use Base UI primitives as foundation
3. Support `className` prop with `cn()` utility
4. Add to storybook if visual component
5. Write tests for complex logic

### Working with tRPC
1. Add procedures to appropriate router in `server/trpc/routers/`
2. Use Zod schemas from `packages/api-client/src/schemas.ts`
3. Implement authorization via `authorizeAccess()`
4. Handle errors with SafeMessage pattern

### Database Changes
1. Add migrations to `supabase/migrations/` (shared) or service-specific folder
2. Follow RLS policies for multi-tenant isolation
3. Never bypass tenant boundaries

---

## Hard Rules

### Security & Compliance
- ✅ All patient data stays in India (DPDP Act 2023)
- ✅ Multi-tenant isolation: never cross tenant boundaries
- ✅ All data access logged with correlation IDs
- ✅ Use SafeMessage pattern — never expose internal errors
- ✅ JWT validation required on all API routes

### Code Quality
- ✅ Use `gap-*` not `space-y-*` / `space-x-*`
- ✅ 16px padding on all layouts via `UniversalLayout`
- ✅ No hardcoded values — use config system or semantic tokens
- ✅ Conventional commits with scope (`feat(schedule): ...`)
- ✅ pnpm + Nx only — never use Bun

### Verification Required
- ✅ Tests pass before claiming done
- ✅ Typecheck passes
- ✅ Lint clean
- ✅ Build succeeds
- ✅ For web changes: run all four verification commands

### Never Do
- ❌ Bypass tenant isolation
- ❌ Store secrets in code
- ❌ Commit `.env` files or API keys
- ❌ Skip verification before claiming done
- ❌ Mix tenant data across requests

---

## Codebase Documentation

Comprehensive documentation available in `.planning/codebase/` (4,500 lines, refreshed 2026-03-18):

| Document | Lines | Purpose | Key Contents |
|----------|-------|---------|--------------|
| `STACK.md` | 333 | Technology stack | Languages, frameworks, dependencies, config files |
| `INTEGRATIONS.md` | 570 | External services | APIs, databases, auth, monitoring, CI/CD, hosting |
| `ARCHITECTURE.md` | 747 | System design | Patterns, layers, data flows, abstractions, entry points |
| `STRUCTURE.md` | 1,018 | File organization | Directory tree, naming conventions, where to add code |
| `CONVENTIONS.md` | 680 | Coding standards | Naming, imports, error handling, function design |
| `TESTING.md` | 630 | Testing patterns | Frameworks, test structure, mocking, coverage gaps |
| `CONCERNS.md` | 522 | Known issues | Tech debt, security gaps, performance, fragile areas |

**Use these docs when:**
- Adding new features (check STRUCTURE.md for where to put files)
- Understanding patterns (check ARCHITECTURE.md for data flows)
- Debugging issues (check CONCERNS.md for known problems)
- Writing tests (check TESTING.md for patterns)
- Setting up locally (check INTEGRATIONS.md for env vars)

---

## Documentation References

| Topic | Location |
|-------|----------|
| Architecture & conventions | `CLAUDE.md` |
| **Codebase deep dive** | `.planning/codebase/` (4,500 lines, refreshed 2026-03-18) - See `STACK.md`, `ARCHITECTURE.md`, `STRUCTURE.md`, `CONVENTIONS.md`, `TESTING.md`, `INTEGRATIONS.md`, `CONCERNS.md` |
| Colors & theming | `docs/reference/color-and-theme/` |
| Spacing & layout | `docs/reference/spacing-and-layout/` |
| Typography | `docs/reference/typography/` |
| Components & patterns | `docs/reference/components/` |
| Motion & interaction | `docs/reference/motion/` |
| Accessibility | `docs/reference/accessibility/` |

| Screen specs | `docs/reference/screen-specs/` (admin/provider/facilities/fulfillment) |
| Quick reference | `docs/reference/08-design-system-quick-reference.md` |
| Frontend patterns | `docs/reference/frontend-patterns/` |
| shadcn compliance | `docs/reference/10-shadcn-compliance.md` |
| Auth architecture | `docs/auth/` |
| Security guides | `docs/security/` |
| Codebase deep dive | `.planning/codebase/` |

---

## Current State (2026-03-18)

- Phases 1-7 complete
- **Phase 11 complete** — LiveKit Voice Gateway (backend + mobile UI) deployed to staging
- UniversalLayout system deployed (16px standard)
- shadcn/Base UI compliance achieved (150+ fixes)
- 218 tests passing (39 web test files)
- Config system, feature flags, i18n implemented
- Supported-latest dependency refresh merged (React 19.2.4, tRPC ^11.12.0, Supabase ^2.99.0, Expo ~55.0.5)
- Repo gitignore cleaned: bun.lock, dist/, encore generated files, local tooling all properly ignored
- **Self-hosted Supabase operational** on DOKS BLR1 (CloudNativePG + GoTrue + PostgREST + Realtime + Kong)
- **CI/CD optimized** — 57% faster builds with NX affected, Node.js 24 opt-in fix applied
- Mobile EAS credentials pending
- OpenFGA server deployment pending (shadow mode only)

---

## Getting Started Checklist

When you start a new task:

1. [ ] Read `CLAUDE.md` for architecture context
2. [ ] Read relevant `docs/reference/` for UI/design work
3. [ ] Read appropriate `SKILL.md` if using a skill
4. [ ] Check `git status` for current branch state
5. [ ] Run relevant verification commands before and after changes
6. [ ] Follow verification-before-completion protocol

---

> **Remember:** This file is about *how* you work. For *what* to build and *why*, see `CLAUDE.md` and project documentation.
