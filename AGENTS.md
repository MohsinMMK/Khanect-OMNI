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

This project is developed inside **[Pi](https://pi.dev)** (`@mariozechner/pi-coding-agent`). Pi auto-loads `AGENTS.md` at conversation start and exposes tools (`read`, `bash`, `edit`, `write`, `web_search`, `code_search`, `Agent`, `ralph_start`, etc.) and skills (`/skill:name`).

```bash
npm install -g @mariozechner/pi-coding-agent
pi   # starts in this repo, auto-loads .mcp.json
```

### Project Pi Config (`.pi/`)
| Path | Purpose |
|------|---------|
| `.pi/gsd/` | GSD workflow agents, hooks, prompts, workflows |
| `.pi/batch-history.json` | Taskplane batch execution history |
| `.pi/diagnostics/` | Session diagnostics and event logs |

### Key Pi Skills
| Skill | Use When |
|-------|----------|
| `gsd-next`, `gsd-plan-phase`, `gsd-execute-phase` | GSD workflow steps |
| `shadcn` | Adding/fixing shadcn/ui components |
| `coss-ui-ux`, `saas-ui-master` | Frontend UI/UX, design system, theming |
| `livekit-agents` | Building voice AI agents |
| `test-driven-development`, `systematic-debugging` | Tests, debugging |
| `verification-before-completion` | Pre-commit verification |
| `simplify` | Code review and optimization |

> **Tip:** Use `/skill:using-superpowers` or type `find-skills` to discover skills dynamically.

### Pi Extensions Installed
| Extension | Purpose |
|-----------|---------|
| `taskplane` | Batch task orchestration with parallel agent lanes, wave-based execution, and merge agents |
| `pi-gsd` | GSD (Get Shit Done) workflow engine — plan, execute, verify, ship |
| `pi-messenger-swarm` | Multi-agent messaging swarm |
| `pi-mcp-adapter` | MCP server integration gateway |
| `pi-web-access` | Web browsing, search, and content extraction |
| `pi-subagents` | Delegate tasks to subagents with chains, parallel execution, and TUI clarification. Commands: `/run`, `/chain`, `/parallel`, `/agents` |
| `@tintinweb/pi-subagents` | Additional patterns and orchestration |
| `git:github.com/tmustier/pi-extensions` | Additional Pi extension patterns and orchestration |
| `pi-superpowers` | Skills library: TDD, debugging, parallel agents, code review, verification, git worktrees |

- **Session branching:** `/branch` — fork a conversation thread
- **Compaction:** `/compact` — summarize context at token limits
- **Context files:** `AGENTS.md` auto-loaded; use `/include <path>` for more
- **MCP integration:** Profile-based gateway via `.mcp.json` — see MCP Server Configuration section

---

## Agent Capabilities & Limits

**What I am:** The AI agent running inside Pi v0.73.0. I have tool access, skill loading, and web research, but no persistent memory across sessions.

### What I Can Do
| Capability | Tool / Method |
|------------|---------------|
| Read files & images | `read` |
| Execute shell commands | `bash` |
| Edit files precisely | `edit` (string replacement) |
| Create/overwrite files | `write` |
| Web research | `web_search`, `fetch_content`, `code_search` |
| Spawn subagents | `Agent`, `dispatch_agent` |
| Iterative loops | `ralph_start`, `ralph_done` |
| Batch orchestration | `orch_start`, `orch_status`, `orch_pause`, etc. |
| MCP server calls | `mcp({ tool, args })` |
| Steer running agents | `send_agent_message`, `broadcast_message` |
| Load skills on demand | `/skill:name` |

### What I Cannot Do
| Limitation | Why |
|------------|-----|
| No persistent memory across sessions | Each `pi` invocation is fresh |
| No autonomous background execution | I stop when the terminal closes |
| No direct IDE/LSP integration | File-based only, no inline editor |
| No live web browsing | `web_search` gives synthesized answers only |
| No image generation | Read-only for images |
| No mobile device control | Can write code, not run on physical devices |
| No production deployments | Can write scripts, but cannot `kubectl apply` without explicit user command |
| Finite token budget | Early turns compact automatically |
---

## Architecture

```text
Client (web/mobile) -> Server Functions -> Supabase + Go backend
                        \-> /api/ai/* endpoints on Go agent service
```

- **Web:** TanStack Start + Vite+ (`vp`) + React 19. **Always run Vite+ tools through `vp`** from `apps/web-vite/`. `__root.tsx` renders HTML shell; `app/client.tsx` hydrates via `StartClient`.
- **Mobile:** Expo 55 / React Native — patient + staff apps.
- **Backend:** Go modular monolith with Encore.go. Services: `auth`, `tenant`, `rbac`, `patients`, `appointments`, `billing`, `inventory`, `reports`, `abdm`, `jobs`, `security`, `observability`, `agent`, `inpatient`, `mobile`, `referrals`, `fulfillment`.
- **AI:** Go `agent` service using Genkit v1.6.1, LiveKit voice gateway.
- **Database:** CloudNativePG (PG 16) in-cluster — 8 Encore databases + 1 Supabase web database. Self-hosted Supabase (GoTrue, PostgREST, Realtime, Kong).
- **Auth:** Supabase Auth for JWT; OpenFGA fine-grained authorization at `config/openfga/` (`shadow` mode in production).

### Key Codebase Folders

| What | Where |
|---|---|
| Web surface / routes / server-fns | `apps/web-vite/`, `app/routes/`, `app/lib/server-fns/` |
| Shell / components / auth | `app/components/shell/`, `app/components/`, `app/lib/auth/` |
| Mobile patient / staff | `apps/mobile-patient/src/app/`, `apps/mobile-staff/src/app/` |
| Data layer / API client / shared / UI | `packages/data-layer/`, `packages/api-client/`, `packages/shared/`, `packages/ui/` |
| OpenFGA auth / model | `app/lib/auth/openfga-client.ts`, `config/openfga/` |
| Agent service / backend root | `services/backend/agent/`, `services/backend/` |
| DB migrations | `supabase/migrations/`, `services/backend/*/migrations/` |

---

## Agent Skills

35+ skills across `.agents/skills/` and `.claude/skills/`. Discover dynamically with `find-skills`.

| Category | Skills |
|----------|--------|
| **GSD / PM** | `gsd`, `gsd-next`, `gsd-plan-phase`, `gsd-execute-phase`, `gsd-verify-work`, `writing-plans`, `executing-plans`, `verification-before-completion` |
| **Frontend / UI** | `coss-ui-ux`, `ui-ux-pro-max`, `shadcn`, `saas-ui-master`, `web-design-guidelines`, `building-native-ui` |
| **Testing & Quality** | `test-driven-development`, `systematic-debugging`, `receiving-code-review`, `requesting-code-review` |
| **Mobile / Expo** | `expo-deployment`, `expo-cicd-workflows`, `expo-dev-client`, `expo-tailwind-setup`, `upgrading-expo`, `use-dom`, `expo-api-routes` |
| **AI / Voice** | `livekit-agents`, `brainstorming`, `subagent-driven-development` |
| **DevOps / Infra** | `using-git-worktrees`, `finishing-a-development-branch`, `dispatching-parallel-agents` |

### GSD Templates (`.gsd/templates/`)
`accessibility-checklist.md`, `hipaa-checklist.md`, `frontend-checklist.md`, `frontend-execution.md`, `backend-execution.md`, `design-execution.md`

---

## Design System Standards

### Layout & Spacing
- **Padding:** 16px (`p-4`)
- **Spacing:** Use `gap-*` NOT `space-y-*` or `space-x-*`
- **Sidebar:** 240px expanded / 64px collapsed
- **RightSidebar:** 480px drawer panel, no persistent rail

### Tokens
- **Colors:** Semantic OKLCH (`bg-card`, `text-foreground`, `border-input`)
- **Themes:** emerald (default), sky, teal — runtime switchable
- **Icons:** Phosphor only (`@phosphor-icons/react`). `lucide-react` and `@radix-ui/react-icons` removed. Use `createIcon()` factory in `app/components/icons/phosphor.tsx`
- **No hardcoded values:** Use Tailwind tokens or semantic CSS variables

### Component Pattern
```tsx
import { AppShell } from '@/components/shell/AppShell'
import { cn } from '@khanect/ui'
export function Button({ className, ...props }: ButtonProps) {
  return <button className={cn('base-classes', className)} {...props} />
}
```

---

## shadcn/ui Components (Monorepo Pattern)

All UI components live in `packages/ui/` and export through `@khanect/ui`.

```tsx
// Barrel import
import { Button, Card, Badge } from "@khanect/ui";
import { cn } from "@khanect/ui";
// Sub-path import (tree-shaking)
import { Button } from "@khanect/ui/components/button";
```

```bash
cd apps/web-vite
pnpm dlx shadcn@latest add button card dialog
```

The CLI installs to `packages/ui/src/components/`, updates `packages/ui/src/index.ts`, and handles dependencies.

**Available:** `alert`, `avatar`, `badge`, `bento-grid`, `button`, `card`, `chart`, `checkbox`, `collapsible`, `command`, `dialog`, `dropdown-menu`, `input`, `label`, `progress`, `scroll-area`, `select`, `separator`, `sheet`, `sidebar`, `skeleton`, `table`, `tabs`, `textarea`, `tooltip`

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
- **Current Mode:** `shadow` mode active. Canary tenant enforcement (`OPENFGA_ENFORCE_CANARY_TENANTS`) implemented. Runtime env vars deployed in `apps-production`.
- **Server:** 2 replicas in `auth` namespace on DOKS BLR1
- **Model transformer:** `scripts/openfga/transform-model.mjs` uses official `@openfga/syntax-transformer`
- **Tuple sync:** `scripts/openfga/sync-tuples.mjs` covers all 24 types; CronJob manifest ready
- **Next:** Operator review of shadow logs → enforce mode

### General Conventions
- **Commits:** Conventional commits (`feat`, `fix`, `refactor`, `test`, `docs`, `chore`) with scope
- **Toolchain:** pnpm + Nx — do not use Bun (`bun.lock` gitignored)
- **API:** App traffic via server functions; AI endpoints on Go under `/api/ai/*`
- **Auth flow:** `jwtInterceptorMiddleware` → `tenantFunctionMiddleware` → JWT validation → tenant context → authorization
- **OpenFGA modes:** `disabled` | `shadow` | `enforce`
- **Icons:** Phosphor only — no Lucide or Radix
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

**Milestone v0.5 COMPLETE** ✅ | **Production Hardening v0.6-op COMPLETE** ✅ | **Feature Velocity v0.7 CODE DELIVERED** ⚠️  
For full milestone details, active blockers, and infrastructure status, see `.planning/STATE.md` and `.planning/ROADMAP.md`.

### Historical Milestones (Summary)

| Milestone | Highlights |
|-----------|------------|
| **v0.3** | `src/`→`app/` migration (424 files), inpatient management (wards/beds/admission), document storage + LiveKit video calls, platform admin, security hardening (audit logging, rate limiting, break-glass), OpenFGA shadow mode, billing `.xlsx` export |
| **v0.4** | Insurance claims (6 server functions + UI), lab/radiology orders, cross-hospital referrals, 6 new component test files (20 tests) |
| **v0.5** | OpenFGA 3→24 types, test sharding (4 shards), canary tenant enforcement, transition script, EAS build workflow, model transformer (`@openfga/syntax-transformer`), Playwright E2E (6 specs), backend test hardening (21 packages green) |
| **v0.6-op** | Shell refactor (TopNav, sidebar dropdown groups, icon sizing), web-vite production deploy (2 replicas at `omni.khanect.com`), bundle optimization -65% (20.2MB→7.0MB), LiveKit TURN LB, staging removal |
| **v0.7** | ~20+ features delivered via iterative agent development: Shell & Navigation (Cmd+K, notifications, AI panel), Settings Hardening, Patient Management (vitals, lab results, health timeline), Clinical & Operations (Kanban, shift calendar, inventory alerts), Billing & Compliance (consent, anonymization, audit logs), AI & Engagement (Genkit chat, smart alerts, reminders). Taskplane tracking incomplete; verification pending. See `.planning/STATE.md` for pilot retrospective. |

### Active / Blockers
- 🔄 **OpenFGA enforce:** Shadow mode active. Blocked on operator review of shadow logs.
- ⏸️ **ABDM callback verification:** Needs sandbox credentials.
- ⏸️ **Mobile EAS store submit:** Pending Apple/Google Developer accounts.
- ✅ **LiveKit production:** Deployed in `voice` namespace, 2 replicas, TURN LB at `209.38.127.32`.
- ✅ **Web-vite production:** 2 replicas at `omni.khanect.com`.
- ✅ **Staging removal:** All staging namespaces deleted. Savings ~$19/mo.

### Test Status
- **Web unit:** 82 Vitest files, ~379 tests (4-shard CI)
- **Web e2e:** 12 Playwright spec files
- **Backend Go:** 72 `*_test.go` files across 21 packages, all passing
- **Mobile:** 18 test files (patient 8 + staff 10)
- **Shared / Packages:** 29 test files
- **Full monorepo:** `pnpm nx run-many -t test --all` — 8/8 projects passing

---

## Commands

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

# E2E (Playwright — 12 specs)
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
| Backend (Go Encore) | DOKS BLR1 — cluster `333fde02-fa8d-421a-9df6-245640e1fb11` |
| Supabase Services | DOKS BLR1 — `supabase` namespace, `db.khanect.com` |
| PostgreSQL | CloudNativePG in-cluster, PG 16, 10 databases |
| Redis | DOKS BLR1 — `data` namespace, Redis 7.4 StatefulSet |

### CI/CD
- **Runners:** 2× self-hosted on Hostinger VPS, 3GB RAM each
- **NX Affected:** Only builds changed projects (PR vs base, push vs HEAD~1)
- **Check status:** `gh run list --limit 3` or `bash scripts/check-ci.sh`
- **Deploy Production:** `encore build docker --config infra-config` → DOCR → DOKS (manual `workflow_dispatch` with confirmation gate)

### Known Tech Debt
See `.planning/codebase/CONCERNS.md` for full audit. Key items:
- OpenFGA `shadow` mode — blocked on operator review before `enforce`
- `packages/api-client` and `packages/ui` lack dedicated unit tests
- Encore Cloud auto-deploy disabled (manual only)
- Web-vite full suite (~380 tests) takes ~280s; use `--shard=N/4` for local fast feedback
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

Pi connects to MCP servers via the **`mcp` tool**. Auto-discovers tools and exposes them natively.

| Command | Purpose |
|---------|---------|
| `mcp({ server: "name" })` | List tools from a server |
| `mcp({ tool: "name", args: "{}" })` | Call an MCP tool |
| `mcp({ search: "query" })` | Search MCP tools |
| `mcp({ describe: "tool_name" })` | Show tool parameters |
| `mcp({ connect: "server-name" })` | Connect and refresh metadata |

**Example:**
```typescript
mcp({ server: "supabase" })
mcp({ tool: "supabase_query", args: '{"table":"patients"}' })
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
$env:MCP_PROFILE = "platform"
pi   # auto-loads .mcp.json
```

### Dynamic MCP Tools (always available in Pi)
`mcp-find`, `mcp-add`, `mcp-remove`, `mcp-config-set`, `mcp-exec`, `code-mode`

> **Important:** `mcp-add` and `mcp-remove` are **session-scoped**.

---

## Common Patterns

### Vite+ Rule
> **Agent rule:** Whenever you need to run `vite`, `vitest`, `rolldown`, or any other Vite+ bundled tool, run it through `vp` from `apps/web-vite/` (`cd apps/web-vite; pnpm exec vp <command>`).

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
```text
GSD START. Use this repo's local .claude GSD files plus the upstream GSD repo as source of truth. Load the matching GSD command and workflow first, state the active workflow step, then continue.
```

---

## Documentation Reference

| Need | Go To |
|------|-------|
| Tech stack details | `.planning/codebase/STACK.md` |
| Architecture overview | `.planning/codebase/ARCHITECTURE.md` |
| File structure conventions | `.planning/codebase/STRUCTURE.md` |
| Coding standards | `.planning/codebase/CONVENTIONS.md` |
| Testing patterns | `.planning/codebase/TESTING.md` |
| Known issues & tech debt | `.planning/codebase/CONCERNS.md` |
| External integrations | `.planning/codebase/INTEGRATIONS.md` |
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
