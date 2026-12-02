# Graphify — Navigation & Optimization Verification

Use the project knowledge graph for **live** route, file, and dependency questions. Human docs under `docs/` hold normative rules, ops runbooks, and UX intent — not file inventories.

| Artifact | Path |
|----------|------|
| Graph data | `graphify-out/graph.json` |
| Human audit | `graphify-out/GRAPH_REPORT.md` |
| Pi skill | `.pi/agent/skills/graphify/SKILL.md` |

---

## When to Use Graphify vs Docs

| Question | Use |
|----------|-----|
| Where is X implemented? | `graphify query "..."` |
| What connects to Y? | `graphify explain "Y"` |
| Shortest path between modules | `graphify path "A" "B"` |
| Token rules, a11y, spacing | `docs/20-design/accessibility.md`, `AGENTS.md` § Design System |
| Screen UX / known gaps | `docs/20-design/screen-*.md` |
| Auth, RLS, OpenFGA policy | `docs/10-system/auth-and-security.md` |
| Deploy, voice, ABDM ops | `docs/30-runbooks/` |

## Common Queries

```bash
# Architecture & auth
graphify query "how does JWT middleware chain work"
graphify query "OpenFGA shadow mode authorization"
graphify explain "DataLayerRuntime"

# Web routes & shell
graphify query "admin dashboard route loader server function"
graphify query "provider patient workspace components"
graphify explain "AppShell"
graphify query "TanStack Router authenticated layout guards"

# Data layer
graphify query "mobile staff offline sync worker"
graphify query "server functions patients middleware"
graphify explain "createWebRuntime"

# Backend
graphify query "Encore mobile tasks update API"
graphify query "patient vitals ICU fields backend"

# Mobile
graphify query "mobile staff tasks kanban data layer"
graphify query "mobile patient billing compliance screens"
```

## Agent Rules

1. Query graphify **before** broad repo scans for navigation questions.
2. If graph output disagrees with code, **trust code** and run `graphify update .`.
3. Do not recreate `docs/reference/` route inventories — graphify replaces them.
4. After doc or code changes, refresh: `graphify update .` (post-commit hook also rebuilds).

## Setup

```bash
uv tool install "graphifyy[sql,terraform]"   # CLI with SQL migration + Terraform extractors
graphify hook install                        # post-commit hook (async graph rebuild)
graphify pi install                          # Pi agent skill
graphify install --platform claude           # Claude Code agent skill
```

## Refresh

```bash
graphify update .
graphify query "your question here"
graphify explain "NodeName"
```

Graph size (approx, Dec 2026): ~21.9k nodes · ~62k edges, including SQL migrations and Terraform via `graphifyy[sql,terraform]`. `graph.html` is skipped when over 5k nodes.

---

## Optimization Verification Checklist (Jun 2026)

Maps each performance optimization to: (1) a graphify command, (2) code paths, (3) official doc URL.

Re-run after major changes:

```bash
graphify update . --no-cluster --force
graphify cluster-only . --no-viz --force
git rev-parse HEAD   # compare to graphify-out/GRAPH_REPORT.md "Built from commit"
```

