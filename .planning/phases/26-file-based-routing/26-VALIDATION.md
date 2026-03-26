---
phase: 26
slug: file-based-routing
status: draft
nyquist_compliant: false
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
| 26-01-01 | 01 | 1 | Layout routes | unit | `vitest run` | ❌ W0 | ⬜ pending |
| 26-01-02 | 01 | 1 | Auth guards | unit | `vitest run` | ❌ W0 | ⬜ pending |
| 26-02-01 | 02 | 2 | Route existence | build | `tsc --noEmit` | ✅ | ⬜ pending |
| 26-02-02 | 02 | 2 | Data loading | unit | `vitest run` | ❌ W0 | ⬜ pending |
| 26-03-01 | 03 | 3 | URL parity | integration | `vitest run` | ❌ W0 | ⬜ pending |
| 26-04-01 | 04 | 4 | Code splitting | build | `vite build --analyze` | ✅ | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `apps/web-vite/app/routes/__tests__/` — test directory for route tests
- [ ] Layout route guard tests (beforeLoad redirect behavior)
- [ ] Route tree completeness assertion

*Existing infrastructure covers framework installation — vitest already configured.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Visual layout rendering | Layout chrome | Requires browser | Navigate each role layout, verify sidebar + topnav render |
| Lazy loading waterfall | Code splitting | Requires network tab | Check that leaf routes load separate chunks |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 30s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
