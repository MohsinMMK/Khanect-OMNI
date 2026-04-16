# AGENTS.md - Khanect Omni Health

> **Agent Instructions** — This file auto-loads at conversation start.  
> **Architecture:** See `CLAUDE.md` | **Deep Dive:** `.planning/codebase/` | **UI:** `docs/reference/`

---

## Project Overview

**Khanect OMNI** is a multi-tenant hospital management platform for 5-10 hospitals in Hyderabad, India. Multi-tenant isolation at hospital level with RLS policies. All patient data stays in India (DPDP Act 2023) — DigitalOcean BLR1 region.

| Component | Tech | Location |
|-----------|------|----------|
| Web Dashboard | TanStack Start + Vite+ (VP) + React 19 | `apps/web-vite/` |
| Patient Mobile | Expo 55 / React Native | `apps/mobile-patient/` |
| Staff Mobile | Expo 55 / React Native | `apps/mobile-staff/` |
| Backend | Go 1.26 + Encore.go | `services/backend/` |
| AI Service | Genkit v1.4.0 + LiveKit | `services/backend/agent/` (40 src + 32 test files) |
| Database | PostgreSQL 16 (CloudNativePG) | Self-hosted Supabase on DOKS |

---

## Quick Commands

```bash
# Development
pnpm nx run web-vite:dev                          # Web dev server
pnpm nx run mobile-patient:dev                    # Patient mobile
cd services/backend && encore run                 # Backend + AI

# Verification (MUST run before claiming done)
pnpm nx run-many -t lint,typecheck,test,build --all
pnpm --filter @khanect/web-vite run test:run      # Web tests
pnpm run preflight:release                        # Release blockers

# Backend
cd services/backend && go test ./...              # Go tests

# E2E (Playwright dependency present; committed spec suite absent)
pnpm --filter @khanect/web-vite exec playwright test          # only if e2e specs are restored
pnpm --filter @khanect/web-vite exec playwright test --project=chromium  # single browser, when specs exist
encore check --tests                              # Schema check
```

---

## Key Directories

### Code
| Path | Purpose |
|------|---------|
| `apps/web-vite/` | TanStack Start web surface on Vite |
| `apps/web-vite/app/routes/` | TanStack Router file-based routes |
| `apps/web-vite/app/lib/server-fns/` | Server functions with tenant/audit middleware |
| `apps/web-vite/app/components/` | React components (shell, tables, forms, voice) |
| `apps/mobile-patient/src/app/` | Expo Router app entry, layouts, and screens for patient |
| `apps/mobile-staff/src/app/` | Expo Router app entry, layouts, and screens for staff |
| `services/backend/` | Go Encore backend and API surface |
| `services/backend/agent/` | AI voice/chat service (40 src + 32 test files) |
| `services/backend/auditlog/` | Shared audit logging for DPDP compliance |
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
| `.planning/codebase/STACK.md` | Stack, runtime, and dependency inventory |
| `.planning/codebase/STRUCTURE.md` | Folder map and surface boundaries |
| `.planning/codebase/CONVENTIONS.md` | Code conventions, aliases, and patterns |
| `.planning/codebase/TESTING.md` | Test layout and verification commands |
| `.planning/codebase/CONCERNS.md` | Known issues and risk list |
| `.planning/codebase/INTEGRATIONS.md` | External services and third-party wiring |
| `.planning/PROJECT.md` | Project overview (GSD format) |
| `.planning/ROADMAP.md` | v0.1 roadmap — fresh start |
| `.planning/STATE.md` | Current state (v0.1 Phase 1) |
| `docs/reference/` | UI/design system (colors, spacing, typography, components, motion, screen-specs, accessibility, frontend patterns, shadcn compliance) |
| `docs/architecture/agents/` | AI agent architecture (11 docs: orchestrator, sub-agents, voice, escalation, observability, model governance) |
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
| `gsd` | Multi-phase projects, milestones (68 commands) |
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

