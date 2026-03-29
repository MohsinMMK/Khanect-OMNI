---
phase: 36
slug: mobile-ui-alignment
status: draft
nyquist_compliant: true
wave_0_complete: true
created: 2026-03-30
---

# Phase 36 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest + TypeScript typecheck |
| **Config file** | `apps/mobile-patient/vitest.config.ts`, `apps/mobile-staff/vitest.config.ts`, `packages/shared/tsconfig.json` |
| **Quick run command** | `pnpm nx run-many -t typecheck,test --projects=mobile-patient,mobile-staff,shared` |
| **Full suite command** | `pnpm nx run-many -t lint,typecheck,test --projects=mobile-patient,mobile-staff,shared` |
| **Estimated runtime** | ~120 seconds |

---

## Sampling Rate

- **After every task commit:** Run `pnpm nx run-many -t typecheck,test --projects=mobile-patient,mobile-staff,shared`
- **After every plan wave:** Run `pnpm nx run-many -t lint,typecheck,test --projects=mobile-patient,mobile-staff,shared`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 120 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 36-01-01 | 01 | 1 | UI-01 | typecheck | `pnpm --filter @khanect/shared run typecheck` | ✅ | ⬜ pending |
| 36-01-02 | 01 | 1 | UI-01 | build | `pnpm --filter @khanect/shared run build` | ✅ | ⬜ pending |
| 36-02-01 | 02 | 1 | UI-01 | unit/regression | `pnpm --filter @khanect/mobile-patient exec vitest run` | ✅ | ⬜ pending |
| 36-03-01 | 03 | 2 | UI-01 | typecheck | `pnpm --filter @khanect/mobile-patient run typecheck` | ✅ | ⬜ pending |
| 36-04-01 | 04 | 2 | UI-01 | typecheck | `pnpm --filter @khanect/mobile-staff run typecheck` | ✅ | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [x] Existing mobile and shared typecheck infrastructure is present.
- [x] Existing mobile Vitest infrastructure is present.
- [ ] Add shared mobile-ui export or smoke tests if new token/component modules are introduced.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Patient and staff feel distinct while sharing the same system | UI-01 | visual expression and density are not fully provable by unit tests | compare at least one patient shell screen and one staff shell screen in an Expo runtime or simulator and confirm spacing, emphasis, and accent treatment differ while component structure stays aligned |
| Shared shell adoption updates visible navigation-surfaces correctly | UI-01 | NativeTabs and screen chrome need runtime visual confirmation | review patient and staff tab shells after adoption and capture summary notes/screenshots in plan closeout |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 120s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
