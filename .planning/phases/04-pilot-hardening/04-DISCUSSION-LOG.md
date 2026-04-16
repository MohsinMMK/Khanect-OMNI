# Phase 04: Pilot Hardening - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in `04-CONTEXT.md` — this log preserves the alternatives considered.

**Date:** 2026-04-16
**Phase:** 04-pilot-hardening
**Areas discussed:** Node failure simulation scope, ABDM testing approach, LiveKit device testing scope, Downtime measurement

---

## Node failure simulation scope

| Option | Description | Selected |
|--------|-------------|----------|
| Pod-level failure | Delete backend/web pods one at a time and measure Kubernetes recovery time | |
| Node drain simulation | Use kubectl drain to cordon and evict all pods from a single DOKS worker node | ✓ |
| Full cluster node termination | Terminate an actual DOKS droplet/node and verify the cluster auto-heals | |

**User's choice:** Node drain simulation
**Notes:** Most realistic simulation without destroying infrastructure.

---

## Services in scope for node drain test

| Option | Description | Selected |
|--------|-------------|----------|
| Web + backend only | Exclude database and LiveKit from the <2 min SLA | |
| Web + backend + database | Include CloudNativePG/Supabase database failover | ✓ |
| Everything including LiveKit | Full stack resilience including LiveKit SFU and Redis | |

**User's choice:** Web + backend + database
**Notes:** LiveKit and Redis explicitly excluded from the 2-min SLA.

---

## ABDM testing approach

| Option | Description | Selected |
|--------|-------------|----------|
| Mock verification infrastructure | Build a local/mock ABDM callback server that generates valid HMAC signatures | |
| Stub test with known secrets | Write integration tests using hardcoded test secrets that exercise the full HMAC verification path | ✓ |
| Wait for real credentials | Leave ABDM callback verification as a manual runbook step | |

**User's choice:** Stub test with known secrets
**Notes:** Sandbox credentials are blocked; this proves verification logic without external dependency.

---

## LiveKit device testing scope

| Option | Description | Selected |
|--------|-------------|----------|
| Android only via EAS build | Build an Expo development client via EAS and test on one physical Android device | ✓ |
| Android + iOS via EAS build | Build both Android and iOS development clients via EAS | |
| Android local dev client | Build the Android development client locally and sideload onto a physical device | |

**User's choice:** Android only via EAS build
**Notes:** iOS testing deferred to later phase.

---

## Downtime measurement

| Option | Description | Selected |
|--------|-------------|----------|
| kubectl + health probe polling | Poll health endpoints every 5 seconds while draining a node | |
| Synthetic monitoring via k6 or curl | Use a lightweight load generator hitting key endpoints continuously | ✓ |
| Kubernetes events + pod readiness | Capture kubectl events and pod readiness timestamps | |

**User's choice:** Synthetic monitoring via k6 or curl (Claude's discretion)
**Notes:** User delegated the choice to Claude. Synthetic monitoring selected for client-perspective measurement.

---

## Claude's Discretion

- Exact tooling choice for synthetic monitoring (k6 vs curl vs custom script)
- Specific node selection strategy for drain
- Format of the evidence report

## Deferred Ideas

- iOS physical device testing — future phase
- Full ABDM sandbox live integration — blocked on credentials
- LiveKit production namespace full rollout — Phase 20 territory
- Multi-region disaster recovery — out of scope