### Component Location

| Path | Purpose |
|------|---------|
| `packages/ui/src/components/` | All shadcn components (button, card, sidebar, etc.) |
| `packages/ui/src/hooks/` | Shared hooks (use-mobile, etc.) |
| `packages/ui/lib/utils.ts` | `cn()` utility function |
| `packages/ui/components.json` | shadcn CLI configuration |

### Import Pattern

Import from `@khanect/ui` (barrel) or use sub-path exports for tree-shaking:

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

Use the shadcn CLI from the **app directory** (`apps/web-vite/`):

```bash
cd apps/web-vite

# Add official shadcn components
pnpm dlx shadcn@latest add button card dialog

# Add from community registries (e.g., MagicUI)
pnpm dlx shadcn@latest add @magicui/bento-grid
```

The CLI will automatically:
- Install components to `packages/ui/src/components/`
- Update `packages/ui/src/index.ts` exports
- Handle dependencies and imports

### Available Components

The following components are already installed:
- `alert`, `avatar`, `badge`, `bento-grid`, `button`, `card`, `chart`
- `checkbox`, `collapsible`, `command`, `dialog`, `dropdown-menu`
- `input`, `label`, `progress`, `scroll-area`, `select`, `separator`
- `sheet`, `sidebar`, `skeleton`, `table`, `tabs`, `textarea`, `tooltip`

### Component Configuration

Both `components.json` files are configured for the monorepo:

**`apps/web-vite/components.json`:**
```json
{
  "aliases": {
    "ui": "@khanect/ui",
    "utils": "@khanect/ui/lib/utils",
    "hooks": "@khanect/ui/hooks"
  }
}
```

**`packages/ui/components.json`:**
```json
{
  "aliases": {
    "components": "@khanect/ui/components",
    "utils": "@khanect/ui/lib/utils",
    "hooks": "@khanect/ui/hooks"
  }
}
```

### Troubleshooting

If imports fail after adding a component:
1. Check that the component was added to `packages/ui/src/index.ts` exports
2. Run `pnpm install` to sync workspace dependencies
3. Restart the TypeScript language server in your editor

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
- **Store ID:** `01KP6EDQ2TFVPJ70K81EB0EH0M` (khanect-omni-staging)
- **Model ID:** `01KP6FG65C69GNAD8M4YW6KA58`
- **Current Mode:** Effectively `disabled` — `authorizeAccess()` checks `isConfigured()` which returns false (no `OPENFGA_*` env vars set in app runtime yet)
- **✅ Server deployed** — 2 replicas running in `auth` namespace on DOKS BLR1
- **✅ Model published** — authorization model v1.1 published to staging store
- **⚠️ Next:** Set `OPENFGA_API_URL`, `OPENFGA_STORE_ID`, `OPENFGA_AUTHORIZATION_MODEL_ID` in GitHub Secrets / app env, write tuples, shadow mode first

### Security Enhancements (Recently Implemented)
- ✅ Backend audit logging implemented across all 5 domain services (DPDP compliant)
- ✅ tRPC rate limiting on all routes (Redis + in-memory fallback)
- ✅ HTTP security headers configured (CSP, HSTS, X-Frame-Options, etc.)
- ✅ Server-side 24h clinical note edit window enforced
- ✅ `data_write` audit event type added and used for all write mutations
- ⚠️ Platform admin area has targeted tests, but broader coverage is still incomplete

### Verification Required
Before claiming work complete, run:
```bash
# Web changes
pnpm --filter @khanect/web-vite run lint
pnpm --filter @khanect/web-vite run typecheck
pnpm --filter @khanect/web-vite run test:run
pnpm --filter @khanect/web-vite run build

# Or full verification
pnpm nx run-many -t lint,typecheck,test,build --all
```

---

## Current State (2026-04-14)

