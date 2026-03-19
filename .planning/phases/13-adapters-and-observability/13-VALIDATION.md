---
phase: 13
slug: adapters-and-observability
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-19
---

# Phase 13 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Go test (backend) / Jest (mobile) |
| **Config file** | `services/backend/agent/` has existing tests |
| **Quick run command** | `go test ./services/backend/agent/...` |
| **Full suite command** | `pnpm nx run-many -t lint,typecheck,test,build --all` |
| **Estimated runtime** | ~120 seconds |

---

## Sampling Rate

- **After every task commit:** Run `go test ./services/backend/agent/...`
- **After every plan wave:** Run full verification suite
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 60 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 13-01-01 | 01 | 1 | AGENT-12 | unit | `go test ./services/backend/observability/agent/...` | ❌ W0 | ⬜ pending |
| 13-01-02 | 01 | 1 | AGENT-12 | unit | `go test ./services/backend/agent/... -run TestMetrics` | ❌ W0 | ⬜ pending |
| 13-02-01 | 02 | 1 | AGENT-12 | unit | `go test ./services/backend/appointments/...` | ❌ W0 | ⬜ pending |
| 13-02-02 | 02 | 1 | AGENT-12 | unit | `go test ./services/backend/patients/...` | ❌ W0 | ⬜ pending |
| 13-03-01 | 03 | 2 | AGENT-12 | unit | `go test ./services/backend/agent/... -run TestSentry` | ❌ W0 | ⬜ pending |
| 13-03-02 | 03 | 2 | AGENT-12 | unit | `go test ./services/backend/agent/... -run TestPricing` | ❌ W0 | ⬜ pending |
| 13-04-01 | 04 | 2 | AGENT-12 | integration | Manual verification | N/A | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `services/backend/observability/agent/metrics_test.go` — metrics tests
- [ ] `services/backend/observability/agent/logging_test.go` — logging tests
- [ ] `services/backend/appointments/agent_adapter_test.go` — adapter tests
- [ ] `services/backend/patients/agent_adapter_test.go` — adapter tests
- [ ] `services/backend/agent/sentry_test.go` — Sentry integration tests
- [ ] `services/backend/agent/pricing_test.go` — pricing tracking tests

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Prometheus metrics endpoint | AGENT-12 | Requires running server | `curl http://localhost:8080/metrics` should show `khanect_agent_*` metrics |
| Sentry error capture | AGENT-12 | Requires Sentry DSN | Trigger error in agent, verify in Sentry dashboard |
| Mobile analytics | AGENT-12 | Requires physical device | Verify voice session events logged to analytics |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 60s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
