# Graphify × Official Docs — Optimization Verification Checklist

Maps each **Jun 2026 performance optimization** to:
1. A **graphify command** (repo structure proof)
2. **Code paths** in this repo
3. An **official documentation URL** (web-verifiable pattern)

Re-run after major changes:

```bash
graphify update . --no-cluster --force
graphify cluster-only . --no-viz --force
git rev-parse HEAD   # compare to graphify-out/GRAPH_REPORT.md "Built from commit"
```

---

## Checklist

| # | Optimization | Graphify command | Expected graph / code signal | Repo paths | Official doc |
|---|--------------|------------------|------------------------------|------------|--------------|
| 1 | **Nx affected CI** | `graphify explain "nx-base.sh script"` or grep `graphify-out/graph.json` for `scripts/ci/nx-base.sh` | CI scripts linked in workflow community | `.github/workflows/ci.yaml`, `scripts/ci/nx-base.sh`, `scripts/ci/verify-nx-affected.sh`, `nx.json` (`defaultBase: master`) | [Nx — Run only tasks affected by a PR](https://nx.dev/ci/features/affected) |
| 2 | **Persistent Nx cache** | `graphify explain "nx-cache-dir.sh script"` | `scripts/ci/nx-cache-dir.sh` node in graph | `scripts/ci/nx-cache-dir.sh`, `.github/workflows/ci.yaml` (Configure persistent Nx cache step) | [Nx — Remote cache](https://nx.dev/docs/features/ci-features/remote-cache) (local persistent dir is self-hosted variant) |
| 3 | **RLS `(select auth.uid())`** | `node scripts/audit-rls-performance.mjs` (fewer bare `auth.uid()` in *live* policies after migrate) | SQL migration nodes if indexed; audit script passes on new migrations | `supabase/migrations/20260619000001_rls_performance_wrappers.sql`, `20260619000002_rls_performance_wrappers_batch2.sql`, `scripts/audit-rls-performance.mjs` | [Supabase — RLS performance (Call functions with select)](https://supabase.com/docs/guides/database/postgres/row-level-security#call-functions-with-select) |
| 4 | **Tenant filter audit** | `node scripts/audit-tenant-filters.mjs` | Complements RLS — app-layer `.eq('tenant_id')` | `scripts/audit-tenant-filters.mjs`, `apps/web-vite/app/lib/server/**/*-data.ts` | [Supabase — Add filters to every query](https://supabase.com/docs/guides/database/postgres/row-level-security#add-filters-to-every-query) |
| 5 | **Admin `ssr: "data-only"` + prefetch** | `graphify explain "prefetchAdminDashboardStats()"` | `graphify path "prefetchAdminDashboardStats()" "_authenticated._admin.dashboard.tsx"` → 1-hop `imports` | `apps/web-vite/app/lib/admin-route-prefetch.ts`, `app/routes/_authenticated._admin.{dashboard,statistics,compliance,billing,documents,patients,staff,schedule,tasks,ai-insights}.tsx` | [TanStack Start — Selective SSR (`ssr: 'data-only'`)](https://tanstack.com/start/latest/docs/framework/react/guide/selective-ssr) |
| 6 | **React Compiler** | Grep graph or `apps/web-vite/package.json` for `babel-plugin-react-compiler` | Babel plugin in vite config (test mode excluded) | `apps/web-vite/vite.config.ts`, `apps/web-vite/package.json` | [react.dev — Compiler installation](https://react.dev/learn/react-compiler/installation) |
| 7 | **`analytics_cache` (Go)** | `graphify explain ".getAnalyticsCache()"` | `graphify explain ".setAnalyticsCache()"` — called from reports service | `services/backend/reports/analytics_cache.go`, `analytics_cache_test.go` | [Encore — Caching patterns](https://encore.dev/docs/go/primitives/caching) (app-specific TTL; no exact 15min rule in docs) |
| 8 | **Expo tree shaking** | Grep `graphify-out/graph.json` for `EXPO_UNSTABLE_TREE_SHAKING` or read `eas.json` | Production EAS env flags on both mobile apps | `apps/mobile-patient/eas.json`, `apps/mobile-staff/eas.json` | [Expo — Tree shaking (`EXPO_UNSTABLE_TREE_SHAKING`)](https://docs.expo.dev/guides/tree-shaking/) |
| 9 | **`keepPreviousData` pagination** | Read `staff-table.tsx` / phase-30 tests | `keepPreviousData` string in table components | `apps/web-vite/app/components/tables/staff-table.tsx`, `facilities-history-table.tsx`, `fulfillment-inventory-table.tsx` | [TanStack Query — Paginated queries + `keepPreviousData`](https://tanstack.com/query/latest/docs/framework/react/guides/paginated-queries) |
| 10 | **React `<Activity>` panels** | `graphify explain "RightSidebarDrawer()"` | `graphify path "RightSidebarDrawer()" "AppShell.tsx"` | `apps/web-vite/app/components/shell/RightSidebarDrawer.tsx` | [react.dev — `<Activity>`](https://react.dev/reference/react/Activity) |
| 11 | **Lint/typecheck `^build`** | Grep `nx.json` for `"dependsOn": ["^build"]` under `lint` / `typecheck` / `test` | `nx run mobile-staff:lint` builds `@khanect/shared` when `dist/` missing | `nx.json`, `packages/shared/package.json` (`exports` → `dist/`) | [Nx — `dependsOn` / task pipelines](https://nx.dev/reference/project-configuration#dependson) |
| 12 | **Persistent pnpm store** | `graphify explain "pnpm-store-dir.sh script"` | `pnpm config set store-dir`; path includes `RUNNER_NAME` on VPS | `scripts/ci/pnpm-store-dir.sh`, `.github/workflows/ci.yaml` | [pnpm — settings via env/CLI](https://pnpm.io/settings) · `pnpm help install` (`--store-dir`) |
| 13 | **Vitest 2-shard CI** | Read `ci.yaml` matrix `shard: [1, 2]` | `vite.config.ts` `shard: process.env.VITEST_SHARD/...` | `.github/workflows/ci.yaml`, `apps/web-vite/vite.config.ts` | [Vitest CLI — `--shard index/count`](https://vitest.dev/guide/cli.html) |
| 14 | **Matrix `max-parallel: 2`** | Grep `max-parallel` in `ci.yaml` | Matches 2 self-hosted runners | `.github/workflows/ci.yaml` (`test-web-vite` strategy) | [GitHub Actions — `strategy.max-parallel`](https://docs.github.com/en/actions/writing-workflows/choosing-what-your-workflow-does/running-variations-of-jobs-in-a-workflow#defining-the-maximum-number-of-concurrent-jobs) |

---

## Quick graphify recipes (copy-paste)

```bash
# Admin SSR prefetch wiring
graphify explain "prefetchAdminDashboardStats()"
graphify explain "prefetchAdminAiInsights()"
graphify path "prefetchAdminDashboardStats()" "_authenticated._admin.dashboard.tsx"

# Backend analytics cache
graphify explain ".getAnalyticsCache()"
graphify explain ".setAnalyticsCache()"

# Shell Activity panels
graphify explain "RightSidebarDrawer()"
graphify path "RightSidebarDrawer()" "AppShell.tsx"

# Data layer hub (architecture)
graphify explain "DataLayerRuntime"
```

---

## Web-search verification matrix

| Verifiable via official docs? | Items |
|-----------------------------|--------|
| **Yes — pattern matches docs** | Rows 1, 3–6, 8–10, 11, 13–14 |
| **Yes — operational best practice** | Row 4 (tenant filters + RLS), Row 12 (per-runner store path) |
| **Partial — project-specific tuning** | Row 2 (persistent Nx path on VPS), Row 7 (15min TTL) |
| **No — graphify/internal only** | INFERRED edges, community names, god-node rankings, isolated-node count |

---

## Graph freshness

| Field | How to check |
|-------|----------------|
| Commit stamp | `graphify-out/GRAPH_REPORT.md` → `Built from commit` vs `git rev-parse HEAD` |
| Code layer | `graphify update . --no-cluster` (no LLM) |
| Doc semantics | Full `/graphify --update` with `GEMINI_API_KEY` or `GOOGLE_API_KEY` |
| Post-commit hook | May leave `graphify-out/` dirty — commit refresh when modified |

---

## Related

- Navigation recipes: `docs/graphify-navigation.md`
- Agent summary: `AGENTS.md` § Recent performance work
- Human audit: `graphify-out/GRAPH_REPORT.md`