# AGENTS.md - Khanect Omni Health

> **Agent Instructions — Single Source of Truth**  
> **Deep dive:** `docs/10-system/`, `docs/20-design/`, `docs/30-runbooks/`, `docs/40-plans/`

---

## Project Overview

**Khanect OMNI** — multi-tenant hospital platform (5–10 hospitals, Hyderabad). Tenant isolation via RLS. Patient data in India (DPDP Act 2023) — DigitalOcean BLR1.

| Component | Tech | Location |
|-----------|------|----------|
| Web | TanStack Start + Vite+ (`vp`) + React 19 | `apps/web-vite/` |
| Patient / Staff Mobile | Expo 57 / RN 0.86.2 (React 19.2.3) | `apps/mobile-patient/`, `apps/mobile-staff/` |
| Backend | Go 1.26.0 language minimum; patched Go 1.26.11 / 1.27.3; Encore.go v1.57.5 with official encore-go1.27.3 fork | `services/backend/` |
| AI / Voice | Genkit Go v1.9.0 + LiveKit | `services/backend/agent/` |
| Database | PostgreSQL 16 (CloudNativePG) | Self-hosted Supabase on DOKS BLR1 |

---

## Pi Harness

Developed in **[Pi](https://pi.dev)** (`@earendil-works/pi-coding-agent`). `AGENTS.md` auto-loads at startup.

| Path | Purpose |
|------|---------|
| `.pi/settings.json` | Project Pi settings |
| `.pi/agent/skills/graphify/` | Graphify skill (v0.9.16) |
| `.pi/extensions/` | Extensions: taskplane, pi-mcp-adapter, pi-subagents, pi-web-access |
| `.agents/skills/` | Ancestor skills up to git root |

**Key skills:** `graphify`, `gsd-next` / `gsd-plan-phase` / `gsd-execute-phase`, `shadcn`, `coss-ui-ux`, `livekit-agents`, `verification-before-completion`, `test-driven-development`

**Agent limits:** No persistent memory across fresh sessions unless an extension provides it. No production deploys without explicit approval. Verify tools/extensions visible in session before using them.

### Planner / Grok Execution Boundary

- Primary Pi agent is planner/supervisor only: inspect requirements and code, produce plans, monitor execution, review results, and report evidence. Do not directly implement requested changes.
- Delegate implementation and command execution to Grok CLI using `grok-4.5` with `--reasoning-effort high`.
- Launch Grok in a visible CMUX workspace or terminal pane; do not use invisible headless execution unless user explicitly requests it.
- Keep one writer: Grok performs edits and validation. Primary Pi agent may send corrections and require reruns, but must not edit implementation files.

### Graphify

Query `graphify-out/graph.json` before broad architecture questions. **~16.2k nodes · ~36.5k edges** (no `graph.html` — graph too large).

```bash
graphify query "how does authentication work"
graphify explain "DataLayerRuntime"
graphify update . --no-cluster          # code-only AST refresh (no LLM)
graphify cluster-only . --no-viz        # re-cluster + GRAPH_REPORT.md
/graphify --update                    # full incremental (docs need API key)
```

Post-commit hook rebuilds graph async — commit `graphify-out/GRAPH_REPORT.md` when dirty (`graph.json` is gitignored; regenerate locally with `graphify update .`).

**Rules:** Graph for navigation; source files for edits. Trust code over graph; refresh after changes. No legacy planning packets.

---

## Architecture

```text
Client (web/mobile) -> Server Functions -> Supabase + Go backend
                        \-> /api/ai/* on Go agent service
```

| Layer | Notes |
|-------|-------|
| **Web** | TanStack Start; run all Vite+ tools via `vp` from `apps/web-vite/`. Shell in `app/components/shell/`. |
| **Data** | `@khanect/data-layer` runtime → server-fns → `*-data.ts` → Supabase. |
| **Backend** | Encore monolith. **Services:** `auth`, `patients`, `appointments`, `billing`, `inventory`, `fulfillment`, `reports`, `abdm`, `jobs`, `agent`, `inpatient`, `mobile`, `referrals`, `compliance`, `engagement`, `idempotency`. **Libs:** `tenant`, `rbac`, `security`, `observability`, `auditlog`. |
| **Auth** | Supabase JWT + OpenFGA (`config/openfga/`, **shadow** in prod). |
| **DB** | PG 16 in-cluster; 8 Encore DBs + 1 Supabase web DB. Migrations: `supabase/migrations/`, `services/backend/*/migrations/`. |

### Key Folders

| What | Where |
|------|-------|
| Routes / server-fns | `apps/web-vite/app/routes/`, `app/lib/server-fns/` |
| Admin SSR prefetch | `app/lib/admin-route-prefetch.ts`, `app/lib/admin-table-queries.ts` |
| Auth / OpenFGA | `app/lib/auth/`, `config/openfga/` |
| Mobile apps | `apps/mobile-patient/src/app/`, `apps/mobile-staff/src/app/` |
| Packages | `packages/data-layer/`, `packages/api-client/`, `packages/shared/`, `packages/ui/` |
| Backend / agent | `services/backend/`, `services/backend/agent/` |

---

## Design System

- **Preset:** shadcn **Luma / Base UI** — code `b23PPibQOI` (`base-luma`, taupe, radius small `0.45rem`). Light + dark only. No accent themes (emerald/sky/teal), no clinical color tokens.
- **Composition (authenticated app):** Official **dashboard-01** style. Use page kit in `apps/web-vite/app/components/shell/page-kit.tsx` (`PageSurface`, `PageHeader`, `StatCard`, `StatCardGrid`, `ContentCard`, `DataCard`). Prefer stock `@khanect/ui` primitives over bespoke surfaces.
- **Shell:** `Sidebar variant="inset"` + stock `SidebarInset` (`bg-background`, `rounded-2xl`, `shadow-sm`) on `bg-sidebar` chrome. Content stack: `@container/main` → `py-4 md:py-6` → `px-4 lg:px-6`.
- **Spacing:** `gap-*` only (not `space-y-*` / `space-x-*`).
- **Tokens:** Semantic only (`bg-card`, `text-foreground`, `text-muted-foreground`, `bg-primary`, `text-destructive`, `chart-*`). No hex colors in authenticated routes/components.
- **Badges / Alerts:** coss variants. Badge: `default | secondary | outline | destructive` today (coss also ships `error | info | success | warning`, but clinical statuses keep their current colours). Alert: `default | error` (no `destructive`).
- **Icons:** `lucide-react` only (coss ui convention), imported directly as `…Icon` names (`import { BellIcon } from "lucide-react"`) — no Hugeicons, Phosphor or Radix icons, no app-level icon wrapper. Gated by `audit-official-ui`.
- **Fonts:** IBM Plex Sans, Raleway headings, JetBrains Mono.
- **UI package:** `packages/ui/` → `@khanect/ui` holds exactly the coss ui registry components (`pnpm --dir packages/ui exec shadcn add @coss/<name> --overwrite`), never hand-edited, plus `chart` (Recharts). Import coss canonical names (`DialogPopup`, `SelectPopup`, `Menu*`, `TabsTab`, `CardPanel`, …), not the legacy aliases. Side panels use `Drawer` (not Sheet), toasts use `toastManager`, every `Select` passes `items`. Use `render={...}` not Radix `asChild`. Gated by `coss-registry.test.ts` and `app/test/coss-primitives.test.ts`.
- **Auth:** Stock semantic tokens + Card/Button (gated by `audit-official-ui`).
- **Landing/marketing:** Still a separate surface (`components/landing/`); uses preset tokens via `.landing-root` but marketing layout remains out of the app shell redesign.

```bash
cd apps/web-vite && pnpm dlx shadcn@latest add button card dialog  # installs to packages/ui/
pnpm audit:official-ui:strict        # banned hex / classes / invalid Badge variants (CI gate)
```

Use the `shadcn` skill before adding or fixing components.

---

## Critical Rules

| Rule | Requirement |
|------|-------------|
| Tenant isolation | All queries through RLS; `.eq('tenant_id')` in server data layers |
| Errors | SafeMessage pattern — never expose internals |
| Secrets | Env vars only; never commit `.env.local` |
| JWT | Required on all API routes; `jwtInterceptorMiddleware` **first** in chain |
| Data residency | All patient data in India |
| Toolchain | pnpm + Nx (`defaultBase: master`). No Bun. |
| Commits | Conventional: `feat(scope):`, `fix(scope):`, etc. |

### OpenFGA (shadow mode)
- Model: `config/openfga/authorization-model.fga`
- Store `01KP6EDQ2TFVPJ70K81EB0EH0M` · Model `01KP6FG65C69GNAD8M4YW6KA58`
- Modes: `disabled` | `shadow` | `enforce` — **shadow remains default**; enforce blocked until shadow-log review + host restore (`config/openfga/lifecycle.json` `enforceGate`)
- Tuple sync: `scripts/openfga/sync-tuples.mjs` (24 types)

---

## Current State

**v0.5–v0.7 complete** · **v0.8 docs-aligned router refactor complete** (`9a4dc3f6`) · **v0.9 perf pass complete** (`a50f163a`)

### Recent performance work (Jun 2026)
| Area | What |
|------|------|
| CI | `nx affected` for lint/typecheck/test/build; Nx cache via `actions/cache` + `scripts/ci/nx-cache-dir.sh` |
| RLS | `(select auth.uid())` wrappers + `scripts/audit-rls-performance.mjs`, `scripts/audit-tenant-filters.mjs` |
| Web SSR | Admin routes: `ssr: "data-only"` + `admin-route-prefetch.ts` loaders |
| Web build | React Compiler (`babel-plugin-react-compiler`, disabled in test mode) |
| Web UX | `keepPreviousData` on paginated tables; `<Activity>` in RightSidebar |
| Backend | `reports/analytics_cache.go` read-through cache (15min TTL) |
| Mobile | EAS prod: `EXPO_UNSTABLE_TREE_SHAKING=1`, `EXPO_UNSTABLE_METRO_OPTIMIZE_GRAPH=1` |

### Blockers
- OpenFGA enforce (shadow-log review)
- ABDM sandbox credentials
- Mobile EAS store accounts (Apple/Google)

### Production (live)
- Web: `omni.khanect.com` (2 replicas, `apps-production`)
- LiveKit: `voice` namespace, TURN LB `209.38.127.32`
- Supabase: `db.khanect.com` · CI: GitHub-hosted `ubuntu-latest`

### Tests
- Web: ~101 Vitest files, ~379 tests (2-shard CI) · 12 Playwright specs (local)
- Backend: ~95 `*_test.go`, 21 packages
- Mobile: 18 test files · Monorepo: `pnpm nx run-many -t test --all` — 8/8 green

### Versioning policy
- Workspace `package.json` files stay at **0.1.0** until a release cut.
- Mobile store build numbers use EAS `appVersionSource: remote` (not `package.json` semver).
- Production container images deploy by **git SHA**; K8s base manifests use `sha-required` placeholders.
- React: web **19.2.7**, mobile **19.2.3** (Expo SDK 57 pin).

---

## Commands

```bash
# Dev
pnpm nx run web-vite:dev
pnpm nx run mobile-patient:dev
cd services/backend && encore run

# Verify before claiming done
pnpm exec nx affected -t lint,typecheck,test,build --base=master
pnpm --filter @khanect/web-vite run test:run
cd apps/web-vite && pnpm exec tsc --noEmit && pnpm exec vp build
./scripts/test-backend.sh && cd services/backend && encore check

# Audits
node scripts/audit-versions.mjs --strict   # also runs in CI (always-on job)
pnpm audit:official-ui:strict              # also runs in CI (always-on job)
node scripts/audit-tenant-filters.mjs
node scripts/audit-rls-performance.mjs
bash scripts/ci/verify-nx-affected.sh

# VP (from apps/web-vite/)
pnpm exec vp test run <file>    # never bare vitest
pnpm exec vp lint
pnpm run analyze                # bundle viz
```

**Vite+ rule:** Always `pnpm exec vp <cmd>` from `apps/web-vite/` for vite, vitest, rolldown.

### Server function pattern
```ts
export const getPatients = createServerFn({ method: 'GET' })
  .middleware([jwtInterceptorMiddleware, tenantFunctionMiddleware])
  .handler(async ({ context }) => fetchPatients(context.tenantId));
```

### Admin data-only SSR pattern
```ts
export const Route = createFileRoute('/_authenticated/_admin/dashboard')({
  ssr: 'data-only',
  loader: async ({ context }) => prefetchAdminDashboardStats(context.queryClient),
});
```

---

## CI/CD

- **Runners:** GitHub-hosted `ubuntu-latest` (all workflow jobs)
- **Nx / pnpm:** `scripts/ci/nx-base.sh` affected base; `nx-cache-dir.sh` + `actions/cache` for Nx; setup-node `cache: pnpm` + `cache-dependency-path: pnpm-lock.yaml` for installs
- **Version audit:** Always-on `audit-versions` job — `node scripts/audit-versions.mjs --strict` (no pnpm install)
- **Official UI audit:** Always-on `audit-official-ui` job — `node scripts/audit-official-ui.mjs --strict` (no pnpm install; authenticated web UI only)
- **Skip logic:** TS skipped for graphify/docs-only or infra-only; backend job when `services/backend/` changes
- **Web CI:** 2 Vitest shards, `max-parallel: 2`; lint/typecheck/test `dependsOn: ["^build"]` in `nx.json`
- **Deploy:** Manual `workflow_dispatch` — Encore docker → DOCR → DOKS
- **Status:** `gh run list --limit 3` or `bash scripts/check-ci.sh`

### Tech debt (summary)
See `docs/30-runbooks/troubleshooting.md`. Key: OpenFGA shadow→enforce, thin `api-client`/`ui` test coverage, `reports/service.go` skips without `ENCORE_ENV`, web full suite ~280s (local shard: `VITEST_SHARD=1 VITEST_SHARD_TOTAL=2` in `apps/web-vite/`).

---

## Secrets

Local: `cp .env.example .env.local` (needs `SUPABASE_SERVICE_ROLE_KEY`, `UPSTASH_REDIS_REST_TOKEN`).  
Prod: GitHub Secrets (CI), K8s Secrets (DOKS), `scripts/generate-supabase-jwt.sh` (JWT source of truth).

---

## MCP (optional)

Pi MCP is extension-provided — verify `mcp` tool exists in session. Profile-based Docker MCP gateway may be configured per developer machine; not required for repo work.

---

## GSD

**Trigger:** `GSD START` → load `.claude/commands/gsd/` + `.claude/get-shit-done/workflows/`; default `gsd:next`. State active command and workflow step. Loop: Context → Discuss → Plan → Execute → Verify → Complete.

---

## Documentation Map

| Need | Path |
|------|------|
| Graphify navigation + perf verification | `docs/graphify.md` |
| Architecture / API / DB / auth | `docs/10-system/` |
| Data fetching, loaders, SSR | `docs/20-design/data-fetching.md` |
| Design system / screens | `docs/20-design/` |
| Runbooks / deploy / voice / ABDM | `docs/30-runbooks/` |
| Security findings (BYPASSRLS, PHI scrub) | `docs/security/security-findings.md` |
| Plans | `docs/40-plans/` (taskplane is source of truth) |
| Onboarding | `docs/00-start/onboarding.md` |
| Historical audits/reviews/cutovers | `git log` (archived out of tree; query graphify for current state) |

---

> **Remember:** Verify before claiming done (lint, typecheck, test, build). Never bypass tenant isolation. Security first.
