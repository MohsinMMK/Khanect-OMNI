---
phase: 30
slug: data-tables-virtualization
status: complete
nyquist_compliant: true
wave_0_complete: true
created: 2026-03-28
---

# Phase 30 - Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest + nx |
| **Config file** | `packages/data-layer/vitest.config.ts`, `apps/web-vite/vitest.config.ts` |
| **Quick run command** | `pnpm --filter @khanect/data-layer test && pnpm --filter @khanect/web-vite exec vitest run app/lib/server-fns/table-data.test.ts` |
| **Full suite command** | `pnpm nx run-many -t lint,typecheck,test,build --all` |
| **Estimated runtime** | ~120 seconds |

---

## Sampling Rate

- **After every task commit:** Run the task-specific automated command for the touched plan.
- **After every plan wave:** Run `pnpm nx run-many -t lint,typecheck,test,build --all`.
- **Before `/gsd:verify-work`:** Run the full suite command and capture the manual narrow/desktop checks.
- **Max feedback latency:** 120 seconds for targeted checks

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 30-01-01 | 01 | 1 | TABLE-01 | contract + unit | `pnpm --filter @khanect/data-layer test && pnpm --filter @khanect/web-vite exec vitest run app/lib/server-fns/table-data.test.ts` | Completed in Plan 01 | ✅ green |
| 30-02-01 | 02 | 2 | TABLE-01 | route-source unit | `pnpm --filter @khanect/web-vite exec vitest run app/routes/__tests__/phase-30-admin-provider-tables.test.ts` | Completed in Plan 02 | ✅ green |
| 30-03-01 | 03 | 2 | TABLE-01 | route-source unit | `pnpm --filter @khanect/web-vite exec vitest run app/routes/__tests__/phase-30-platform-tables.test.ts` | Completed in Plan 03 | ✅ green |
| 30-04-01 | 04 | 2 | TABLE-01 | route-source unit | `pnpm --filter @khanect/web-vite exec vitest run app/routes/__tests__/phase-30-facilities-fulfillment-tables.test.ts` | Completed in Plan 04 | ✅ green |
| 30-05-01 | 05 | 3 | TABLE-01 | integration + verification | `pnpm nx run-many -t lint,typecheck,test,build --all` | Completed in Plan 05 | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Final Plan Split

- Plan 30-01: foundation and shared table-state plumbing
- Plan 30-02: admin/provider table screens
- Plan 30-03: platform table screens
- Plan 30-04: facilities and fulfillment table screens
- Plan 30-05: verification and closeout

## Wave 0 Requirements

- [x] `packages/data-layer/src/contracts/table.ts` — shared table-state contract and page-info shape
- [x] `packages/ui/src/components/table.tsx` — shared table primitive for desktop routes
- [x] `packages/ui/src/components/card.tsx` — card shell for narrow-screen expandable rows
- [x] `packages/ui/src/components/skeleton.tsx` — loading states for table shells and cards
- [x] `apps/web-vite/app/lib/server-fns/table-data.test.ts` — shared server-fn contract coverage for list inputs and page info

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Narrow-screen expandable cards animate smoothly | TABLE-01 | Motion quality is visual | Open a dense table route on a narrow viewport and verify summary-first cards expand and collapse cleanly |
| Desktop editorial tables feel premium | TABLE-01 | Visual treatment is subjective | Open the same route on a desktop viewport and verify sticky headers, subtle row framing, and hover lift |
| Row selection persists until manually cleared | TABLE-01 | Requires interaction sequencing | Select rows, sort and filter the table, then clear selection explicitly and confirm it is the only reset path |
| Server-side table state stays coherent | TABLE-01 | Needs an end-to-end browser smoke | Sort, filter, paginate, and switch between screens on live data and confirm the query state matches the UI |

---

## Validation Sign-Off

- [x] All tasks have explicit automated verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all missing references
- [x] No watch-mode flags
- [x] Feedback latency < 120s for targeted checks
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** passed
