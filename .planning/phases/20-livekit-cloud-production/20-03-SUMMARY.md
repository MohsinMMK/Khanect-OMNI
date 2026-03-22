---
phase: 20-livekit-cloud-production
plan: 20-03
type: execute
wave: 2
completed: "2026-03-22"
---

# Phase 20 Plan 03: LiveKit Observability Integration — Summary

**Objective:** Integrate observability for the self-hosted LiveKit runtime and the existing Go voice pipeline so Phase 20 has real media and session health evidence.

**Duration:** ~45 minutes
**Tasks Completed:** 3/3

---

## Accomplishments

### Task 1: Wire Backend Voice Metrics (TDD)
- ✅ Wired `NewPrometheusMetricsCollector()` into backend startup when `AGENT_PROMETHEUS_ENABLED=true`
- ✅ Extended LiveKit agent to record room joins, disconnects, reconnects, and audio-publish failures
- ✅ Fixed `MetricsCollector` interface to use `gobreaker.State` instead of `int`
- ✅ Added 6 new LiveKit-specific metrics:
  - `khanect_agent_livekit_room_joins_total`
  - `khanect_agent_livekit_room_disconnects_total`
  - `khanect_agent_livekit_reconnects_total`
  - `khanect_agent_livekit_audio_publish_failures_total`
  - `khanect_agent_livekit_active_rooms`
- ✅ Updated tests to cover new metrics and circuit breaker state changes

### Task 2: Create Observability Artifacts
- ✅ **prometheus-scrape.yaml**: ServiceMonitor resources for LiveKit server (port 6789) and backend voice metrics
- ✅ **alerts.yaml**: 12 Prometheus alert rules covering:
  - Scrape health (LiveKit server, backend voice)
  - Media plane issues (no active rooms, high disconnect rate, join failures)
  - App plane issues (escalation rate, P0 triggers, audio publish failures, reconnection storms)
  - Circuit breaker and latency monitoring
- ✅ **livekit-dashboard.json**: Grafana dashboard with 15 panels combining media-plane and app-plane metrics

### Task 3: Create Operator Smoke Checklist
- ✅ Comprehensive checklist for post-staging call verification
- ✅ Grafana panel verification with expected values and screenshot requirements
- ✅ PromQL query verification section
- ✅ Alert condition reference with blocker vs warning classification
- ✅ Android-first validation aligned with Phase 20 requirements
- ✅ Language-specific verification (EN/HI/TE) and network condition (Wi-Fi/4G) coverage
- ✅ Sign-off section with go/no-go decision criteria

---

## Files Created/Modified

| File | Purpose | Lines |
|------|---------|-------|
| `services/backend/agent/service.go` | Wire Prometheus collector when AGENT_PROMETHEUS_ENABLED | +11 |
| `services/backend/agent/livekit_agent.go` | Add metrics calls for room lifecycle events | +35 |
| `services/backend/observability/agent/metrics.go` | Add LiveKit-specific metrics and fix interface | +55 |
| `services/backend/observability/agent/metrics_test.go` | Add tests for LiveKit metrics and circuit breaker | +73 |
| `infra/observability/livekit/prometheus-scrape.yaml` | Prometheus scrape config for LiveKit and backend | 118 |
| `infra/observability/livekit/alerts.yaml` | Prometheus alert rules for voice health | 225 |
| `infra/observability/livekit/livekit-dashboard.json` | Grafana dashboard JSON for voice observability | 401 |
| `docs/operations/voice/livekit-observability-checklist.md` | Operator smoke checklist for validation | 292 |

---

## Key Decisions

1. **Metric Naming**: All metrics use `khanect_agent_` prefix for consistency with existing observability
2. **Tenant Hashing**: Tenant IDs hashed as `hash:first8chars` for privacy (consistent with Phase 13)
3. **Interface Fix**: Changed `RecordCircuitBreakerStateChange` signature from `int` to `gobreaker.State` to match actual usage
4. **Dashboard Design**: Combined media-plane (LiveKit server) and app-plane (backend) metrics in single dashboard
5. **Alert Severity**: Audio publish failures and scrape failures marked as critical (potential patient impact)

---

## Verification Status

| Verification | Status | Evidence |
|--------------|--------|----------|
| Backend Go files pass gofmt | ✅ | All files formatted |
| Dashboard JSON parses | ✅ | `node -e "JSON.parse(...)"` successful |
| Metrics follow naming convention | ✅ | All use `khanect_agent_` prefix |
| Checklist has required content | ✅ | 33 matches for booking/reconnect/Grafana/screenshot/alert |

---

## Commits

1. `95f38bb95` — feat(observability): wire backend voice metrics for LiveKit
2. `97396a73d` — feat(observability): add LiveKit scrape, alert, and dashboard artifacts
3. `8332285a5` — docs(operations): add LiveKit observability smoke checklist

---

## Next Steps

- Plan 20-04: Mobile fallback UX, Android device evidence, and pilot rollout runbook
- After 20-04: Full Phase 20 validation with physical device testing per checklist

---

## Artifacts Available

- **Metrics**: `khanect_agent_*` and `livekit_*` series now defined and wired
- **Scraping**: `infra/observability/livekit/prometheus-scrape.yaml` ready for deployment
- **Alerts**: `infra/observability/livekit/alerts.yaml` ready for Prometheus Operator
- **Dashboard**: `infra/observability/livekit/livekit-dashboard.json` importable to Grafana
- **Checklist**: `docs/operations/voice/livekit-observability-checklist.md` for operators
