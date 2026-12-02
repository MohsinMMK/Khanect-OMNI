# Plans

Active product / engineering plans. Completed or superseded plans are deleted from this tree (history lives in `git log`).

| Plan | Status | Notes |
|------|--------|-------|
| [`2026-11-09-coss-migration.md`](./2026-11-09-coss-migration.md) | **Active** | Stages 1–6 merged on feat/coss-schedule; Stage 7 (auth + marketing on coss) pending; Stage 8 docs consolidated Dec 2026 (AGENTS.md Design System) |
| [`backend-frontend-coverage.md`](./backend-frontend-coverage.md) | **Active** | Backend ↔ frontend readiness matrix; refresh with `node scripts/audit/backend-frontend-coverage.mjs` |

## Removed (legacy)

| Former plan | Why removed |
|-------------|-------------|
| `admin-dashboard-grid.md` | Superseded by widget dashboard (`DashboardGrid`) |
| `frontend-auth-tenant.md` | Next.js/tRPC body obsolete; `resolveTenantProfile` already in code |
