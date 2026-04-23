# LiveKit Observability Smoke Checklist - Phase 20

## Status (2026-04-23)

**PARTIALLY EXECUTABLE** — LiveKit server is deployed in `voice` namespace (2 replicas). Observability manifests are ready but Prometheus/Grafana deployment status in `observability` namespace is unconfirmed. Physical device testing still blocked.

### Implementation readiness

| Component | Status | Location |
|-----------|--------|----------|
| LiveKit metrics interface | Implemented | `services/backend/agent/circuit_breaker.go` (`LiveKitMetricsCollector`) |
| Prometheus metrics collector | Implemented | `services/backend/agent/service.go` (enabled via `AGENT_PROMETHEUS_ENABLED=true`) |
| Noop metrics fallback | Implemented | `services/backend/agent/circuit_breaker.go` (`noopLiveKitMetrics`) |
| Prometheus ServiceMonitor manifest | Ready to apply | `infra/observability/livekit/prometheus-scrape.yaml` |
| PrometheusRule alert manifest | Ready to apply | `infra/observability/livekit/alerts.yaml` |
| Grafana dashboard JSON | Ready to import | `infra/observability/livekit/livekit-dashboard.json` |
| LiveKit server on DOKS | **DEPLOYED** | `voice` namespace, 2 replicas, TURN LB at `209.38.127.32` |
| Prometheus/Grafana on DOKS | **NOT CONFIRMED** | `observability` namespace defined in `infra/k8s/base/namespaces.yaml` but deployment status unknown |

### Blockers

1. ~~**LiveKit server not deployed**~~ **RESOLVED** — `voice` namespace exists with Helm release, 2 replicas running.
2. ~~**LiveKit secrets not set**~~ **RESOLVED** — Secrets populated in K8s (`livekit-credentials` in `voice` namespace) and backend patched with internal service URL.
3. **Physical Android device required** — Expo Go does not support WebRTC; need Expo development build on Android 12+.
4. **Observability stack deployment unconfirmed** — Prometheus Operator + Grafana need to be running in the `observability` namespace before ServiceMonitor/PrometheusRule can take effect.

### Namespace correction

The alert and scrape manifests reference `namespace: monitoring`. The actual K8s namespace is `observability`. Update the manifests or create a `monitoring` namespace alias before applying.

> **Purpose:** Validate LiveKit voice observability is fully operational before production pilot.
> **Prerequisites:** LiveKit server deployed, Prometheus scraping, Grafana dashboard imported.
> **Device:** Android phone with Expo development build (per Phase 20 Android-first validation bar).

---

## Pre-Flight Checks

Before starting voice tests, confirm the infrastructure is ready:

| Check | Command/Query | Expected Result |
|-------|---------------|-----------------|
| LiveKit pod running | `kubectl get pods -n voice` (or `-n livekit` depending on deploy) | 1+ pods in `Running` state |
| Prometheus scraping | `kubectl get servicemonitor -n observability livekit-metrics` | ServiceMonitor exists |
| Dashboard imported | Grafana UI → Dashboards → "LiveKit Voice Health" | Dashboard loads without errors |
| Alert rules active | `kubectl get prometheusrule -n observability livekit-alerts` | PrometheusRule exists |

---

## Test 1: Booking Flow Validation

**Goal:** Verify a complete booking voice call generates expected metrics and no alerts fire.

### Steps

1. **Start voice call** on Android app
2. **Complete a booking** (e.g., "Book an appointment for tomorrow at 10am")
3. **End call normally** (say "thank you" or tap end call)

### Grafana Verification

Query these panels in the "LiveKit Voice Health" dashboard immediately after the call:

| Panel | Query/Metric | Expected Pattern |
|-------|--------------|------------------|
| Active Voice Sessions | `khanect_agent_livekit_active_rooms` | Starts at 0 → 1 → 0 |
| Room Join Rate | `khanect_agent_livekit_room_joins_total{status="success"}` | Increments by 1 |
| Audio Publish Failures | `khanect_agent_livekit_audio_publish_failures_total` | Remains at 0 |
| Room Disconnect Reasons | `khanect_agent_livekit_room_disconnects_total` | One entry with `reason="normal"` |
| Voice Sessions | `khanect_agent_voice_sessions_total{outcome="success"}` | Increments by 1 |
| Escalation Rate | `khanect_agent_escalations_total` | No change (or < 10%) |

### Screenshot Checklist

Capture the following dashboard sections:

- [ ] **Panel 1-3:** Active Sessions, Room Join Rate, Audio Failures (top row)
- [ ] **Panel 7:** Voice Sessions Over Time (shows the completed session)
- [ ] **Panel 9:** P0 Emergency Triggers (should show 0)

---

## Test 2: Reconnect Recovery Validation

**Goal:** Verify network transitions trigger reconnect metrics and session continuity is maintained.

### Steps

1. **Start voice call** on Android app (WiFi)
2. **Trigger reconnect:** Disable WiFi → switch to 4G
3. **Wait 5-10 seconds** for reconnect
4. **Trigger second reconnect:** Re-enable WiFi
5. **Complete booking** or end call normally

### Grafana Verification

