---
phase: 20
slug: livekit-cloud-production
status: draft
nyquist_compliant: true
wave_0_complete: false
created: 2026-03-20
---

# Phase 20 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | `go test` + Vitest 4 + K8s/Helm smoke + manual device evidence |
| **Config file** | `services/backend/go.mod`, `apps/mobile-patient/vitest.config.ts`, `apps/web/vitest.config.ts` |
| **Quick run command** | `cd services/backend && go test ./agent/... ./observability/agent/...` |
| **Full suite command** | `pnpm nx run-many -t lint,typecheck,test,build --all && cd services/backend && go test ./...` |
| **Estimated runtime** | ~600 seconds |

---

## Sampling Rate

- **After every task commit:** Run `cd services/backend && go test ./agent/... ./observability/agent/...`
- **After every plan wave:** Run `pnpm nx run-many -t lint,typecheck,test,build --all && cd services/backend && go test ./...`
- **Before `$gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** 120 seconds for targeted checks

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 20-01-01 | 01 | 1 | VOICE-01 | infra smoke | `helm template livekit livekit/livekit-server -f infra/livekit/values.production.yaml` | ❌ W0 | ⬜ pending |
| 20-01-02 | 01 | 1 | VOICE-01 | manual infra review | `none - validate BLR1 topology, exposed ports, and DPDP documentation` | ❌ W0 | ⬜ pending |
| 20-02-01 | 02 | 1 | VOICE-02 | static / smoke | `node scripts/check-livekit-secrets.mjs` | ❌ W0 | ⬜ pending |
| 20-02-02 | 02 | 1 | VOICE-03 | build smoke | `docker build -f services/backend/Dockerfile.livekit -t khanect-backend:voice .` | ❌ W0 | ⬜ pending |
| 20-03-01 | 03 | 2 | VOICE-04 | unit | `cd services/backend && go test ./observability/agent/...` | ✅ | ⬜ pending |
| 20-03-02 | 03 | 2 | VOICE-04 | artifact validation | `node -e "JSON.parse(require('node:fs').readFileSync('infra/observability/livekit/livekit-dashboard.json','utf8'))"` | ❌ W0 | ⬜ pending |
| 20-04-01 | 04 | 2 | VOICE-05 | mobile typecheck | `pnpm --dir apps/mobile-patient run typecheck` | ✅ | ⬜ pending |
| 20-04-02 | 04 | 2 | VOICE-05 | manual device UAT | `none - Android dev build checklist plus recordings on Wi-Fi and 4G` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `scripts/check-livekit-secrets.mjs` — statically enforce `LIVEKIT_URL`, `LIVEKIT_API_KEY`, and `LIVEKIT_API_SECRET` secret references without leaking values
- [ ] `services/backend/Dockerfile.livekit` or equivalent documented Encore build override — enforce `livekit_audio` and native audio dependencies
- [ ] `infra/livekit/values.production.yaml` — self-hosted LiveKit production config for BLR1
- [ ] `infra/observability/livekit/livekit-dashboard.json` — Grafana dashboard artifact for media-plane plus app-plane metrics
- [ ] `docs/operations/voice/phase-20-android-checklist.md` — release checklist covering English, Hindi, Telugu, booking, escalation, reconnect, Wi-Fi, and 4G
- [ ] `apps/mobile-patient` bootstrap verification — explicitly cover `registerGlobals()` and audio-session startup

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Production media path is DPDP-safe and India-resident | VOICE-01 | Requires infra topology and vendor-region evidence review | Capture the chosen production path, region, deployment namespace, and residency rationale in the phase runbook before rollout |
| Grafana shows both LiveKit server metrics and backend voice metrics during a real call | VOICE-04 | Needs a live end-to-end session and dashboard evidence | Run one staging/dev-build voice session, capture dashboard screenshots, and confirm both media-plane and app-plane series move |
| Android-first device bar passes across EN/HI/TE on Wi-Fi and 4G | VOICE-05 | Requires physical hardware, network transitions, and recording evidence | Execute the checklist on Android dev build, record booking, escalation, and reconnect scenarios, and archive the evidence with the phase summary |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 120s for targeted checks
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
