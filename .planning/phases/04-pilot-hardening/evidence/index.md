---
phase: "04"
name: pilot-hardening
generated: "2026-04-16"
---

# Phase 04 Evidence Index

## Node Drain Resilience

| Artifact | Description | Result |
|----------|-------------|--------|
| `node-drain-staging-20260416-233418.log` | Synthetic monitor CSV during staging node drain | PASS (~31s downtime, under 120s SLA) |
| `node-drain-production-*.log` | Synthetic monitor CSV during production node drain (if executed) | N/A — deferred to maintenance window |

**SLA:** Platform-wide downtime must be < 120 seconds.
**Outcome:** Pass

## ABDM Callback Security

| Artifact | Description | Result |
|----------|-------------|--------|
| `encore test ./abdm/...` output | Automated Go test execution via Encore runtime | PASS (all tests green) |

**Coverage:** HMAC valid/invalid, ECDSA valid/invalid, missing signature, malformed base64, wrong header name, header precedence.
**Outcome:** Pass

## LiveKit Android Stability

| Artifact | Description | Result |
|----------|-------------|--------|
| `livekit-android-5min-stability.mp4` | Screen recording of 5-minute call | Blocked — no physical device available |
| `livekit-android-checklist.md` | Signed physical device checklist | Blocked |
| `livekit-prerequisites-check.txt` | Pre-flight notes (DNS, UDP, Sarvam) | DNS failure confirmed |

**Outcome:** Blocked

## Gaps and Follow-ups

1. **LiveKit staging DNS:** `voice-staging.khanect.com` does not resolve. Must be pointed to ingress-nginx LB (`152.42.157.165`) before any mobile client can connect.
2. **LiveKit production DNS:** `voice.khanect.com` is not yet configured.
3. **DOKS node firewall UDP range:** Ports 50000–60000 must be opened on DigitalOcean cloud firewall for hostNetwork WebRTC media.
4. **Physical Android device testing:** Deferred until DNS resolves and a test device is available.
5. **ABDM live sandbox testing:** Still blocked on sandbox credentials. Automated unit/integration tests provide coverage, but live callback smoke test is pending.
6. **Production node drain test:** Deferred to a scheduled maintenance window when CNPG HA overlay (3 instances) is applied.
