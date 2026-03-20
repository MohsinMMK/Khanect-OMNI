# Phase 20: LiveKit Cloud Production - Research

**Researched:** 2026-03-20
**Domain:** LiveKit production deployment, mobile WebRTC voice, DOKS observability, DPDP-compliant media infrastructure
**Confidence:** MEDIUM

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

### Compliance and environment policy
- Production voice must stay on a DPDP-safe path. If LiveKit Cloud India/AP availability remains unconfirmed at rollout time, production should self-host on DOKS BLR1.
- A separate low-cost demo/testing exception is allowed.
- The demo/testing exception should use a DigitalOcean Bangalore Droplet instead of full DOKS to reduce cost while staying closer to the final DigitalOcean path.
- The demo environment is not part of Phase 20 completion criteria. It is a proving ground only; Phase 20 is complete only when the production-compliant path is ready.
- The demo environment may use de-identified test data, not real patient data.
- Demo access should remain restricted rather than broadly public.
- Demo infrastructure should optimize for a strict low-cost ceiling, targeting under $15/month.

### Device-test release bar
- Phase 20 device validation is Android-first rather than requiring Android and iPhone parity in the same phase.
- Device testing must pass in all currently supported P0 voice languages: English, Hindi, and Telugu.
- Device validation must cover booking, escalation, and reconnect recovery rather than only the happy path.
- Evidence of a pass must include a written checklist plus captured recordings, ideally covering both Wi-Fi and 4G runs.

### Rollout policy
- Production voice should launch to one pilot hospital first, not to a broad multi-tenant cohort.
- Enablement should be controlled per tenant, aligning with the existing multi-tenant feature-flag model.
- The first live rollout should operate as a real 24/7 pilot rather than a business-hours-only pilot or scheduled demos.
- Expansion beyond the first pilot hospital should use manual operator judgment rather than an automatic session-count or time-based threshold.

### Fallback behavior
- If voice is unavailable at session start, the app should show a clear unavailable state with retry and human handoff options rather than hiding voice or throwing a generic error.
- If voice fails mid-session, the app should attempt reconnect first and then offer human handoff if recovery fails.
- When STT/TTS is degraded but not fully down, the app should allow one bounded retry before handing off.
- For tenants where production voice is not enabled yet, the app should keep voice visible with a clear unavailable/not-enabled state rather than hiding it entirely.

### Claude's Discretion
- Exact LiveKit self-host topology on DOKS versus any later cloud-region fallback path after research
- Exact metric names, Grafana panel composition, and alert thresholds
- Exact Android device matrix size within the Android-first constraint
- Exact copywriting for unavailable, reconnecting, and handoff states
- Exact implementation of manual rollout signoff and audit trail

### Deferred Ideas (OUT OF SCOPE)
- iPhone parity as a hard requirement for Phase 20 completion
- Hiding the voice feature entirely for non-enabled tenants
- Marketing-style "coming soon" treatment instead of an operational unavailable state
- Automatic rollout widening rules based on fixed timers or hard session-count thresholds
- Hostinger VPS as the preferred demo path
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| VOICE-01 | DPDP region compliance resolved (LiveKit Cloud India region or self-hosted on DOKS) | Confirms LiveKit Cloud India region pinning exists, but recommends self-hosted LiveKit on DOKS BLR1 as the default production path because it aligns better with Grafana and infrastructure-control requirements. |
| VOICE-02 | LiveKit production credentials configured in K8s secrets and GitHub Secrets | Maps the existing `LIVEKIT_URL`, `LIVEKIT_API_KEY`, and `LIVEKIT_API_SECRET` seams and identifies current deploy-manifest gaps so the planner can add secret wiring and leak-prevention checks. |
| VOICE-03 | Docker build updated with livekit_audio tag and native audio dependencies | Confirms the repo's current build-tag split and the silent-drop failure mode, and identifies the deployment/build pipeline work needed to make audio publish real in staging and production. |
| VOICE-04 | LiveKit Prometheus metrics integrated in Grafana dashboard | Confirms self-hosted LiveKit exposes Prometheus metrics directly, identifies that the current repo has agent metric definitions but no runtime collector wiring or scrape manifests, and prescribes a layered dashboard model. |
| VOICE-05 | Physical device voice test passing on development Expo build | Confirms Expo development builds are the correct delivery mode for LiveKit RN, identifies missing bootstrap/runtime wiring to verify, and defines the required evidence bar for Android-first validation. |
</phase_requirements>

