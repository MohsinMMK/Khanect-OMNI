---
phase: 21
slug: abdm-clinical-agent-integration
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-22
---

# Phase 21 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Go test + Encore tests + Vitest + Playwright |
| **Config file** | `services/backend/go.mod`, `apps/web/package.json`, `package.json` |
| **Quick run command** | `cd services/backend && go test ./abdm/... ./agent/...` |
| **Full suite command** | `pnpm nx run-many -t lint,typecheck,test,build --all` |
| **Estimated runtime** | ~300 seconds |

---

## Sampling Rate

- **After every task commit:** Run `cd services/backend && go test ./abdm/... ./agent/...`
- **After every plan wave:** Run `pnpm --filter @khanect/web exec vitest run` and `cd services/backend && go test ./abdm/... ./agent/...`
- **Before `$gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** 300 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 21-01-01 | 01 | 1 | ABDM-01, ABDM-02 | integration | `pnpm --filter @khanect/web exec vitest run src/server/trpc/routers/abdm.test.ts && cd services/backend && go test ./abdm/... -run "TestABDMReadModel|TestABHALinking|TestConsent"` | ❌ W0 | ⬜ pending |
| 21-01-02 | 01 | 1 | ABDM-01, ABDM-02 | integration | `cd services/backend && go test ./abdm/... -run "TestABHALinking|TestABDMReadModel|TestConsent|TestListPatientConsents"` | ⚠️ Partial | ⬜ pending |
| 21-01-03 | 01 | 1 | ABDM-01, ABDM-02 | integration | `pnpm --filter @khanect/web exec vitest run src/server/trpc/routers/abdm.test.ts` | ❌ W0 | ⬜ pending |
| 21-02-01 | 02 | 2 | ABDM-01, ABDM-02 | component + e2e | `pnpm --filter @khanect/web exec vitest run src/features/patients/components/abdm/PatientAbdmCard.test.tsx && pnpm --filter @khanect/web exec playwright test e2e/abdm-intake.spec.ts` | ❌ W0 | ⬜ pending |
| 21-02-02 | 02 | 2 | ABDM-01 | e2e | `pnpm --filter @khanect/web exec playwright test e2e/abdm-intake.spec.ts` | ❌ W0 | ⬜ pending |
| 21-02-03 | 02 | 2 | ABDM-01, ABDM-02 | component | `pnpm --filter @khanect/web exec vitest run src/features/patients/components/abdm/PatientAbdmCard.test.tsx` | ❌ W0 | ⬜ pending |
| 21-03-01 | 03 | 2 | ABDM-03, ABDM-04, ABDM-05 | integration + ops | `cd services/backend && go test ./abdm/... -run "TestHandleHIP|TestHandleHIU|TestX25519|TestHKDF|TestAESGCM|TestPushHIPData"` | ❌ W0 | ⬜ pending |
| 21-03-02 | 03 | 2 | ABDM-03, ABDM-04, ABDM-05 | integration | `cd services/backend && go test ./abdm/... -run "TestHandleHIP|TestHandleHIU|TestCallback|TestDocumentBundle|TestX25519|TestPushHIPData"` | ❌ W0 | ⬜ pending |
| 21-03-03 | 03 | 2 | ABDM-03 | ops smoke | `node scripts/abdm/verify-callback-reachability.mjs --help` | ❌ W0 | ⬜ pending |
| 21-04-01 | 04 | 3 | ABDM-06 | unit/integration | `cd services/backend && go test ./agent/... -run "TestABDM|TestQueryAgent"` | ❌ W0 | ⬜ pending |
| 21-04-02 | 04 | 3 | ABDM-06 | unit/integration | `cd services/backend && go test ./agent/... -run "TestToolCatalog|TestABDMAccess"` | ❌ W0 | ⬜ pending |
| 21-04-03 | 04 | 3 | ABDM-06 | unit/integration | `cd services/backend && go test ./agent/... -run "TestQueryAgent|TestABDMPendingSummary"` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `apps/web/e2e/abdm-intake.spec.ts` — ABDM-01 auth-mode discovery, OTP request/submission, retry, and fallback coverage
- [ ] `apps/web/src/server/trpc/routers/abdm.test.ts` — ABDM-01 and ABDM-02 linking/consent contract and role checks
- [ ] `services/backend/abdm/exchange_test.go` — ABDM-04 and ABDM-05 bundle/encryption/push coverage
- [ ] `services/backend/abdm/service_test.go` — ABDM-01 staged linking flow, final ABHA persistence, and read-model state coverage
- [ ] `services/backend/abdm/callback_integration_test.go` — ABDM-03 tenant resolution, idempotency, and status transitions
- [ ] `services/backend/agent/abdm_access_test.go` — ABDM-06 tool catalog and pending-summary coverage
- [ ] Public callback smoke checklist/script — staging and production reachability evidence

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Public signed callback reachability from outside cluster | ABDM-03 | Requires external network path and environment evidence | Perform signed POST against staging callback URL, confirm state transition and logs, then repeat in production with archived evidence |
| Intake UX copy and step clarity with OTP fallback | ABDM-01 | Human judgment needed for hospital workflow clarity | Run intake flow on web, validate dedicated ABHA step, auth-mode discovery, OTP request/submission, retry guidance, and fallback messaging with staff users |
| Clinical Agent pending-summary usefulness | ABDM-06 | Provider-facing wording and workflow clarity are qualitative | Trigger async ABDM fetch, verify provider sees structured pending summary with consent and next-status context |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 300s
- [x] Revised waves, task IDs, and commands match `21-01` through `21-04`
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