| Milestone | Status |
|-----------|--------|
| **Milestone v0.1 Foundation** | ✅ **Complete** |
| Phase 1 | ✅ Project Initialization — Complete |
| Phase 2 | ✅ Provider Patient Detail Premium — Complete |
| **Previous milestones** | 📦 Archived — See `.planning/milestones/` for v2.16, v3.0, v0.1 history |
| ABDM Callback Verification | ⏸️ Blocked — needs sandbox credentials |
| Backend Audit Logging | ✅ Implemented across all 5 Go domain services |
| Mobile EAS Credentials | ⏸️ Blocked — pending Apple/Google accounts |
| Admin CRUD (patients/staff) | ✅ Wired with server functions and query invalidation |
| Note Edit Window | ✅ Enforced server-side with 24h + author check |
| OpenFGA Model Publish | ✅ Store `01KP6EDQ2TFVPJ70K81EB0EH0M`, model `01KP6FG65C69GNAD8M4YW6KA58` published |
| LiveKit Staging | ✅ Deployed on DOKS BLR1 (`voice-staging`, LB `144.126.252.205`) |
| Billing Storage + PDF | ✅ Supabase Storage buckets + Gotenberg 8 manifests, stubs implemented |
| Billing Reports + Cron | ✅ Encore cron + Resend email + `.xlsx` export via `excelize/v2` |
| LiveKit Endpoints | ✅ `/api/ai/livekit/token` and `/api/ai/livekit/session/end` exposed |
| Voice Latency Monitoring | ✅ Per-utterance STT/LLM/TTS latency tracking wired to metrics |
| Voice DPDP Consent | ✅ Consent gate enforced before voice recording |
| OpenFGA Tuple Backfill | ✅ K8s CronJob + normalized RBAC schema support |
| Mobile Sync Permissions | ✅ `services/backend/mobile/` with RBAC-protected task endpoints |
| OpenFGA Shadow Mode | ✅ Staging deployment with structured logging, metrics, and K8s secrets |
| Billing Summary UI | ✅ Provider dashboard billing tab with stats, chart, and invoices table |
| Payment Ledger | ✅ Immutable `GET /billing/ledger` + frontend table with running balance |
| Staff Mobile Clinical DB | ✅ WatermelonDB v2 with patients, vitals, notes, diagnoses, medications |
| Staff Document Picker | ✅ `expo-document-picker` added with `/claims/upload` screen |

### Test Status
- **Web unit:** 51 Vitest files, 208 tests passing
- **Web e2e:** Playwright dependency present, but no committed spec suite checked in
- **Backend Go:** 40 src + 32 test files
- **Mobile Patient:** 2 files, 6 tests
- **Mobile Staff:** 10 files, 50 tests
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
- **Staging:** Deployed in `voice-staging` namespace, LB `144.126.252.205`, ingress `voice-staging.khanect.com`
- **Production:** Manifests ready; pending DNS + node firewall + secrets
- **Next:** Physical device testing + populate GitHub Secrets (`LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`)

### Deep Docs
Full agent architecture documentation at `docs/architecture/agents/` (11 documents covering orchestrator, sub-agents, voice workflows, escalation, access control, tenant isolation, observability, model governance, and implementation status).

---

## Common Patterns

### TanStack Start Web-Vite Setup

**Vite+ dependency resolution**
`apps/web-vite` uses `vite-plus` (`vp`) with TanStack Start. To avoid `Cannot GET /` errors caused by a module-identity mismatch, the workspace forces a single `vite` instance via `pnpm-workspace.yaml` overrides and an explicit alias in `apps/web-vite/package.json`:

> **Agent rule:** Whenever you need to run `vite`, `vitest`, `rolldown`, or any other Vite+ bundled tool, run it through `vp` from `apps/web-vite/` (`cd apps/web-vite; pnpm exec vp <command>`). Use `pnpm exec vp --help` to discover available commands and flags instead of assuming standard Vite CLI behavior.