| # | Optimization | Graphify command | Repo paths | Official doc |
|---|--------------|------------------|------------|--------------|
| 1 | **Nx affected CI** | `graphify explain "nx-base.sh script"` | `.github/workflows/ci.yaml`, `scripts/ci/nx-base.sh`, `scripts/ci/verify-nx-affected.sh`, `nx.json` | [Nx — affected](https://nx.dev/ci/features/affected) |
| 2 | **Nx cache (Actions restore)** | `graphify explain "nx-cache-dir.sh script"` | `scripts/ci/nx-cache-dir.sh`, `.github/workflows/ci.yaml` (`actions/cache`) | [GitHub Actions — Caching](https://docs.github.com/en/actions/using-workflows/caching-dependencies-to-speed-up-workflows) |
| 3 | **RLS `(select auth.uid())`** | `node scripts/audit-rls-performance.mjs` | `supabase/migrations/20260619000001_rls_performance_wrappers.sql`, `20260619000002_*`, `scripts/audit-rls-performance.mjs` | [Supabase — RLS perf (Call functions with select)](https://supabase.com/docs/guides/database/postgres/row-level-security#call-functions-with-select) |
| 4 | **Tenant filter audit** | `node scripts/audit-tenant-filters.mjs` | `scripts/audit-tenant-filters.mjs`, `apps/web-vite/app/lib/server/**/*-data.ts` | [Supabase — Add filters to every query](https://supabase.com/docs/guides/database/postgres/row-level-security#add-filters-to-every-query) |
| 5 | **Admin `ssr: "data-only"` + prefetch** | `graphify explain "prefetchAdminDashboardStats()"` | `apps/web-vite/app/lib/admin-route-prefetch.ts`, `app/routes/_authenticated._admin.*.tsx` | [TanStack Start — Selective SSR](https://tanstack.com/start/latest/docs/framework/react/guide/selective-ssr) |
| 6 | **React Compiler** | Grep `apps/web-vite/package.json` for `babel-plugin-react-compiler` | `apps/web-vite/vite.config.ts`, `apps/web-vite/package.json` | [react.dev — Compiler installation](https://react.dev/learn/react-compiler/installation) |
| 7 | **`analytics_cache` (Go)** | `graphify explain ".getAnalyticsCache()"` | `services/backend/reports/analytics_cache.go`, `analytics_cache_test.go` | [Encore — Caching patterns](https://encore.dev/docs/go/primitives/caching) |
| 8 | **Expo tree shaking** | Grep `eas.json` for `EXPO_UNSTABLE_TREE_SHAKING` | `apps/mobile-patient/eas.json`, `apps/mobile-staff/eas.json` | [Expo — Tree shaking](https://docs.expo.dev/guides/tree-shaking/) |
| 9 | **`keepPreviousData` pagination** | Read `facilities-history-table.tsx` | `facilities-history-table.tsx`, `fulfillment-inventory-table.tsx` | [TanStack Query — Paginated queries](https://tanstack.com/query/latest/docs/framework/react/guides/paginated-queries) |
| 10 | **React `<Activity>` panels** | `graphify explain "RightSidebarDrawer()"` | `apps/web-vite/app/components/shell/RightSidebarDrawer.tsx` | [react.dev — `<Activity>`](https://react.dev/reference/react/Activity) |
| 11 | **Lint/typecheck `^build`** | Grep `nx.json` for `"dependsOn": ["^build"]` | `nx.json`, `packages/shared/package.json` | [Nx — `dependsOn`](https://nx.dev/reference/project-configuration#dependson) |
| 12 | **pnpm cache (setup-node)** | Grep `cache: pnpm` in `ci.yaml` | `.github/workflows/ci.yaml` (`setup-node` + `cache-dependency-path: pnpm-lock.yaml`) | [setup-node — caching](https://github.com/actions/setup-node#caching-global-packages-data) |
| 13 | **Vitest 2-shard CI** | Read `ci.yaml` matrix `shard: [1, 2]` | `.github/workflows/ci.yaml`, `apps/web-vite/vite.config.ts` | [Vitest — `--shard`](https://vitest.dev/guide/cli.html) |
| 14 | **Matrix `max-parallel: 2`** | Grep `max-parallel` in `ci.yaml` | `.github/workflows/ci.yaml` | [GitHub Actions — `max-parallel`](https://docs.github.com/en/actions/writing-workflows/choosing-what-your-workflow-does/running-variations-of-jobs-in-a-workflow#defining-the-maximum-number-of-concurrent-jobs) |

### Web-search verification matrix

| Verifiable via official docs? | Items |
|-----------------------------|--------|
| **Yes — pattern matches docs** | Rows 1–2, 3–6, 8–10, 11–14 |
| **Yes — operational best practice** | Row 4 (tenant filters + RLS), Row 12 (setup-node pnpm cache) |
| **Partial — project-specific tuning** | Row 2 (Nx path under `RUNNER_TEMP` + lockfile/SHA keys), Row 7 (15min TTL) |
| **No — graphify/internal only** | INFERRED edges, community names, god-node rankings |

### Caveats

- **`<Activity>`**: React API still `unstable_*` lineage. Works in React 19 but not "stable" — risk on future React bumps. Pin React version.
- **Expo tree-shaking**: official but experimental. Verify prod build output each EAS.
- **React Compiler**: disabled in test mode (good); confirm `compilationMode` doesn't break test snapshots.

## Quick graphify recipes (copy-paste)

```bash
graphify explain "prefetchAdminDashboardStats()"
graphify path "prefetchAdminDashboardStats()" "_authenticated._admin.dashboard.tsx"
graphify explain ".getAnalyticsCache()"
graphify explain "RightSidebarDrawer()"
graphify path "RightSidebarDrawer()" "AppShell.tsx"
graphify explain "DataLayerRuntime"
```

## Graph freshness

| Field | How to check |
|-------|----------------|
| Commit stamp | `graphify-out/GRAPH_REPORT.md` → `Built from commit` vs `git rev-parse HEAD` |
| Code layer | `graphify update . --no-cluster` (no LLM) |
| Doc semantics | Full `/graphify --update` with `GEMINI_API_KEY` or `GOOGLE_API_KEY` |
| Post-commit hook | May leave `graphify-out/` dirty — commit refresh when modified |

## Related

- Agent summary: `AGENTS.md` § Recent performance work
- Human audit: `graphify-out/GRAPH_REPORT.md`

## Maintenance notes

- Prefer `graphify update .` / `graphify cluster-only . --no-viz` for the monorepo graph.
- Commit `GRAPH_REPORT.md` when dirty; `graph.json` is gitignored (local agent navigation).
