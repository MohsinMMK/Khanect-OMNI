# AGENTS.md - Khanect Omni Health

> **Agent Instructions — Single Source of Truth**  
> **Deep Dive:** `docs/10-system/`, `docs/20-design/`, `docs/30-runbooks/`, `docs/40-plans/` | **UI:** `docs/20-design/`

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

This project is developed inside **[Pi](https://pi.dev)** (`@earendil-works/pi-coding-agent`). Pi auto-loads `AGENTS.md`/`CLAUDE.md` context files at startup and supports project-specific customization through `.pi/` settings, extensions, skills, prompt templates, themes, and packages.

```bash
npm install -g @earendil-works/pi-coding-agent
pi   # start in this repo; AGENTS.md is loaded automatically
```

### Pi Context & Project Config
| Path | Purpose |
|------|---------|
| `AGENTS.md` / `CLAUDE.md` | Project instructions loaded from parent directories and current directory |
| `.pi/settings.json` | Optional project settings; overrides `~/.pi/agent/settings.json` |
| `.pi/extensions/` | Optional project-local TypeScript extensions, hot-reloadable with `/reload` |
| `.pi/agent/skills/` | Optional project-local skills (official Graphify install path) |
| `.agents/skills/` | Optional project/ancestor skills discovered up to the git root |
| `.pi/prompts/` | Optional prompt templates exposed as slash commands |

### Key Pi Skills
Skills are loaded on demand from global and project skill locations. Use `/skill:name` to force-load a specific skill when available.

| Skill | Use When |
|-------|----------|
| `graphify` | Query persistent codebase knowledge graph before broad architecture/file-relationship questions |
| `gsd-next`, `gsd-plan-phase`, `gsd-execute-phase` | GSD workflow steps |
| `shadcn` | Adding/fixing shadcn/ui components |
| `coss-ui-ux`, `saas-ui-master` | Frontend UI/UX, design system, theming |
| `livekit-agents` | Building voice AI agents |
| `test-driven-development`, `systematic-debugging` | Tests, debugging |
| `verification-before-completion` | Pre-commit verification |
| `simplify` | Code review and optimization |

> **Tip:** Type `/` to inspect available commands. Skills register as `/skill:name` when skill commands are enabled.

### Pi Extensions
Pi has a small core. Capabilities such as subagents, MCP integration, permission gates, custom compaction, custom UI, and extra commands are extension-provided, not core guarantees. Only use extension commands/tools that are visible in the current Pi session.

| Extension | Purpose |
|-----------|---------|
| `taskplane` | Batch task orchestration with parallel agent lanes, wave-based execution, and merge agents |
| `pi-mcp-adapter` | MCP server integration gateway |
| `pi-web-access` | Web browsing, search, and content extraction |
| `pi-subagents` | Delegate tasks to subagents with chains, parallel execution, and TUI clarification. Commands: `/run`, `/chain`, `/parallel`, `/agents` |

- **Session branching:** `/tree`, `/fork`, `/clone` — navigate or branch the session tree
- **Compaction:** `/compact` — summarize context at token limits
- **Context files:** `AGENTS.md`/`CLAUDE.md` auto-loaded; run `/reload` after edits
- **Packages:** `pi install <source> [-l]`, `pi update`, `pi list`, `pi config`
- **MCP integration:** extension-provided only; see MCP Server Configuration section before assuming MCP tools exist

### Graphify Knowledge Graph

`graphify-out/graph.json` is the persistent project knowledge graph. It was rebuilt after legacy planning-folder removal and should be used for broad codebase, architecture, dependency, or file-relationship questions before scanning the full repo.

| Path | Purpose |
|------|---------|
| `.pi/agent/skills/graphify/SKILL.md` | Official Pi skill (v0.8.37); load `references/` sidecar on demand |
| `graphify-out/graph.json` | GraphRAG-ready graph data |
| `graphify-out/GRAPH_REPORT.md` | Human audit report: god nodes, communities, surprising connections |
| `graphify-out/manifest.json` | Incremental update manifest |
| `.graphifyignore` | Excludes generated, sensitive, and noisy files |

Current graph size: ~21.9k nodes / ~36.9k edges. `graph.html` is intentionally skipped because the graph is over 5,000 nodes.

```bash
# Install or refresh the official Pi skill
graphify install --project --platform pi

# Query broad relationships
graphify query "how does authentication work"

# Explain a node and neighbors
graphify explain "DataLayerRuntime"

# Refresh after code/doc changes
/graphify --update
```

Post-commit and post-checkout hooks auto-rebuild the graph on code changes (`graphify hook install`).

Rules:
- Use graphify for map/navigation questions; inspect source files before editing.
- If `graphify-out/graph.json` exists and the user asks a NL codebase question, query the graph first (fast path).
- Do not reintroduce legacy planning packets; they were deleted.
- If graph output disagrees with code, trust code and refresh graph.

---

## Agent Capabilities & Limits

**What I am:** The AI agent running inside Pi. I have the tools, extensions, skills, and prompt templates exposed by the current session, but no persistent memory across fresh `pi` invocations unless an extension provides it.

### What I Can Do
| Capability | Tool / Method |
|------------|---------------|
| Read files & images | `read` |
| Execute shell commands | `bash` |
| Edit files precisely | `edit` (string replacement) |
| Create/overwrite files | `write` |
| Read-only discovery | Optional `grep`, `find`, `ls` tools when enabled |
| Web research | Extension-provided tools such as `web_search`, `fetch_content`, `code_search` when installed |
| Spawn subagents | Extension-provided tools such as `Agent` or `dispatch_agent` when installed |
| Batch orchestration | Extension-provided commands/tools such as Taskplane when installed |
| MCP server calls | Extension-provided `mcp(...)` tool when installed and connected |
| Steer a running agent | Enter queues steering; Alt+Enter queues follow-up; Escape aborts |
| Load skills on demand | `/skill:name` |

### What I Cannot Do
| Limitation | Why |
|------------|-----|
| No guaranteed persistent memory across sessions | Each fresh `pi` invocation starts from session/context files unless an extension adds memory |
| No guaranteed autonomous background execution | Use terminal/session managers such as tmux or explicit extensions |
| No direct IDE/LSP integration | File-based only, no inline editor |
| No built-in MCP/subagents/permission popups/plan mode | Build or install extensions/packages if needed |
| No mobile device control by default | Can write code, not run on physical devices unless tools are added |
| No production deployments without explicit user command | Can write scripts, but must not deploy production changes without approval |
| Finite token budget | Early turns compact automatically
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

Skills are discovered dynamically by Pi from global and project skill locations. Current project-local skill folders may be absent; verify available skills from the active Pi session before relying on them.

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
- **Icons:** Hugeicons only (`@hugeicons/react`, `@hugeicons/core-free-icons`). `lucide-react`, `@phosphor-icons/react`, and `@radix-ui/react-icons` are not allowed. Use `createIcon()` factory in `app/components/icons/hugeicons.tsx`
- **Fonts:** IBM Plex Sans body, Raleway headings, JetBrains Mono code
- **Radius:** Luma large radius (`--radius: 0.875rem`); outer panels `rounded-4xl`, inner panels `rounded-3xl`, compact nested controls `rounded-2xl`/pill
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

**Active preset:** Luma / Base UI

| Setting | Value |
|---------|-------|
| `config.style` | `base-luma` |
| `base` | `base` |
| `baseColor` / theme | `taupe` |
| `iconLibrary` | `hugeicons` |
| `menuAccent` | `subtle` |
| `menuColor` | `default-translucent` |

> **Note:** The `font`, `fontHeading`, and `radius` keys listed in earlier revisions are **not in the shadcn 4.8.2 schema** and break `shadcn info` if added. Font and radius tokens live in code: fonts via `app/fonts.ts` (fontsource variables), radius via `--radius` CSS variable in `packages/ui/src/styles/globals.css`. No preset apply-command ID is known to round-trip the documented values; verify with `pnpm dlx shadcn@latest info --json` instead of re-applying.

All UI components live in `packages/ui/` and export through `@khanect/ui`.

```tsx
// Barrel import
import { Button, Card, Badge } from "@khanect/ui";
import { cn } from "@khanect/ui";
// Sub-path import (tree-shaking)
import { Button } from "@khanect/ui/components/button";
```

```bash
# Always run shadcn CLI from web app package root
cd apps/web-vite

# Verify active preset/config
pnpm dlx shadcn@latest info --json

# Add components (do not pass --preset; the documented preset ID is unreliable)
pnpm dlx shadcn@latest add button card dialog
```

The CLI installs to `packages/ui/src/components/`, updates `packages/ui/src/index.ts`, and handles dependencies. Use the project `shadcn` skill before adding, fixing, styling, or debugging shadcn components.

**Available** (in `packages/ui/src/components/`): `accordion`, `alert-dialog`, `alert`, `aspect-ratio`, `avatar`, `badge`, `bento-grid`, `breadcrumb`, `button-group`, `button`, `calendar`, `card`, `carousel`, `chart`, `checkbox`, `collapsible`, `combobox`, `command`, `context-menu`, `dialog`, `direction`, `drawer`, `dropdown-menu`, `empty`, `field`, `hover-card`, `input-group`, `input-otp`, `input`, `item`, `kbd`, `label`, `menubar`, `native-select`, `navigation-menu`, `pagination`, `popover`, `progress`, `radio-group`, `resizable`, `scroll-area`, `select`, `separator`, `sheet`, `sidebar`, `skeleton`, `slider`, `sonner`, `spinner`, `switch`, `table`, `tabs`, `textarea`, `toggle-group`, `toggle`, `tooltip`

**`apps/web-vite/components.json`:** aliases `ui` → `@khanect/ui`, `utils` → `@khanect/ui/lib/utils`, `hooks` → `@khanect/ui/hooks`  
**`packages/ui/components.json`:** aliases `components` → `@khanect/ui/components`, `utils` → `@khanect/ui/lib/utils`, `hooks` → `@khanect/ui/hooks`

### shadcn/Base UI Rules
- This project uses `base: "base"`; use Base UI composition (`render={...}`), not Radix `asChild`.
- Dropdown triggers wrapping shadcn buttons/links must use `DropdownMenuTrigger render={<Button ... />}` or `render={<SidebarMenuButton ... />}`. Never nest `<Button>` inside a trigger button.
- `Button` icons must use `data-icon="inline-start|inline-end"` and must not set direct `size-*`, `w-*`, or `h-*` classes inside shadcn buttons.
- Sidebar parent tabs keep icons; internal submenu tabs are text-only.
- Filter controls use `Select`; reserve `DropdownMenu` for action menus.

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
- **Icons:** Hugeicons only — no Lucide, Phosphor, or Radix icons
- **UI system:** shadcn/Base UI Luma preset, semantic OKLCH taupe tokens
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

**Milestone v0.5 COMPLETE** ✅ | **Production Hardening v0.6-op COMPLETE** ✅ | **Feature Velocity v0.7 CODE DELIVERED** ⚠️ | **Docs Alignment v0.8 (in progress)** 🔄
Current system, operations, and implementation references live under `docs/10-system/`, `docs/30-runbooks/`, and `docs/40-plans/`.

### Historical Milestones (Summary)

| Milestone | Highlights |
|-----------|------------|
| **v0.3** | `src/`→`app/` migration (424 files), inpatient management (wards/beds/admission), document storage + LiveKit video calls, platform admin, security hardening (audit logging, rate limiting, break-glass), OpenFGA shadow mode, billing `.xlsx` export |
| **v0.4** | Insurance claims (6 server functions + UI), lab/radiology orders, cross-hospital referrals, 6 new component test files (20 tests) |
| **v0.5** | OpenFGA 3→24 types, test sharding (4 shards), canary tenant enforcement, transition script, EAS build workflow, model transformer (`@openfga/syntax-transformer`), Playwright E2E (6 specs), backend test hardening (21 packages green) |
| **v0.6-op** | Shell refactor (TopNav, sidebar dropdown groups, icon sizing), web-vite production deploy (2 replicas at `omni.khanect.com`), bundle optimization -65% (20.2MB→7.0MB), LiveKit TURN LB, staging removal |
| **v0.7** | ~20+ features delivered via iterative agent development: Shell & Navigation (Cmd+K, notifications, AI panel), Settings Hardening, Patient Management (vitals, lab results, health timeline), Clinical & Operations (Kanban, shift calendar), Billing & Compliance (consent, anonymization, audit logs), AI & Engagement (Genkit chat, smart alerts, reminders). |
| **v0.8** | Docs-aligned TanStack Router/Start refactor. Provider placeholder route uses `loader` + `throw notFound()` + `notFoundComponent` per official pattern, with server-only catalog via new `listProviderPlaceholdersServerFn`. Auth route guards (`_authenticated`, `_platform`) use `isRedirect(error)` helper and `notFoundComponent` on pathless layouts. Explicit `createCsrfMiddleware` in `app/start.ts` per middleware guide. 567 tests pass. Refs: `9a4dc3f6`, docs at `docs/20-design/data-fetching.md` and `docs/10-system/auth-and-security.md#route-guard-patterns`. |

### Active / Blockers
- 🔄 **OpenFGA enforce:** Shadow mode active. Blocked on operator review of shadow logs.
- ⏸️ **ABDM callback verification:** Needs sandbox credentials.
- ⏸️ **Mobile EAS store submit:** Pending Apple/Google Developer accounts.
- ✅ **LiveKit production:** Deployed in `voice` namespace, 2 replicas, TURN LB at `209.38.127.32`.
- ✅ **Web-vite production:** 2 replicas at `omni.khanect.com`.
- ✅ **Staging removal:** All staging namespaces deleted. Savings ~$19/mo.

### Test Status
- **Web unit:** ~101 Vitest files, ~379 tests (4-shard CI)
- **Web e2e:** 12 Playwright spec files (manual/local; not in CI)
- **Backend Go:** ~95 `*_test.go` files across 21 packages, all passing
- **Mobile:** 18 test files (patient 8 + staff 10)
- **Shared / Packages:** 29+ test files (api-client, ui, data-layer have minimal coverage)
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
cd services/backend && encore check
cd services/backend && encore test ./...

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
Current tech-debt notes live in `docs/30-runbooks/troubleshooting.md`, `docs/security/`, and this section. Key items:
- OpenFGA `shadow` mode — blocked on operator review before `enforce`
- `packages/api-client` and `packages/ui` have minimal unit test coverage (2 files each)
- Encore Cloud auto-deploy disabled (manual only)
- Web-vite full suite (~380 tests) takes ~280s; use `--shard=N/4` for local fast feedback
- Large Go files with thin or skipped test coverage: `reports/service.go` (10 subtests skip without `ENCORE_ENV`), `abdm/repository.go` (no dedicated `repository_test.go`), `rbac/permissions.go` and `security/jwt/validator.go` have tests but warrant expansion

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

Pi core does not include MCP. This repository may use an MCP extension/gateway in sessions where it is installed and visible. Verify the `mcp` tool exists before using these examples.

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
- **Pi** — extension/profile dependent; no repo `.mcp.json` is currently required by Pi core
- **Kimi CLI** — `C:\Users\Acer\.kimi\mcp-docker.json`
- **Claude Code** — `C:\Users\Acer\.claude\settings.json`
- **Codex CLI** — `C:\Users\Acer\.codex\mcp.json`
- **OpenCode** — `C:\Users\Acer\.opencode\opencode.json`

### Usage
```powershell
$env:MCP_PROFILE = "platform"
pi   # MCP availability depends on the active Pi extension/profile setup
```

### Dynamic MCP Tools (extension-provided)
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

### Autonomous Milestone Execution
Legacy planning milestone packets were removed. For new autonomous work, create current Taskplane/GSD packets under the active task system, then use the canonical loop: Context → Discuss → Plan → Execute (parallel workers with worktrees when useful) → Verify (reviewers + gates) → Complete (summary + docs update + commit/tag if requested).

---

## Documentation Reference

| Need | Go To |
|------|-------|
| **Live code map (graphify)** | `docs/graphify-navigation.md`, `graphify query "..."` |
| Tech stack details | `AGENTS.md`, `package.json`, `pnpm-workspace.yaml` |
| Architecture overview | `docs/10-system/architecture.md` |
| File structure conventions | `AGENTS.md`, `docs/20-design/index.md` |
| Coding standards | `AGENTS.md` |
| Testing patterns | `AGENTS.md`, `docs/30-runbooks/troubleshooting.md` |
| Known issues & tech debt | `docs/30-runbooks/troubleshooting.md`, `docs/security/` |
| External integrations | `docs/10-system/api.md`, `docs/30-runbooks/` |
| Design system / UX contracts | `docs/20-design/index.md`, `docs/20-design/screen-*.md` |
| Graphify query recipes | `docs/graphify-navigation.md` |
| Data fetching / loaders / server functions | `docs/20-design/data-fetching.md` |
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
