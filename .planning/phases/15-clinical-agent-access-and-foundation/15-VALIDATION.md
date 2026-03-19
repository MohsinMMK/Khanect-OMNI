---
phase: 15
slug: clinical-agent-access-and-foundation
status: in_progress
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-19
---

# Phase 15 - Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Go test (backend) / Vitest (web) / Vitest (mobile service level) |
| **Config file** | `services/backend/agent/` stdlib tests, `apps/web/vitest.config.ts`, `apps/mobile-patient/vitest.config.ts` |
| **Quick run command** | `cd services/backend && go test ./agent/...` |
| **Full suite command** | `pnpm nx run-many -t lint,typecheck,test,build --all` |
| **Estimated runtime** | ~180 seconds |

---

## Sampling Rate

- **After every task commit:** Run the narrowest relevant command for the files changed.
- **After every plan wave:** Run `cd services/backend && go test ./agent/...` plus the affected web/mobile tests.
- **Before `$gsd-verify-work`:** Full suite must be green.
- **Max feedback latency:** 90 seconds.

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 15-01-01 | 01 | 1 | CLIN-01 | unit | `cd services/backend && go test ./agent/... -run 'Test(IsAgentEnabled_Clinical|AgentAccessLevel|ToolCatalogFiltersByRole|QueryAgentBlocksUnauthorizedRestrictedAgent)' -count=1` | partial | pending |
| 15-01-02 | 01 | 1 | CLIN-02 | unit | `cd services/backend && go test ./agent/... -run 'TestToolCatalogFiltersByRole' -count=1` | partial | pending |
| 15-02-01 | 02 | 2 | CLIN-04 | integration | `pnpm --filter @khanect/web exec vitest run src/lib/mobile/patients/service.test.ts src/lib/mobile/openfga-caller-context.test.ts` | yes | green |
| 15-02-02 | 02 | 2 | CLIN-05 | unit | `pnpm --filter @khanect/web exec vitest run src/lib/compliance/consent/consent-manager.test.ts` | yes | green |
| 15-03-01 | 03 | 3 | CLIN-03 | component | `pnpm --filter @khanect/web exec vitest run src/features/dashboard/components/ClinicalWorklistPanel.test.tsx src/app/(provider)/provider/page.test.tsx` | yes | green |
| 15-03-02 | 03 | 3 | CLIN-03 | component | `pnpm --filter @khanect/web exec vitest run src/features/provider/components/ProviderClinicalCopilotSidebar.test.tsx` | yes | green |
| 15-04-01 | 04 | 4 | CLIN-04 | service | `pnpm --filter @khanect/mobile-patient exec vitest run src/lib/clinical-summary.test.ts` | yes | green |
| 15-04-02 | 04 | 4 | CLIN-04 | component | `pnpm --filter @khanect/mobile-patient exec vitest run src/app/(tabs)/records.test.tsx` | no | pending |

*Status: pending � green � red � flaky*

---

## Wave 0 Requirements

- [x] `services/backend/agent/access_test.go` - matrix-focused clinical access tests created.
- [x] `apps/web/src/lib/compliance/consent/consent-manager.test.ts` - consent verification and audit behavior tests created and run.
- [x] `apps/web/src/features/provider/components/ProviderClinicalCopilotSidebar.test.tsx` - provider sidebar behavior tests created and run.
- [x] `apps/mobile-patient/src/lib/clinical-summary.test.ts` - patient-safe summary contract tests created and run.
- [ ] `apps/mobile-patient/src/app/(tabs)/records.test.tsx` - records screen clinical summary tests.
- [x] `apps/mobile-patient/vitest.config.ts` - no expansion required for current service-level mobile coverage.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Provider sidebar preloads selected patient/worklist context | CLIN-03 | Context preload is easier to validate in-browser than through unit tests alone | Open provider dashboard, select patient from worklist, open sidebar, confirm matching patient context is shown |
| Patient summaries remain explanatory and non-diagnostic | CLIN-04 | Copy tone and safety language need human review | Open records tab with sample data and verify no recommendation/diagnosis language appears |
| Mutating clinical actions emit PII-free audit metadata | CLIN-05 | Requires inspecting persisted audit records/log payloads | Trigger note/vitals/care-plan action in a test environment and inspect audit payload for sanitized metadata only |

---

## Execution Evidence

- Wave 2 verified with:
  - `pnpm --filter @khanect/web exec vitest run src/lib/compliance/consent/consent-manager.test.ts src/lib/mobile/patients/service.test.ts src/lib/mobile/openfga-caller-context.test.ts`
  - `pnpm --filter @khanect/api-client run build`
  - `pnpm --filter @khanect/web run typecheck`
  - `pnpm --filter @khanect/mobile-patient run typecheck`
- Wave 3 verified with:
  - `pnpm --filter @khanect/web exec vitest run "src/features/dashboard/components/ClinicalWorklistPanel.test.tsx" "src/features/provider/components/ProviderClinicalCopilotSidebar.test.tsx" "src/features/patients/pages/PatientDetailsPageContent.test.tsx" "src/app/(provider)/provider/page.test.tsx"`
  - `pnpm --filter @khanect/web run typecheck`
- Wave 4 verified with:
  - `pnpm --filter @khanect/mobile-patient exec vitest run src/lib/clinical-summary.test.ts`
  - `pnpm --filter @khanect/mobile-patient run typecheck`
- Backend Encore verification remains blocked by:
  - `services/backend/agent/migrations/003_agent_audit_log.up.sql`
  - failure: `relation "tenants" does not exist`

## Validation Sign-Off

- [ ] All tasks have automated verify or Wave 0 dependencies.
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify.
- [ ] Wave 0 covers all missing references.
- [ ] No watch-mode flags.
- [ ] Feedback latency < 90s.
- [ ] `nyquist_compliant: true` set in frontmatter.

**Approval:** pending - backend Encore verification still blocked by the existing migration ordering issue.