## Summary

Phase 20 should be planned as a production-hardening phase for an already-existing LiveKit integration, not as a greenfield voice build. The core voice path is already present in the repo: the Go backend issues room tokens, joins rooms as the server-side participant, the mobile app connects with the LiveKit client SDK, and audio publish is implemented behind the `livekit_audio` build tag. What is not production-ready yet is the deployment path around that code: current deploy workflows do not inject LiveKit secrets, the backend image path does not yet prove `livekit_audio` is compiled with native libs, the current agent Prometheus collector is defined but not wired into service startup, and the K8s layer has no scrape/dashboard artifacts for LiveKit-specific metrics.

The planning-critical choice is the production media plane. Official LiveKit docs now confirm both India region pinning for LiveKit Cloud realtime traffic and an India (`ap-south`, Mumbai) LiveKit Cloud agent region. However, this repo does not use LiveKit Cloud-hosted agents; it uses a self-hosted Go backend on DOKS BLR1. Because VOICE-04 explicitly requires Prometheus/Grafana visibility, and LiveKit's self-hosted server exposes Prometheus metrics directly while LiveKit Cloud emphasizes its own dashboard/insights stack, the cleanest Phase 20 production plan is to self-host LiveKit Server on DOKS BLR1 for production and treat LiveKit Cloud India pinning as a documented fallback or interim bridge, not the default end state.

That recommendation also reduces ambiguity for DPDP documentation. A self-hosted media plane on DOKS BLR1 plus the already-self-hosted agent/backend plane gives one coherent story for patient audio locality, Grafana scraping, and rollout control. The planner should therefore structure the phase around four workstreams: production LiveKit infrastructure on DOKS, backend build/secrets/metrics wiring, mobile runtime hardening plus device evidence, and rollout/compliance documentation for a single-tenant pilot.

**Primary recommendation:** Use self-hosted LiveKit Server on DOKS BLR1 as the default production path, keep the existing Go agent service as the server-side room participant, and retain LiveKit Cloud India pinning only as a fallback path if self-host rollout slips.

## Standard Stack

### Core
| Library / Service | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| LiveKit Server (self-hosted via Helm) | Current stable 1.x chart pinned at implementation time | Production SFU, TURN, and Prometheus metrics endpoint | Best fit for VOICE-01 and VOICE-04 because it keeps the media plane on DOKS BLR1 and exposes Prometheus natively. |
| Existing Go agent service (`services/backend/agent`) | Go 1.25.0, Encore 1.52.1, `github.com/livekit/server-sdk-go/v2` 2.16.0 | Token issuance, room lifecycle, server-side participant, STT/TTS pipeline | Already implemented; Phase 20 should harden this path instead of replacing it. |
| Existing DOKS Redis | Redis 7.4 in-cluster | Required backing store for self-hosted LiveKit on Kubernetes | Already present in the platform and explicitly recommended by LiveKit for production/self-hosting. |
| Prometheus + Grafana | Existing observability stack | Scrape LiveKit server metrics and existing backend metrics into one dashboard | Matches the project's current observability standard and the phase success criteria. |
| Mobile patient app | Expo 55, React Native 0.83.2, `@livekit/react-native` 2.9.6, `@livekit/react-native-webrtc` 137.0.2, `livekit-client` 2.17.3 | Device client for room join, microphone publish, reconnect, and error UI | Already the correct client stack; production planning should focus on device readiness and runtime wiring. |