| Panel | Query/Metric | Expected Pattern |
|-------|--------------|------------------|
| Reconnection Activity | `khanect_agent_livekit_reconnects_total{outcome="attempt"}` | 2+ increments |
| Reconnection Success | `khanect_agent_livekit_reconnects_total{outcome="success"}` | 2+ increments |
| Active Voice Sessions | `khanect_agent_livekit_active_rooms` | Stays at 1 (doesn't drop to 0) |
| Escalation Rate | `khanect_agent_escalations_total` | No significant increase |
| Room Disconnect Reasons | `khanect_agent_livekit_room_disconnects_total` | No new entries during reconnect |

### Alert Verification

During reconnect test, these alerts must NOT fire:

| Alert | Severity | Check |
|-------|----------|-------|
| `LiveKitHighDisconnectRate` | warning | Should not trigger |
| `LiveKitHighReconnectRate` | warning | May trigger (expected) |
| `LiveKitAudioPublishFailureRate` | critical | Must NOT trigger |
| `LiveKitRoomJoinFailureRate` | warning | Must NOT trigger |

### Screenshot Checklist

- [ ] **Panel 4:** Reconnection Activity (shows attempt + success lines)
- [ ] **Panel 1:** Active Voice Sessions (flat line at 1, no drops)
- [ ] **Panel 5:** Room Disconnect Reasons (no spikes during test)

---

## Test 3: Language Coverage (English, Hindi, Telugu)

**Goal:** Verify voice sessions work across all P0-supported languages and generate language-tagged metrics.

### Steps

For each language:
1. Start voice call
2. Speak in the target language (e.g., "नमस्ते" for Hindi, "నమస్కారం" for Telugu)
3. Complete a simple booking or information request
4. End call

### Metric Verification

| Language | Session Metric | Language Label |
|----------|---------------|----------------|
| English | `khanect_agent_voice_sessions_total` | `language="en"` |
| Hindi | `khanect_agent_voice_sessions_total` | `language="hi"` |
| Telugu | `khanect_agent_voice_sessions_total` | `language="te"` |

Verify query:
```promql
sum by (language) (khanect_agent_voice_sessions_total[1h])
```

Expected: All three languages appear with non-zero counts.

---

## Test 4: Alert Conditions (Negative Testing)

**Goal:** Verify alerts trigger under failure conditions and are actionable.

### Simulate Audio Publish Failure

This requires backend testing with audio disabled or network blocked:

| Condition | Expected Alert | Verification |
|-----------|---------------|--------------|
| Block UDP 7881 (LiveKit RTC) | `LiveKitAudioPublishFailureRate` fires | Check Alertmanager |
| Stop LiveKit server | `LiveKitMetricsScrapeFailure` fires | Check Alertmanager |
| Simulate 50%+ failed joins | `LiveKitRoomJoinFailureRate` fires | Manual test only |

### Alert Response Checklist

For each triggered alert, verify:

- [ ] Alert appears in Alertmanager UI
- [ ] Alert has correct severity label
- [ ] Alert includes `tenant_hash` label (privacy-compliant)
- [ ] Runbook URL is accessible
- [ ] Alert auto-resolves when condition clears

---

## Dashboard Panel Reference

| Panel ID | Name | Purpose | Booking Test | Reconnect Test |
|----------|------|---------|--------------|----------------|
| 1 | Active Voice Sessions | Current sessions | ✅ | ✅ |
| 2 | Room Join Rate | Join success/failure | ✅ | - |
| 3 | Audio Publish Failures | Critical TTS health | ✅ | ✅ |
| 4 | Reconnection Activity | Reconnect patterns | - | ✅ |
| 5 | Room Disconnect Reasons | Why sessions end | ✅ | ✅ |
| 6 | Escalation Rate | Human handoff rate | ✅ | ✅ |
| 7 | Voice Sessions Over Time | Session outcomes | ✅ | - |
| 8 | Circuit Breaker State | STT/TTS health | - | - |
| 9 | P0 Emergency Triggers | Safety monitoring | ✅ | ✅ |
| 10 | Request Latency | Backend performance | - | - |
| 11 | Tool Call Rate | Agent tool usage | - | - |
| 12 | Booking Verification Panel | Test guidance | ✅ | - |
| 13 | Reconnect Verification Panel | Test guidance | - | ✅ |

---

## Success Criteria

Phase 20 observability is **READY** when:

- [ ] Booking test: All metrics increment correctly, no critical alerts
- [ ] Reconnect test: Active sessions remain stable, reconnect metrics increment
- [ ] Language test: All three P0 languages show session counts
- [ ] Screenshots captured for all 6 required panels
- [ ] Alert rules verified to fire and auto-resolve
- [ ] Dashboard loads in < 3 seconds with 1 hour time range

## Failure Criteria (Blockers)

STOP and escalate if:

- [ ] `LiveKitAudioPublishFailureRate` alert fires during normal operation
- [ ] Active sessions metric doesn't match actual voice sessions
- [ ] Reconnect success rate < 70% (more attempts than successes)
- [ ] Dashboard shows "No data" for any panel during active calls
- [ ] Alert rules fail to fire when conditions are simulated

---

## Post-Test Documentation

After completing all tests:

1. **Upload screenshots** to `.planning/phases/20-livekit-cloud-production/evidence/`
2. **Save dashboard snapshot** in Grafana (Share → Snapshot)
3. **Record any anomalies** in this checklist with timestamps
4. **Sign off** with operator name and date

---

*Checklist version: 20-04
Aligned with: Phase 20 Android-first validation bar
Last updated: 2026-04-23*
