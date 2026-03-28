---
phase: 31
slug: forms-valibot
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-28
---

# Phase 31 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest |
| **Config file** | `apps/web-vite/vitest.config.ts` |
| **Quick run command** | `pnpm --filter @khanect/web-vite exec vitest run` |
| **Full suite command** | `pnpm --filter @khanect/web-vite exec vitest run && pnpm --filter @khanect/data-layer exec vitest run` |
| **Estimated runtime** | ~30 seconds |

---

## Sampling Rate

- **After every task commit:** Run `pnpm --filter @khanect/web-vite exec vitest run`
- **After every plan wave:** Run full suite command
- **Before `/gsd:verify-work`:** Full suite must be green + typecheck + build
- **Max feedback latency:** 30 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 31-01-01 | 01 | 1 | FORM-01 | unit | `vitest run form-hook` | ❌ W0 | ⬜ pending |
| 31-01-02 | 01 | 1 | FORM-01 | unit | `vitest run mutation-contracts` | ❌ W0 | ⬜ pending |
| 31-02-01 | 02 | 2 | FORM-01 | unit | `vitest run login-form` | ❌ W0 | ⬜ pending |
| 31-02-02 | 02 | 2 | FORM-01 | unit | `vitest run patient-form` | ❌ W0 | ⬜ pending |
| 31-02-03 | 02 | 2 | FORM-01 | unit | `vitest run settings-form` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] Form hook unit test stubs
- [ ] Mutation contract validation test stubs
- [ ] Exemplar form render test stubs