### Supporting
| Library / Service | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| LiveKit Cloud region pinning | Current service feature | Managed India-only realtime traffic | Use only as an explicit fallback or interim bridge when operations want lower infra ownership and VOICE-04 is satisfied another way. |
| cert-manager + ingress-nginx on DOKS | Existing cluster services | TLS termination and certificate automation for self-hosted LiveKit | Required if the production media plane is self-hosted on DOKS. |
| GitHub Secrets + K8s Secrets | Existing project pattern | Secret injection for `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET` | Required for VOICE-02 and already standard elsewhere in the repo. |
| EAS development build | Existing `apps/mobile-patient/eas.json` profile | Physical-device validation path for LiveKit RN | Required for VOICE-05 because Expo Go is not sufficient for native WebRTC libraries. |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Self-hosted LiveKit Server on DOKS BLR1 | LiveKit Cloud with `india` region pinning | Faster to stand up, but region pinning requires Scale plan + support enablement, and official docs emphasize Cloud insights/dashboard rather than Prometheus/Grafana scraping. |
| Production DOKS deployment | DigitalOcean Bangalore Droplet | Acceptable for restricted demo/testing only; not strong enough for the project's production-compliance and observability requirements. |
| Existing Go backend as server-side participant | LiveKit Cloud-hosted agents | Not aligned with current architecture; would require an unnecessary runtime model shift and duplicate the existing Go voice pipeline. |

**Installation:**
```bash
helm repo add livekit https://helm.livekit.io
helm repo update
```

## Architecture Patterns

### Recommended Project Structure
```text
infra/
├── livekit/                     # New: Helm values, TLS/secret templates, runbooks
├── k8s/overlays/production/     # Existing app overlays; may need voice-specific patches
└── observability/               # New: scrape config, dashboards, alert rules

services/backend/
├── agent/                       # Existing token issuance, room join, audio publish path
└── observability/agent/         # Existing metric definitions; add runtime wiring here

apps/mobile-patient/
├── src/hooks/useVoiceRoom.ts    # Existing room join/reconnect logic
├── src/contexts/VoiceContext.tsx
└── docs or checklists/          # New: device evidence/checklist artifacts
```

### Pattern 1: Separate The Media Plane From The Agent/App Plane
**What:** Run LiveKit Server as its own production service on DOKS BLR1 while keeping the existing Go backend responsible for token issuance and joining rooms as the server-side assistant participant.

**When to use:** Default production path for Phase 20.

**Example:**
```yaml
# Source: https://docs.livekit.io/transport/self-hosting/deployment/
port: 7880
rtc:
  tcp_port: 7881
  port_range_start: 50000
  port_range_end: 60000
  use_external_ip: true
redis:
  address: redis.data.svc.cluster.local:6379
prometheus_port: 6789
turn:
  enabled: true
  domain: turn.voice.khanect.com
  tls_port: 3478
```

### Pattern 2: Make Audio Publish A Build-Time Contract
**What:** Treat `livekit_audio` as a release gate. The backend must fail CI or deploy validation if the production image is built without CGO/native audio dependencies, because the fallback build silently drops TTS audio.

**When to use:** Every staging and production backend build; optionally demo builds too if demo audio is meant to be real.

**Example:**
```go
// Source: repository inspection
// services/backend/agent/audio_publish_stub.go
//go:build !livekit_audio

type noopAudioPublisher struct{}

func newAudioPublisher(_ *lksdk.Room, _ int) (audioPublisher, error) {
	return &noopAudioPublisher{}, nil
}
```

### Pattern 3: Layer LiveKit Metrics With Backend Voice Metrics
**What:** Scrape self-hosted LiveKit server metrics directly, and also wire the repo's existing backend Prometheus metrics for token issuance, reconnects, audio publish failures, and session outcomes. One dashboard should show both the media plane and the app plane.

