# LiveKit Observability Smoke Checklist

**Purpose:** Validate LiveKit voice observability is functioning correctly after staging deployment.
**Scope:** Post-staging call verification for operators before production rollout.
**Android-first validation:** This checklist aligns with the Phase 20 Android-first device testing bar.

---

## Pre-Flight

- [ ] Confirm `AGENT_PROMETHEUS_ENABLED=true` is set in backend deployment
- [ ] Confirm LiveKit server is exposing metrics on port 6789
- [ ] Confirm Prometheus is scraping both `livekit-server` and `khanect-agent-voice` jobs
- [ ] Open Grafana dashboard: **Khanect Voice / LiveKit Health** (UID: `khanect-livekit-voice`)

---

## Checklist: Post-Staging Call Verification

Execute this checklist after completing one voice call through the staging Android development build.

### Section A: Grafana Dashboard Panel Verification

#### Row 1: Service Health Stats (Top row)

| Panel | Expected | Action |
|-------|----------|--------|
| Voice Service Health | Both `LiveKit Server` and `Backend Voice` show **1** (green) | Screenshot if not green |
| Active Voice Sessions | Value ≥ 1 during call, returns to 0 after disconnect | Verify gauge moves during call |
| Active LiveKit Rooms | `Active Rooms` ≥ 1 during call | Verify rooms count matches sessions |
| Participants | `Total Participants` = 2 (patient + agent) during call | Verify participant count |

#### Row 2: Session & Room Lifecycle

| Panel | Expected | Action |
|-------|----------|--------|
| Session Outcomes | Line for `success` or `booking_confirmed` trending up | Capture if outcomes show `failed` or `error` |
| Room Lifecycle | Both `Started` and `Ended` lines showing activity | Verify rate matches call volume |

#### Row 3: Reconnects & Escalations

| Panel | Expected | Action |
|-------|----------|--------|
| LiveKit Reconnections | Lines flat at 0 during normal operation | **BLOCKER** if `attempt` > 0 without `success` |
| Escalations & P0 | Lines flat at 0 during normal booking flow | Screenshot if `P0 Emergency` > 0 |

### Section B: Metrics Query Verification

Run these PromQL queries in Grafana Explore and verify results:

#### Query 1: Active Sessions
```promql
sum(khanect_agent_active_sessions)
```
- [ ] Returns ≥ 1 during active call
- [ ] Returns 0 when no calls active

#### Query 2: Room Joins
```promql
sum by (status) (rate(khanect_agent_livekit_room_joins_total[5m]))
```
- [ ] Shows `success` rate > 0 after successful call
- [ ] No `failed` entries

#### Query 3: Audio Publish Health
```promql
sum(rate(khanect_agent_livekit_audio_publish_failures_total[5m]))
```
- [ ] Returns 0 (no failures)
- [ ] **BLOCKER** if > 0 (indicates CGO/libopus issue)

#### Query 4: Session Duration
```promql
histogram_quantile(0.95, sum by (le) (rate(khanect_agent_request_duration_seconds_bucket{operation=\"voice_pipeline\"}[5m])))
```
- [ ] Returns reasonable duration (< 30s per turn)

### Section C: Alert Verification

Check Alertmanager or Grafana alerts panel:

| Alert | Expected State | Action if Firing |
|-------|----------------|------------------|
| `LiveKitServerScrapeFailed` | **Green** (not firing) | CRITICAL: Fix scrape config |
| `KhanectBackendVoiceScrapeFailed` | **Green** (not firing) | Fix backend metrics endpoint |
| `KhanectVoiceHighEscalationRate` | **Green** (not firing) | Review if > 30% escalate |
| `KhanectVoiceAudioPublishFailures` | **Green** (not firing) | **BLOCKER**: Fix audio build |
| `KhanectVoiceReconnectionStorm` | **Green** (not firing) | Investigate network stability |

---

## Checklist: Booking Flow Panel Verification

After completing a **successful booking** through voice:

- [ ] **Session Outcomes panel**: Shows `booking_confirmed` line increase
- [ ] **Tool Call Rate panel**: Shows `search_appointments`, `book_appointment` activity
- [ ] **Active Sessions panel**: Returns to 0 within 30 seconds of call end
- [ ] **Room Lifecycle panel**: Shows matching start/end events

---

## Checklist: Reconnect Recovery Verification

After testing **reconnect recovery** (toggle airplane mode briefly):

- [ ] **LiveKit Reconnections panel**: Shows `attempt` spike followed by `success`
- [ ] **Active Sessions panel**: Maintains 1 (no session drop)
- [ ] **Room Disconnects panel**: No `disconnected` spike during recovery
- [ ] **Alert Status**: No `KhanectVoiceReconnectionStorm` firing

---

## Screenshot Capture Checklist

Capture the following screenshots for phase evidence:

1. [ ] **Dashboard Overview**: Full dashboard during active call
2. [ ] **Service Health**: Top row showing all green
3. [ ] **Session Outcomes**: Panel showing successful outcomes
4. [ ] **Alerts Table**: Showing no critical alerts firing
5. [ ] **PromQL Results**: Query 1-3 results from Explore

---

## Alert Condition Reference

### Immediate Blockers (Rollback Required)

These conditions require immediate rollback and investigation:

| Condition | Meaning | Response |
|-----------|---------|----------|
| `KhanectVoiceAudioPublishFailures` > 0 | TTS audio not reaching patients | Verify `livekit_audio` build tag, libopus dependency |
| `LiveKitServerScrapeFailed` firing | Cannot monitor media plane | Check LiveKit server health, network policy |
| No metrics after 5m with active calls | Prometheus scrape broken | Check `AGENT_PROMETHEUS_ENABLED`, pod labels |

### Warning Conditions (Investigate)

These conditions warrant investigation but don't block rollout:

| Condition | Threshold | Investigation |
|-----------|-----------|---------------|
| `KhanectVoiceReconnectionStorm` | > 0.5/sec | Network stability, TURN server health |
| `KhanectVoiceHighEscalationRate` | > 30% | Voice flow issues, STT/TTS quality |
| `KhanectVoiceHighLatency` | p99 > 5s | Pipeline performance, resource constraints |
| `KhanectVoiceCircuitBreakerOpen` | State = 1 | STT/TTS service availability |

---

## Language-Specific Verification

Per Phase 20 requirements, validate each supported language:

| Language | Booking Flow | Reconnect Test | Screenshot |
|----------|--------------|----------------|------------|
| English (en) | [ ] | [ ] | [ ] |
| Hindi (hi) | [ ] | [ ] | [ ] |
| Telugu (te) | [ ] | [ ] | [ ] |

---

## Network Condition Verification

Per Phase 20 requirements, validate on both network types:

| Condition | Booking Flow | Reconnect Test | Recording |
|-----------|--------------|----------------|-----------|
| Wi-Fi | [ ] | [ ] | [ ] |
| 4G/Cellular | [ ] | [ ] | [ ] |

---

## Sign-Off

**Operator:** ___________________

**Date:** ___________________

**Environment:** Staging / Production (pilot)

**Test Device:** Android (model: _____________) / iPhone

### Evidence Package

- [ ] Screenshots captured (5 required)
- [ ] Screen/audio recordings (if applicable)
- [ ] Grafana dashboard link: ___________________
- [ ] PromQL query results exported

### Go/No-Go Decision

| Criteria | Status |
|----------|--------|
| No blocker alerts firing | [ ] PASS / [ ] FAIL |
| All panels showing expected data | [ ] PASS / [ ] FAIL |
| Booking flow verified in all languages | [ ] PASS / [ ] FAIL |
| Reconnect recovery verified | [ ] PASS / [ ] FAIL |
| Screenshots captured | [ ] PASS / [ ] FAIL |

**Overall:** [ ] **GO** for production pilot / [ ] **NO-GO** (investigate blockers)

---

## Quick Reference: Metric Names

### Backend Voice Metrics (khanect_agent_*)

| Metric | Type | Description |
|--------|------|-------------|
| `khanect_agent_voice_sessions_total` | Counter | Sessions by tenant, language, outcome |
| `khanect_agent_active_sessions` | Gauge | Currently active sessions |
| `khanect_agent_escalations_total` | Counter | Escalations by reason |
| `khanect_agent_p0_triggers_total` | Counter | Emergency keyword triggers |
| `khanect_agent_livekit_room_joins_total` | Counter | Room join attempts by status |
| `khanect_agent_livekit_room_disconnects_total` | Counter | Disconnects by reason |
| `khanect_agent_livekit_reconnects_total` | Counter | Reconnection attempts by outcome |
| `khanect_agent_livekit_audio_publish_failures_total` | Counter | Audio publish failures |
| `khanect_agent_livekit_active_rooms` | Gauge | Rooms tracked by backend |
| `khanect_agent_circuit_breaker_state` | Gauge | 0=closed, 1=open, 2=half-open |

### LiveKit Server Metrics (livekit_*)

| Metric | Type | Description |
|--------|------|-------------|
| `livekit_room_num` | Gauge | Active rooms |
| `livekit_participant_num` | Gauge | Active participants |
| `livekit_room_started_total` | Counter | Rooms created |
| `livekit_room_ended_total` | Counter | Rooms ended |
| `livekit_track_publish_counter_total` | Counter | Tracks published |
| `livekit_track_subscribe_counter_total` | Counter | Tracks subscribed |

---

## Related Documentation

- Phase 20 Context: `.planning/phases/20-livekit-cloud-production/20-CONTEXT.md`
- Research Notes: `.planning/phases/20-livekit-cloud-production/20-RESEARCH.md`
- Validation Strategy: `.planning/phases/20-livekit-cloud-production/20-VALIDATION.md`
- Runbook: `infra/livekit/README.md`