```yaml
# pnpm-workspace.yaml
overrides:
  vite: npm:@voidzero-dev/vite-plus-core@0.1.16
  vitest: npm:@voidzero-dev/vite-plus-test@0.1.16
```

```json
// apps/web-vite/package.json (devDependencies)
{
  "vite-plus": "0.1.16",
  "vite": "npm:@voidzero-dev/vite-plus-core@0.1.16"
}
```

**VP CLI scripts:**
```bash
cd apps/web-vite && pnpm run fmt       # Format with VP
cd apps/web-vite && pnpm run staged    # Check staged files
cd apps/web-vite && pnpm run analyze   # Bundle visualization (rollup-plugin-visualizer)
```

**Build optimization (vite.config.mjs):**
- **Vendor chunk splitting:** `manualChunks` separates react, tanstack, base-ui, recharts, phosphor, livekit, supabase into independently-cached chunks
- **Compression:** `vite-plugin-compression2` produces `.br` (brotli) + `.gz` (gzip) for production builds
- **TanStack versions pinned:** react-router 1.168.10, react-start 1.167.16, router-plugin 1.167.12, devtools 1.166.11
- **Router:** `defaultPreload: "intent"`, `defaultPreloadStaleTime: 30s`, `ContentSkeleton` as `defaultPendingComponent`
- **Devtools:** Lazy-loaded via `React.lazy()` — production tree-shaken to zero
- **Preconnect:** DNS prefetch + preconnect for `db.khanect.com` in `__root.tsx`
- Layout routes with lazy children should avoid `pendingComponent` during SSR to prevent hydration mismatches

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

**Important:** `jwtInterceptorMiddleware` must be **first** in the middleware chain. It injects the Supabase JWT from the browser session into the request headers, solving the cross-origin cookie issue (localhost:3000 → db.khanect.com).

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

## MCP Server Configuration (Docker MCP Toolkit)

This project uses Docker MCP Toolkit with a **profile-based gateway wrapper** to avoid loading all 251 tools into the LLM context window at once. The wrapper script (`C:\Users\Acer\.docker\mcp\mcp-gateway-wrapper.ps1`) switches enabled servers via the `MCP_PROFILE` environment variable before starting the gateway.

### Available Profiles

| Profile | Enabled Servers | Tool Count |
|---------|-----------------|------------|
| `lean` (default) | context7, fetch, tavily, prometheus | 20 |
| `platform` | kubernetes, terraform, hostinger-mcp-server | 156 |
| `observability` | grafana, prometheus | 62 |
| `content` | obsidian, tavily, context7, fetch | 26 |
| `all` | all 11 servers | 251 |

### Client Configurations

All four AI clients point to the same PowerShell wrapper:

- **Kimi CLI** — `C:\Users\Acer\.kimi\mcp-docker.json`
- **Claude Code** — `C:\Users\Acer\.claude\settings.json`
- **Codex CLI** — `C:\Users\Acer\.codex\mcp.json`
- **OpenCode** — `C:\Users\Acer\.opencode\opencode.json`

### Usage

Set the profile before launching any client:

```powershell
$env:MCP_PROFILE = "platform"
kimi --mcp-config-file C:\Users\Acer\.kimi\mcp-docker.json
# or: claude, codex, opencode
```

### Dynamic MCP Tools (always available)

Regardless of profile, these 6 discovery tools are always loaded:
- `mcp-find` — search the catalog for servers
- `mcp-add` — inject a server on-demand into the current session
- `mcp-remove` — remove a server from the current session
- `mcp-config-set` — configure a server
- `mcp-exec` — execute a tool by name
- `code-mode` — write JavaScript to chain multiple MCP tools

> **Important:** `mcp-add` and `mcp-remove` are **session-scoped**. When you start a new chat, you're back to the profile's base tools. Only run one client at a time per profile to avoid shared state conflicts.