**When to use:** Always. LiveKit server metrics alone are not enough to diagnose token issuance, fallback UI, or Go pipeline failures.

**Example:**
```go
// Source: repository inspection
// services/backend/observability/agent/metrics.go
var VoiceSessionsTotal = promauto.NewCounterVec(
	prometheus.CounterOpts{
		Name: "khanect_agent_voice_sessions_total",
		Help: "Total number of voice sessions initiated",
	},
	[]string{"tenant_id", "language", "outcome"},
)
```

### Anti-Patterns to Avoid
- **Shipping the current deploy path unchanged:** `deploy-staging.yaml` and `deploy-production.yaml` build with `encore build docker`, but there is no visible proof today that native audio libs are installed or `livekit_audio` is enabled.
- **Assuming LiveKit Cloud solves Grafana automatically:** official docs emphasize LiveKit Cloud insights/dashboard, not Prometheus scraping. Do not plan VOICE-04 around undocumented Cloud Prometheus access.
- **Treating Expo Go as sufficient:** the LiveKit React Native docs and Expo docs both point toward development builds for native WebRTC libraries.
- **Deploying self-hosted LiveKit like a normal stateless app pod:** LiveKit's Kubernetes docs require direct network access and effectively one LiveKit pod per node.
- **Hiding unavailable voice for disabled tenants:** the user explicitly rejected this. Preserve a visible unavailable state and route to human handoff where appropriate.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| WebRTC transport, ICE, TURN, NAT traversal | Custom media relay or socket fallback | LiveKit Server / LiveKit Cloud | WebRTC transport and TURN behavior are the hard parts; LiveKit already solves them. |
| Audio publishing to the room | Custom RTP/Opus pipeline | Existing `PCMLocalTrack` path in `audio_publish_cgo.go` | The repo already uses the supported SDK/media path; custom encoding adds failure surface. |
| Token auth for room joins | Ad hoc JWT signer | Existing LiveKit auth/token code in `livekit_token.go` | Already implemented and aligns with the current backend boundary. |
| Metrics export | Log scraping or custom text endpoint | Prometheus from LiveKit server plus existing Prom client in backend | Prometheus is already the platform standard, and LiveKit documents a native metrics port for self-hosting. |
| Device-release evidence | Informal demos or verbal signoff | Written checklist plus recordings on Wi-Fi and 4G | The user explicitly wants auditable device evidence, not "it worked once" validation. |

**Key insight:** Phase 20 should compose supported infrastructure and the repo's existing runtime seams. The risky parts are all at the boundaries: build pipeline, metrics wiring, network exposure, and device evidence. That is exactly where custom one-off solutions create rewrites.

## Common Pitfalls

### Pitfall 1: `livekit_audio` is missing and audio is silently dropped
**What goes wrong:** Sessions connect, transcripts arrive through the data channel, but the assistant never speaks on device.

**Why it happens:** The repo has a build-tag split. `audio_publish_cgo.go` publishes a real `PCMLocalTrack`, but `audio_publish_stub.go` compiles a noop publisher when `livekit_audio` is absent.

**How to avoid:** Make the production build path prove the tag is enabled and the native libs are present. The planner should add a smoke step that verifies a remote audio track is published to a room, not just that STT/transcripts work.

**Warning signs:** Device sees state changes and transcripts, but no subscribed remote audio track ever appears.

### Pitfall 2: Metrics are defined in code but never emitted
**What goes wrong:** Grafana panels stay empty even though `services/backend/observability/agent/metrics.go` exists.

**Why it happens:** `initService()` currently creates circuit breakers with `nil` metrics, and repo inspection did not find runtime wiring for `NewPrometheusMetricsCollector()`.

**How to avoid:** Treat runtime collector wiring as first-class work, not cleanup. Wire the collector into service init and expose/scrape the relevant metrics endpoints.

