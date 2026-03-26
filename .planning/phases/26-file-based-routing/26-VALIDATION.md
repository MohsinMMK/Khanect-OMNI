---
phase: 26
slug: file-based-routing
status: draft
nyquist_compliant: true
wave_0_complete: false
created: 2026-03-26
---

# Phase 26 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest (web-vite) + existing web vitest |
| **Config file** | `apps/web-vite/vitest.config.ts` |
| **Quick run command** | `pnpm --filter @khanect/web-vite exec vitest run` |
| **Full suite command** | `pnpm --filter @khanect/web-vite exec vitest run && pnpm --filter @khanect/web-vite run typecheck && pnpm --filter @khanect/web-vite run build` |
| **Estimated runtime** | ~30 seconds |

---

## Sampling Rate

- **After every task commit:** Run `pnpm --filter @khanect/web-vite exec vitest run`
- **After every plan wave:** Run full suite command
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 30 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 26-01-00 | 01 | 1 | Wave 0 tests | unit | `vitest run app/routes/__tests__/` | **Created by Task 0** | ⬜ pending |
| 26-01-01 | 01 | 1 | Layout routes | unit + grep | `vitest run && grep checks` | ✅ (W0 creates tests) | ⬜ pending |
| 26-01-02 | 01 | 1 | Auth guards | unit | `vitest run` | ✅ (W0 creates tests) | ⬜ pending |
| 26-02-01 | 02 | 1 | Route existence | build | `tsc --noEmit` | ✅ | ⬜ pending |
| 26-02-02 | 02 | 1 | Data loading | typecheck | `typecheck` | ✅ | ⬜ pending |
| 26-03a-01 | 03a | 2 | Data-layer contracts | unit | `vitest run` (data-layer) | ✅ | ⬜ pending |
| 26-03a-02 | 03a | 2 | ensureQueryData loaders | typecheck | `typecheck` | ✅ | ⬜ pending |
| 26-03b-01 | 03b | 2 | Data-layer contracts | unit | `vitest run` (data-layer) | ✅ | ⬜ pending |
| 26-03b-02 | 03b | 2 | ensureQueryData loaders | typecheck | `typecheck` | ✅ | ⬜ pending |
| 26-04-01 | 04 | 3 | Provider routes | typecheck | `typecheck` | ✅ | ⬜ pending |
| 26-05-01 | 05 | 2 | Facilities contracts | unit | `vitest run` (data-layer) | ✅ | ⬜ pending |
| 26-06-01 | 06 | 2 | Fulfillment contracts | unit | `vitest run` (data-layer) | ✅ | ⬜ pending |
| 26-07-01 | 07 | 1 | Platform routes | typecheck | `typecheck` | ✅ | ⬜ pending |
| 26-08-01 | 08 | 4 | Full integration | build | `build + typecheck + guardrail` | ✅ | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [x] `apps/web-vite/app/routes/__tests__/route-guards.test.ts` — Plan 01 Task 0 creates this
- [x] `apps/web-vite/app/routes/__tests__/route-labels.test.ts` — Plan 01 Task 0 creates this
- [x] Layout route guard tests (beforeLoad redirect behavior) — covered by route-guards.test.ts
- [x] Route tree completeness assertion — covered by route-labels.test.ts

*All Wave 0 test files are created by Plan 01 Task 0 before any production code.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Visual layout rendering | Layout chrome | Requires browser | Navigate each role layout, verify sidebar + topnav render |
| Lazy loading waterfall | Code splitting | Requires network tab | Check that leaf routes load separate chunks |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references (Plan 01 Task 0)
- [x] No watch-mode flags
- [x] Feedback latency < 30s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
