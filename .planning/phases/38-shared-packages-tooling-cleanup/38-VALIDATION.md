---
phase: 38
slug: shared-packages-tooling-cleanup
status: completed
nyquist_compliant: true
wave_0_complete: true
created: 2026-03-30
completed_date: 2026-03-30
---

# Phase 38 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | shell command matrix + package typecheck/check commands |
| **Config file** | `.planning/codebase/cleanup/VERIFICATION-MATRIX.md` |
| **Quick run command** | `node scripts/audit-cleanup-candidates.mjs --json && pnpm --filter @khanect/shared run typecheck && pnpm --filter @khanect/data-layer run typecheck && pnpm --filter @khanect/api-client run typecheck && pnpm --filter @khanect/web-vite run check && rg -n "\"dev:web\"|\"build:web\"|\"dev:web-vite:vp\"|\"build:web-vite:vp\"" package.json` |
| **Full suite command** | `node scripts/audit-cleanup-candidates.mjs --json && pnpm --filter @khanect/shared run typecheck && pnpm --filter @khanect/data-layer run typecheck && pnpm --filter @khanect/api-client run typecheck && pnpm --filter @khanect/web-vite run check && rg -n "\"dev:web\"|\"build:web\"|\"dev:web-vite:vp\"|\"build:web-vite:vp\"" package.json && rg -n "@khanect/api-client/schemas" apps/web/src && rg -n "documentsListQueryOptions|statisticsOverviewQueryOptions|useDocumentsListQuery|useStatisticsOverviewQuery" apps/web-vite packages/data-layer/src && rg -n "@khanect/ui" apps packages && rg -n "from '@khanect/shared'|from '@khanect/shared/navigation'" apps/mobile-patient/src apps/mobile-staff/src` |
| **Estimated runtime** | ~45 seconds |

---

## Sampling Rate

- **After every task commit:** Run the quick run command
- **After every plan wave:** Run the full suite command
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 60 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 38-01-01 | 01 | 1 | SIMP-02 | tooling | `node scripts/audit-cleanup-candidates.mjs --json && rg -n "\"dev:web\"|\"build:web\"|\"dev:web-vite:vp\"|\"build:web-vite:vp\"" package.json` | ✅ | ✅ completed |
| 38-02-01 | 02 | 1 | SIMP-01 | package typecheck | `pnpm --filter @khanect/shared run typecheck && pnpm --filter @khanect/data-layer run typecheck && pnpm --filter @khanect/api-client run typecheck` | ✅ | ✅ completed |
| 38-03-01 | 03 | 2 | SIMP-01 | consumer proof | `pnpm --filter @khanect/web-vite run check && rg -n "@khanect/ui" apps packages` | ✅ | ✅ completed |
| 38-04-01 | 04 | 2 | SIMP-02 | summary guardrail | `node scripts/audit-cleanup-candidates.mjs --json` | ✅ | ✅ completed |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions | Status |
|----------|-------------|------------|-------------------|--------|
| Blocked root web scripts still remain blocked rather than silently retargeted | SIMP-02 | Command output alone cannot prove intent | Read `package.json`, `scripts/run-web-command.mjs`, and `scripts/lib/load-web-env.mjs` after each script change and confirm blocked root compat names still route through `apps/web` unless a later phase explicitly resolves that ambiguity | ✅ Verified |
| `packages/ui` cleanup does not collapse the `apps/web` vs `apps/web-vite` comparison boundary | SIMP-01 | Requires architectural judgment across two active web surfaces | Compare `packages/ui`, `apps/web-vite`, and legacy `apps/web/src/components/ui` before deleting or merging any overlapping primitive | ✅ Verified |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 60s
- [x] `nyquist_compliant: true` set in frontmatter
- [x] All task statuses updated from pending to completed

**Approval:** ✅ Approved (2026-03-30)