**Warning signs:** No `khanect_agent_*` series appear in Prometheus after voice traffic.

### Pitfall 3: Expo development-build prerequisites are only partially implemented
**What goes wrong:** Android device validation is flaky or blocked even though the app has the right packages installed.

**Why it happens:** The repo already has an EAS development profile and the LiveKit WebRTC config plugin, but repo inspection did not find `registerGlobals()` or `AudioSession.startAudioSession()` bootstrapping, both of which the official React Native docs call out.

**How to avoid:** Add bootstrap verification before broad device testing. The planner should include a Wave 0 mobile runtime check to confirm the app initializes LiveKit the way the official docs expect.

**Warning signs:** Room token fetch succeeds but microphone/remote audio behavior is inconsistent on a physical device.

### Pitfall 4: Region pinning is mistaken for full-stack data residency
**What goes wrong:** The team documents "India region" and assumes all processing is local, while parts of the stack still live elsewhere.

**Why it happens:** Official docs say region pinning applies to LiveKit Cloud network traffic, while agent compute region is a separate concept.

**How to avoid:** Document media plane region, agent/backend compute region, secrets location, and observability storage separately in the phase deliverables.

**Warning signs:** Compliance documentation talks only about LiveKit region names and ignores the DOKS backend or Grafana/Prometheus location.

### Pitfall 5: Self-hosted LiveKit is deployed like a normal K8s service
**What goes wrong:** Signaling works inconsistently, or WebRTC quality collapses on mobile/corporate networks.

**Why it happens:** Official Kubernetes docs require direct network access with host networking and the relevant RTC/TURN ports opened; this is not the same deployment shape as the existing Encore backend.

**How to avoid:** Plan dedicated node/firewall/load-balancer work for self-hosted LiveKit rather than treating it as another standard pod behind the current backend service.

**Warning signs:** Token issuance is healthy, but real-device connectivity fails outside office Wi-Fi or under reconnect conditions.

## Code Examples

Verified patterns from official sources and the current repo:

### Self-Hosted LiveKit Metrics Exposure
```yaml
# Source: https://docs.livekit.io/transport/self-hosting/deployment/
# LiveKit exposes Prometheus metrics when this port is set.
prometheus_port: 6789
```

### React Native / Expo Bootstrap For LiveKit
```ts
// Source: https://docs.livekit.io/transport/sdk-platforms/react-native/
import { AudioSession, registerGlobals } from '@livekit/react-native'

registerGlobals()
await AudioSession.startAudioSession()
```

