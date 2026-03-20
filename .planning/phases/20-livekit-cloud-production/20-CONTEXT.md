# Phase 20: LiveKit Cloud Production - Context

**Gathered:** 2026-03-20
**Status:** Ready for planning

<domain>
## Phase Boundary

This phase productionizes the existing in-app voice system so physical-device voice calls work with DPDP-compliant infrastructure, production secrets, observable LiveKit health metrics, and a reviewable device-test bar.

**What this phase delivers:**
1. A compliant production voice deployment path with a clear separation between demo/testing and production infrastructure
2. LiveKit production credentials wired through secrets only
3. `livekit_audio` production build readiness and metrics visibility
4. A concrete physical-device release bar for mobile voice validation
5. A tenant-safe rollout and fallback policy for production voice

**What this phase does NOT include:**
- Replacing LiveKit with a different transport
- Replacing Sarvam as the STT/TTS provider
- Phone/PSTN voice flows or Exotel integration
- New voice product capabilities outside the existing booking, escalation, and reconnect flows

</domain>

<decisions>
## Implementation Decisions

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

</decisions>

<specifics>
## Specific Ideas

- Hostinger was considered for the demo/testing path because of cost pressure, but the preferred compromise is a cheaper DigitalOcean Droplet for demos and DOKS for production.
- The key separation is:
  - Demo/testing: cheaper, restricted, de-identified, non-completion environment
  - Production: DOKS-backed compliant environment that satisfies Phase 20 success criteria
- The user wants a stricter-than-roadmap validation bar for production voice:
  - Android-first
  - English, Hindi, and Telugu all passing
  - Booking, escalation, and reconnect all demonstrated
  - Checklist plus recordings, not just a live verbal demo

</specifics>

<code_context>
## Existing Code Insights

### Reusable Assets
- `services/backend/agent/voice_gateway.go`: Existing `POST /api/ai/voice/token` entrypoint for room-token issuance; Phase 20 extends this production path rather than replacing it.
- `services/backend/agent/livekit_config.go`: Environment-based LiveKit seam already exists through `LIVEKIT_URL`, `LIVEKIT_API_KEY`, and `LIVEKIT_API_SECRET`.
- `services/backend/agent/feature_flags.go`: Existing `AGENT_VOICE_ENABLED` flag provides a clean control point for staged rollout.
- `services/backend/agent/livekit_agent.go`: Existing LiveKit room join, track subscription, and audio publish flow already covers the production runtime boundary.
- `apps/mobile-patient/src/hooks/useVoiceRoom.ts`: Existing mobile LiveKit connection, token fetch, reconnection behavior, and data-message handling provide the primary device-test integration point.
- `apps/mobile-patient/src/app/voice-call.tsx`: Existing voice UI already has error, escalation, emergency, and end-call surfaces that can support the fallback decisions captured here.
- `apps/mobile-patient/src/contexts/VoiceContext.tsx`: Existing voice state container can carry unavailable, reconnect, and handoff semantics through the current app shell.
- `apps/mobile-patient/src/types/voice.ts`: Shared voice message and payload types already define transcript, state-change, error, emergency, and booking payloads.

### Established Patterns
- In-app voice only remains locked from earlier phases; no PSTN or phone-call transport should be introduced here.
- LiveKit remains the voice transport and Sarvam remains the STT/TTS provider; Phase 20 productionizes the existing path rather than changing providers.
- Mobile already uses explicit room lifecycle and reconnect events, so fallback should build on those patterns rather than inventing a second voice-state model.
- Tenant-aware feature flags already exist and should be preferred over bespoke rollout controls.
- Safety and escalation already assume a human handoff path, so degraded voice behavior should terminate into that existing path instead of inventing new channels.

### Integration Points
- Backend secret and deployment work centers on the LiveKit config seam and the `livekit_audio` production build path.
- Mobile validation work centers on `useVoiceRoom`, `VoiceContext`, and the current `voice-call` screen behavior.
- Rollout policy connects to tenant-aware feature flags and any tenant configuration surfaces used to decide whether voice is enabled.
- Observability work should extend the current backend metrics/dashboard setup so LiveKit connection and audio-track health appear beside existing agent metrics.

</code_context>

<deferred>
## Deferred Ideas

- iPhone parity as a hard requirement for Phase 20 completion
- Hiding the voice feature entirely for non-enabled tenants
- Marketing-style "coming soon" treatment instead of an operational unavailable state
- Automatic rollout widening rules based on fixed timers or hard session-count thresholds
- Hostinger VPS as the preferred demo path

</deferred>

---

*Phase: 20-livekit-cloud-production*
*Context gathered: 2026-03-20*