### Existing Token-Issuance Boundary In The Repo
```go
// Source: repository inspection
// services/backend/agent/livekit_token.go
if s.livekitConfig == nil {
	return nil, fmt.Errorf("voice gateway unavailable: LiveKit not configured")
}

clientToken, err := generateClientToken(s.livekitConfig, roomName, identity.UserID)
if err != nil {
	return nil, fmt.Errorf("generate client token: %w", err)
}

if s.livekitAgent != nil {
	go s.livekitAgent.JoinAndServe(context.Background(), roomName, session, language)
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Raw WebSocket voice stream | LiveKit room token flow via `POST /api/ai/voice/token` | Phase 11 / current repo state | Phase 20 must harden LiveKit, not revisit transport choice. |
| Expo Go assumptions for device testing | Expo development builds with native WebRTC support | Current Expo guidance, current repo `eas.json` | VOICE-05 must be validated on a development build, not Expo Go. |
| Transcript-only proof of success | Real remote audio publish with `livekit_audio` build | Current repo architecture | CI and rollout checks must prove audio publish, not just transcripts. |
| Backend-only voice counters | Layered LiveKit server metrics plus backend/session metrics | Phase 20 target architecture | Grafana must cover both the media plane and the app plane. |

**Deprecated/outdated:**
- `GET /api/ai/voice/stream`: deprecated in the repo; it returns a message directing clients to LiveKit room token flow.
- "Cloud dashboard only" as a VOICE-04 solution: insufficient if Grafana beside existing backend metrics remains a hard requirement.
- "Expo Go is enough for physical-device validation": outdated for this stack because LiveKit RN depends on native WebRTC modules.

## Open Questions

1. **How will the backend deploy path enforce `livekit_audio` under `encore build docker`?**
   - What we know: current deploy workflows use `encore build docker`, and repo inspection does not show native package installation or an explicit `livekit_audio` build-tag path.
   - What's unclear: whether Encore can be extended cleanly enough to preserve the current workflow, or whether the phase should add a dedicated backend Dockerfile for deployment builds.
   - Recommendation: make this a Wave 0 spike. If the current Encore path cannot be proven quickly, switch to an explicit backend Dockerfile rather than forcing the rest of the phase to depend on a brittle build trick.

2. **Will the team accept self-hosted LiveKit as the production default, with Cloud India pinning only as fallback?**
   - What we know: Cloud India region pinning is officially documented, but self-hosted LiveKit is the only path that official docs clearly pair with Prometheus scraping and custom external observability.
   - What's unclear: whether platform-ops prefers the managed-service tradeoff strongly enough to justify extra VOICE-04 workaround work.
   - Recommendation: plan for self-hosted DOKS BLR1 as the default. Keep Cloud India pinning documented as a contingency, not the main track.

3. **Where should rollout signoff and tenant-pilot approval live?**
   - What we know: `AGENT_VOICE_ENABLED` exists, but there is no repo-owned signoff artifact for manual pilot enablement.
   - What's unclear: whether the project wants a docs-based operational signoff, a config artifact, or a small admin workflow later.
   - Recommendation: keep Phase 20 simple. Use a repo-owned rollout checklist and tenant flag-change record rather than creating new product UI.

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Go `go test` + Vitest 4 + manual device/UAT evidence |
| Config file | `services/backend/go.mod`, `apps/mobile-patient/vitest.config.ts`, `apps/web/vitest.config.ts` |
| Quick run command | `cd services/backend && go test ./agent/... ./observability/agent/...` |
| Full suite command | `pnpm nx run-many -t lint,typecheck,test,build --all && cd services/backend && go test ./...` |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| VOICE-01 | Production path keeps media in an approved India-resident region or on self-hosted DOKS BLR1 | manual / infra review | `none — verify vendor region docs or deployed DOKS topology as evidence` | ❌ Wave 0 |
| VOICE-02 | `LIVEKIT_URL`, `LIVEKIT_API_KEY`, and `LIVEKIT_API_SECRET` exist only in GitHub Secrets and K8s secrets, not source | static / smoke | `node scripts/check-livekit-secrets.mjs` | ❌ Wave 0 |
| VOICE-03 | Production backend image is built with native audio deps and `livekit_audio`, and a room gets a real remote audio track | smoke / integration | `docker build -f services/backend/Dockerfile.livekit -t khanect-backend:voice .` | ❌ Wave 0 |
| VOICE-04 | LiveKit server metrics and backend voice metrics are both visible in Grafana | unit + integration | `cd services/backend && go test ./observability/agent/...` | ✅ existing unit tests / ❌ dashboard proof |
| VOICE-05 | Android development-build device flow passes booking, escalation, and reconnect in English, Hindi, and Telugu | manual device | `none — checklist + screen/audio recordings on Wi-Fi and 4G` | ❌ Wave 0 |

### Sampling Rate
- **Per task commit:** `cd services/backend && go test ./agent/... ./observability/agent/...` and `pnpm --dir apps/mobile-patient run typecheck`
- **Per wave merge:** `pnpm nx run-many -t lint,typecheck,test,build --all && cd services/backend && go test ./...`
- **Phase gate:** Full suite green, plus Android physical-device checklist and recordings complete before `/gsd:verify-work`

### Wave 0 Gaps
- [ ] `scripts/check-livekit-secrets.mjs` — statically enforces VOICE-02 and fails if literal credentials appear or required secret references are missing
- [ ] `services/backend/Dockerfile.livekit` or equivalent documented Encore build override — enforces VOICE-03 with native libs and `livekit_audio`
- [ ] `infra/livekit/values.production.yaml` and related manifests/runbook — production self-hosted LiveKit config for VOICE-01 and VOICE-04
- [ ] `infra/observability/livekit/` dashboard + scrape artifacts — Grafana/Prometheus assets for VOICE-04
- [ ] `docs/operations/voice/phase-20-android-checklist.md` — evidence checklist for VOICE-05 across EN/HI/TE, booking, escalation, reconnect, Wi-Fi, and 4G
- [ ] `apps/mobile-patient/project.json` — fix `test` target so it actually runs Vitest rather than only `typecheck`
- [ ] `apps/mobile-patient/src/` bootstrap verification — ensure `registerGlobals()` and audio-session startup are explicitly covered by tests or a bootstrap smoke check

## Sources

### Primary (HIGH confidence)
- Repository inspection:
  - `services/backend/agent/livekit_config.go`
  - `services/backend/agent/livekit_token.go`
  - `services/backend/agent/livekit_agent.go`
  - `services/backend/agent/audio_publish.go`
  - `services/backend/agent/audio_publish_cgo.go`
  - `services/backend/agent/audio_publish_stub.go`
  - `services/backend/agent/service.go`
  - `services/backend/agent/feature_flags.go`
  - `services/backend/observability/agent/metrics.go`
  - `apps/mobile-patient/src/hooks/useVoiceRoom.ts`
  - `apps/mobile-patient/app.json`
  - `apps/mobile-patient/eas.json`
  - `.github/workflows/deploy-staging.yaml`
  - `.github/workflows/deploy-production.yaml`
  - `infra/k8s/base/deployments.yaml`
- LiveKit region pinning: https://docs.livekit.io/deploy/admin/regions/region-pinning/ (checked current available regions and failover behavior)
- LiveKit agent deployment regions: https://docs.livekit.io/deploy/admin/regions/agent-deployment/ (checked current deployment regions; relevant for Cloud-hosted agents only)
- LiveKit firewall for Cloud: https://docs.livekit.io/deploy/admin/firewall/ (checked current India hostnames, ports, and static-IP note; last updated 2026-03-09)
- LiveKit self-hosting overview: https://docs.livekit.io/transport/self-hosting/ (checked self-host vs Cloud comparison and external telemetry model)
- LiveKit self-hosted deployment: https://docs.livekit.io/transport/self-hosting/deployment/ (checked production config pattern and `prometheus_port`)
- LiveKit Kubernetes deployment: https://docs.livekit.io/transport/self-hosting/kubernetes/ (checked host-networking requirement, DOKS support, and prerequisites)
- LiveKit React Native quickstart: https://docs.livekit.io/transport/sdk-platforms/react-native/ (checked `registerGlobals()`, audio-session startup, and Expo development-build note)
- Expo development builds introduction: https://docs.expo.dev/develop/development-builds/introduction/ (checked why Expo Go is insufficient for native libraries)
- Expo create-a-build guide: https://docs.expo.dev/develop/development-builds/create-a-build/ (checked development-build workflow and current prerequisites)

### Secondary (MEDIUM confidence)
- None. Primary sources were sufficient for the key claims.

### Tertiary (LOW confidence)
- None.

## Metadata

**Confidence breakdown:**
- Standard stack: MEDIUM - official docs and repo facts support the recommendation, but the exact backend build-path solution under `encore build docker` remains unresolved.
- Architecture: HIGH - the repo's existing seams and LiveKit deployment docs align clearly on the needed production shape.
- Pitfalls: HIGH - most pitfalls are directly visible in the repo today and confirmed by official platform docs.

**Research date:** 2026-03-20
**Valid until:** 2026-03-27
