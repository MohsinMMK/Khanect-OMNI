# Roadmap

## Planning Horizon

This roadmap covers production hardening (completed), authorization rollout (completed), and agent architecture implementation (active) with **in-app voice** (LiveKit SFU + WebRTC, not phone/Exotel).

---

## Phase 1: Production Hardening

**Status:** `completed`

**Objective:**
Reduce avoidable production risk in the current live path before introducing new infrastructure or broad feature work.

**Mapped requirements:**
- `HARDEN-01`
- `HARDEN-02`
- `HARDEN-03`
- `DOC-01`

**Exit criteria:**
- Relevant tests pass
- The repo-standard workflow is clearer than the legacy path
- Remaining warning debt is deliberately tracked, not accidental

---

## Phase 2: OpenFGA Enforce Rollout

**Status:** `completed`

**Objective:**
Validate tuple strategy and rollout gates so OpenFGA can move from `shadow` to a controlled `enforce` posture.

**Mapped requirements:**
- `AUTH-01`
- `DOC-01`

---

## Phase 3: Mobile Type Safety

**Status:** `completed`

**Objective:**
Restore type safety at the mobile API boundary and reduce drift across clients.

**Mapped requirements:**
- `MOBILE-01`

---

## Phase 4: Release Workflow Cleanup

**Status:** `completed`

**Objective:**
Finish non-blocking delivery gaps that affect operational readiness but do not block current production stabilization.

**Mapped requirements:**
- `AUTH-02`
- `RELEASE-01`

---

## Phase 5: OpenFGA Parity Closure

**Status:** `completed`

**Objective:**
Resolve or explicitly waive the real caller-to-policy mismatches that still keep OpenFGA in `shadow`.

**Mapped requirements:**
- `AUTH-03`
- `DOC-01`

---

## Phase 6: Self-Hosted Supabase On BLR1

**Status:** `completed`

**Objective:**
Move data platform hosting toward regional infrastructure requirements once access and budget exist.

**Mapped requirements:**
- `INFRA-01`

**Completed:** DOKS BLR1 provisioned, CloudNativePG (PG 16) in-cluster, self-hosted Supabase (GoTrue, PostgREST, Realtime, Kong), staging deploy pipeline, cert-manager + TLS ingress, production deploy workflow ready.

---

## Phase 7: OpenFGA Enforce Readiness

**Status:** `completed`

**Objective:**
Turn the remaining OpenFGA rollout decisions into explicit route intent, documented scope, and a staging-ready `enforce` procedure.

**Mapped requirements:**
- `AUTH-04`
- `DOC-01`

**Exit criteria:**
- No remaining `enforce` blocker depends on ambiguous route ownership or undocumented scope
- Staging `enforce` can be attempted from a clear checklist rather than interpretation
- Phase 6 remains isolated as infra-only blocked work

---

## Phase 8: Remove Retell and Foundation

**Status:** `completed`
**Phase Number:** 8

**Objective:**
Remove the legacy Retell integration, create foundational database migrations, and prepare mobile app voice UI foundation.

### Frontend/Mobile Work

| Task | Location | Details |
|------|----------|---------|
| Create `VoiceButton` component | `apps/mobile-patient/src/components/voice/VoiceButton.tsx` | Floating action button to initiate voice call |
| Add voice route | `apps/mobile-patient/src/app/voice-call.tsx` | New screen for voice call interface |
| Install audio dependencies | `apps/mobile-patient/package.json` | `expo-av`, `react-native-opus` (or encoding lib) |
| Request permissions | `apps/mobile-patient/app.json` | Microphone permission in app config |
| Add feature flag support | `apps/mobile-patient/src/lib/feature-flags.ts` | Check `AGENT_VOICE_ENABLED` before showing button |

### Backend Work

| Task | File | Details |
|------|------|---------|
| Delete Retell files | `retell.go`, `retell_test.go` | Remove legacy integration |
| Remove webhook endpoint | `api.go` | Remove `/api/ai/booking/retell-webhook` |
| Update service | `service.go` | Remove `retellDeduplicator` |
| Rename dispatcher | `notifications.go` | `DispatchRetellBookingConfirmation` → `DispatchBookingConfirmation` |
| Create migrations | `migrations/003_*.sql`, `004_*.sql` | Audit log, LLM usage tracking |

**Success criteria:**
1. Mobile app shows voice call button (if feature flag enabled)
2. No Retell references remain in codebase
3. All existing tests pass
4. Database migrations are runnable

**Mapped requirements:**
- `AGENT-01`: Remove Retell Integration
- `AGENT-10`: Database Migrations (003 agent_audit_log, 004 llm_usage_tracking)

**Expected deliverables:**
- Deleted: `retell.go`, `retell_test.go`
- Removed: `/api/ai/booking/retell-webhook` endpoint
- Updated: `service.go` without `retellDeduplicator`
- Updated: `notifications.go` with renamed dispatcher method (`DispatchBookingConfirmation`)
- Created: Migration `003_agent_audit_log.up.sql`
- Created: Migration `004_llm_usage_tracking.up.sql`
- Updated: All existing tests passing

**Success criteria:**
1. No Retell references remain in codebase
2. All existing tests pass
3. Database migrations are runnable
4. Service initializes without Retell components

**Exit criteria:**
- `go test ./services/backend/agent/...` passes
- `pnpm nx run-many -t lint,typecheck,test,build --all` passes
- Retell webhook endpoint no longer registered

---

## Phase 9: Voice Session and Context Management

**Status:** `completed` (superseded by Phase 11 — LiveKit replaces WebSocket transport)
**Phase Number:** 9

**Objective:**
Implement voice session lifecycle, bounded context management, and mobile WebSocket connection for in-app voice interactions.

**Architecture Note:** Backend deliverables (`voice_session.go`, `context_manager.go`, migration 005) were implemented and are reused by the Phase 11 LiveKit agent. The WebSocket transport and mobile WebSocket hooks were replaced by LiveKit SFU + `@livekit/react-native`.

**Mapped requirements:**
- `AGENT-05`: Voice Session Management
- `AGENT-11`: Context Manager
- `AGENT-10`: Database Migration (005 voice_sessions)

### Frontend/Mobile Work

| Task | Location | Details |
|------|----------|---------|
| Create WebSocket hook | `apps/mobile-patient/src/hooks/useVoiceSocket.ts` | Manage WebSocket connection to `/api/ai/voice/stream` |
| Create voice context | `apps/mobile-patient/src/contexts/VoiceContext.tsx` | Global state for voice session |
| Build voice call screen | `apps/mobile-patient/src/app/voice-call.tsx` | Full-screen voice UI with states |
| Create session store | `apps/mobile-patient/src/stores/voiceStore.ts` | Zustand store for voice state |
| Add reconnection logic | `apps/mobile-patient/src/hooks/useVoiceSocket.ts` | 60s reconnection window handling |

### Voice Call Screen UI States

```
┌─────────────────┐
│  Voice Call UI  │
├─────────────────┤
│ Connecting      │ → Show spinner, "Connecting..."
│ Authenticating  │ → Brief, token validation
│ Language Select │ → Show language options (if needed)
│ Listening       │ → Show mic active, waveform animation
│ Processing      │ → Show thinking indicator
│ Speaking        │ → Show agent speaking, disable mic
│ Error           │ → Show error, retry button
│ Disconnected    │ → Show disconnected, reconnect option
└─────────────────┘
```

### Backend Work

| Task | File | Details |
|------|------|---------|
| Session management | `voice_session.go` | Session lifecycle, state machine |
| Context manager | `context_manager.go` | Token tracking, summarization |
| Migration | `005_voice_sessions.up.sql` | Session storage table |
| JWT validation | WebSocket handshake | Extract tenant_id, user_id from JWT |

**Expected deliverables:**
- Created: `voice_session.go` with session lifecycle management
- Created: `context_manager.go` with summarization logic
- Created: Migration `005_voice_sessions.up.sql`
- Session state persistence in database
- Context window management (20 turns voice, 50 turns chat)
- Token budget tracking (4096 for voice, 8192 for chat)
- Summarization trigger at 80% of token budget
- Critical state protection (tenant_id, patient_id, session_language, emergency_flag never summarized)
- Session timeout handling (configurable, default 5 minutes)
- Cleanup on disconnect

**Success criteria:**
1. Sessions are created with proper tenant context
2. Session state persists across reconnects
3. Context summarization triggers at threshold
4. Critical fields never summarized away
5. Timeout and cleanup work correctly
6. Session state machine properly tracked (connecting → authenticating → language_detecting → listening → processing → responding → listening/completed/disconnected)

**Exit criteria:**
- Session management tests pass
- Context manager tests pass
- Database queries for session CRUD work

---

## Phase 10: Sarvam Clients and Circuit Breaker

**Status:** `completed` (superseded by Phase 11 — audio transport now via LiveKit WebRTC, not WebSocket)
**Phase Number:** 10

**Objective:**
Implement Sarvam AI STT/TTS clients, mobile audio encoding, and circuit breaker protection for resilience.

**Architecture Note:** Backend deliverables (`stt_client.go`, `tts_client.go`, `circuit_breaker.go`, `audio/` codecs) were implemented and are reused by the Phase 11 LiveKit agent. The WebSocket audio transport was replaced by LiveKit WebRTC. Mobile audio encoding/decoding is handled by LiveKit SDK.

### Frontend/Mobile Work

| Task | Location | Details |
|------|----------|---------|
| Audio recording | `apps/mobile-patient/src/lib/audio/recorder.ts` | Record from mic, encode to Opus |
| Audio playback | `apps/mobile-patient/src/lib/audio/player.ts` | Play agent responses (WAV/PCM) |
| Streaming | `apps/mobile-patient/src/hooks/useAudioStream.ts` | Chunk audio, stream to WebSocket |
| Buffer management | `apps/mobile-patient/src/lib/audio/buffer.ts` | Handle network jitter, packet loss |
| Codec config | `apps/mobile-patient/src/config/audio.ts` | Opus settings (6-128 kbps adaptive) |

### Mobile Audio Flow

```
Patient speaks
    ↓
[Mic] → Opus encoder (mobile) → Audio chunks
    ↓
WebSocket → Server → Sarvam STT
    ↓
Text → LLM → Response
    ↓
Sarvam TTS → WAV → Server → WebSocket
    ↓
Audio chunks → Decoder → [Speaker]
```

### Backend Work

| Task | File | Details |
|------|------|---------|
| STT client | `stt_client.go` | Sarvam STT WebSocket integration |
| TTS client | `tts_client.go` | Sarvam TTS WebSocket integration |
| Audio conversion | `audio/encoder.go` | Opus → WAV using `pion/opus` |
| Circuit breaker | `circuit_breaker.go` | Separate breakers for STT/TTS |
| Language detection | `language_detector.go` | Handle language auto-detection |

**Mapped requirements:**
- `AGENT-03`: Sarvam STT Client
- `AGENT-04`: Sarvam TTS Client
- `AGENT-09`: Circuit Breaker and Resilience

**Expected deliverables:**
- Created: `stt_client.go` with Sarvam STT WebSocket integration
  - Model: `saaras:v3`
  - Modes: `transcribe`, `translate`, `verbatim`, `translit`, `codemix`
  - Language auto-detection with 0.7 confidence threshold
  - Audio format: WAV/PCM (server-side conversion from Opus)
- Created: `tts_client.go` with Sarvam TTS WebSocket integration
  - Model: `bulbul:v3`
  - Languages: English, Hindi, Telugu (P0), Urdu, Tamil, Kannada (P1/P2)
  - Configurable speaker, pace, temperature
- Created: `language_detector.go` for explicit language detection handling
- Created: `circuit_breaker.go` using `sony/gobreaker` library
  - Separate breakers for STT, TTS
  - Configurable thresholds (5 failures in 60s default)
  - Fallback to mock mode when circuits open
  - Metrics on state changes
- Mock modes for all clients when `AI_PROVIDER_MODE=mock`
- Add dependency: `github.com/sony/gobreaker`
- Add dependency: `github.com/pion/opus` (for audio conversion)

**Success criteria:**
1. STT client can stream audio and return transcripts
2. TTS client can synthesize speech in all P0 languages
3. Language auto-detection works with confidence threshold
4. Circuit breaker opens after threshold failures
5. Fallback to mock mode works when providers unavailable
6. All clients have mock fallbacks for testing

**Exit criteria:**
- STT/TTS client tests pass (including mock mode)
- Circuit breaker tests pass
- Audio conversion tests pass

---

## Phase 11: Voice Gateway (LiveKit SFU)

**Status:** `completed`
**Phase Number:** 11

**Objective:**
Replace raw WebSocket voice gateway with LiveKit SFU architecture for production-grade voice: WebRTC transport, NAT traversal, adaptive bitrate, and real-time media routing.

**Architecture Note:** LiveKit Cloud (India region) handles WebRTC, STUN/TURN, codec negotiation. Go agent joins rooms via `server-sdk-go/v2`. Mobile connects via `@livekit/react-native`. Replaced `gorilla/websocket` approach from original plan.

### Backend (Complete, Deployed)

| File | Description |
|------|-------------|
| `livekit_config.go` | Environment-based LiveKit configuration (optional — service works without it) |
| `livekit_token.go` | JWT token generation, room creation, agent dispatch |
| `livekit_agent.go` | Server-side agent: joins rooms, subscribes to audio tracks, STT→Pipeline→TTS loop |
| `genkit_voice_pipeline.go` | Multi-step voice pipeline: intent classification → entity extraction → tool calling → response generation |
| `voice_gateway.go` | Rewritten: interfaces + `POST /api/ai/voice/token` + deprecated `GET /api/ai/voice/stream` stub |
| `voice_gateway_test.go` | 22 tests: config, tokens, intent classification, pipeline, WAV helpers, agent lifecycle |

**Key dependencies:** `server-sdk-go/v2 v2.16.0`, `protocol v1.45.0`, `pion/webrtc/v4 v4.2.6`

### Frontend/Mobile (Complete)

| File | Description |
|------|-------------|
| `useVoiceRoom.ts` | LiveKit room connection hook via `@livekit/react-native` (replaces `useVoiceSocket.ts`) |
| `VoiceButton.tsx` | Floating action button to initiate voice call |
| `voice-call.tsx` | Full-screen voice call screen with LiveKit |
| `BookingConfirmation.tsx` | Visual booking confirmation card overlay |
| `types/voice.ts` | Cleaned up: removed WS types, added `VoiceTokenResponse`, `BookingPayload`, `DataMessage` |
| `VoiceContext.tsx` | Updated to pass transcript/booking state |
| `_layout.tsx` | VoiceProvider wrapper added |
| `(tabs)/index.tsx` | VoiceButton FAB integrated |

**LiveKit deps:** `@livekit/react-native`, `@livekit/react-native-webrtc`, `livekit-client`
**Note:** Requires development build (not Expo Go) — native WebRTC modules.

### TTS Audio Publish (Complete)

| File | Description |
|------|-------------|
| `audio_publish.go` | `AudioPublisher` interface definition |
| `audio_publish_cgo.go` | `//go:build livekit_audio` — `PCMLocalTrack`, publishes Opus to room, converts S16LE→int16 samples. Requires `libopus-dev` + `libsoxr-dev` |
| `audio_publish_stub.go` | `//go:build !livekit_audio` — noop stub, silently drops audio (transcripts still arrive via data channel) |

- `publisherTTSHandler` replaces old `agentTTSHandler` — extracts PCM from WAV and writes to track
- `synthesizeResponse`, `handleUtterance`, `processAudioLoop` updated to thread `audioPublisher` through
- Deploy Docker image must add `apt-get install libopus-dev libsoxr-dev` and pass `-tags livekit_audio` to `go build`

### Remaining Work (Infra Only)

- LiveKit Cloud API keys (create project, request India region pinning)
- Add `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET` to GitHub Secrets + K8s secrets

**Mapped requirements:**
- `AGENT-02`: Voice Gateway (LiveKit replaces WebSocket)

**Exit criteria:**
- Backend: ✅ All tests pass, deployed to staging
- Mobile: ✅ LiveKit React Native SDK integration complete

---

## Phase 12: Escalation and Safety

**Status:** `completed`
**Phase Number:** 12

**Objective:**
Implement escalation system for human handoff, emergency UI, and enhanced safety controls for in-app voice.

**Architecture Note:** Emergency escalation shows in-app emergency screen (not phone transfer since this is app-based voice, not phone/Exotel).

### Frontend/Mobile Work

| Task | Location | Details |
|------|----------|---------|
| Emergency screen | `apps/mobile-patient/src/app/emergency.tsx` | Full-screen emergency UI |
| P0 trigger handler | `apps/mobile-patient/src/hooks/useVoiceSocket.ts` | Handle `emergency` WebSocket message |
| Emergency UI | `apps/mobile-patient/src/components/voice/EmergencyScreen.tsx` | Show hospital number, address, 112 option |
| Frustration detection | `apps/mobile-patient/src/lib/voice/analytics.ts` | Track failed attempts, show "Get Help" button |
| Escalation button | `apps/mobile-patient/src/app/voice-call.tsx` | Manual "Talk to Human" button |
| Pre-recorded messages | `apps/mobile-patient/src/assets/emergency/` | Local emergency audio (P0 fast-path fallback) |

### Emergency Screen UI

```
┌─────────────────────────┐
│     ⚠️ EMERGENCY        │
├─────────────────────────┤
│ This sounds like a      │
│ medical emergency.      │
│                         │
│ [Hospital Name]         │
│ [Phone: 040-XXXX-XXXX]  │
│                         │
│ [📞 Call Hospital Now]  │
│                         │
│ OR dial 112             │
│                         │
│ [← Back to Home]        │
└─────────────────────────┘
```

### Escalation Triggers (Mobile Handling)

| Trigger | Mobile Action |
|---------|---------------|
| P0 Keywords | Navigate to `/emergency` screen immediately |
| Low Confidence | Show "Did you mean...?" suggestions, offer human |
| 3+ Failed Attempts | Show "Talk to Reception" button |
| Safety Flag | Show generic "I cannot help with that" + offer human |
| Manual Request | Show "Transferring to reception..." |

### Backend Work

| Task | File | Details |
|------|------|---------|
| Escalation logic | `escalation.go` | Trigger detection, handoff |
| P0 fast-path | `escalation.go` | Keyword matching, bypass LLM |
| Safety enhancements | `safety.go` | Jailbreak detection, sanitization |
| Prompts | `prompts/*_v1.go` | Versioned system prompts |

**Mapped requirements:**
- `AGENT-06`: Escalation System
- `AGENT-07`: Safety System Enhancement

**Expected deliverables:**
- Created: `escalation.go` with trigger logic
  - Low-confidence classification (< 0.5)
  - Patient frustration (3+ failed attempts)
  - Repeated action failure (3+ failures)
  - Clinical uncertainty
  - Safety ambiguity (`flagged_but_uncertain`)
- Emergency P0 fast-path with keyword matching
  - Keywords: chest pain, heart attack, can't breathe, unconscious, seizure, stroke, severe bleeding, suicide, self-harm
  - Rule-based, bypasses LLM entirely
  - Triggers in-app emergency screen via WebSocket message
- Created: `prompts/` directory with versioned prompt artifacts
  - `triage_v1.go`
  - `booking_v1.go`
  - `escalation_v1.go`
- Created: `assets/emergency/` directory for pre-recorded emergency audio (if needed for TTS)
- Enhanced `safety.go`:
  - Input sanitization (control characters, unicode normalization)
  - Jailbreak detection with counters and logs
  - Output validation against schemas
  - Tool validation against allowed tools per agent
  - Bounded refusal for uncertain clinical/billing/consent work
- Escalation logging with correlation IDs
- In-app escalation targets (not phone transfers)

**Success criteria:**
1. Emergency keywords bypass normal flow immediately
2. Escalation reasons are logged with correlation IDs
3. Low confidence (< 0.5) triggers escalation
4. 3+ failed attempts trigger frustration escalation
5. Safety bypass rate is 0%
6. In-app emergency screen triggered for P0 cases

**Exit criteria:**
- Escalation tests pass
- Safety screening tests pass
- Emergency fast-path tests pass

---

## Phase 13: Adapters and Observability

**Status:** `completed`
**Phase Number:** 13

**Objective:**
Implement service adapters for voice booking, finalize mobile voice experience, and add agent-specific observability.

### Frontend/Mobile Work

| Task | Location | Details |
|------|----------|---------|
| Booking confirmation UI | `apps/mobile-patient/src/components/voice/BookingConfirmation.tsx` | Show slot options from voice |
| Slot selection | `apps/mobile-patient/src/app/voice-call.tsx` | Display available slots, confirm |
| Notification prefs | `apps/mobile-patient/src/app/settings/notifications.tsx` | SMS/WhatsApp toggle |
| Voice session history | `apps/mobile-patient/src/app/voice-history.tsx` | Past voice calls, transcripts | ✅ Complete |
| Analytics integration | `apps/mobile-patient/src/lib/analytics/voice.ts` | Track voice usage, completion rates | ✅ Complete |
| Error telemetry | `apps/mobile-patient/src/lib/errors/voice.ts` | Sentry integration for voice errors | ✅ Complete |
| Feature flag UI | `apps/mobile-patient/src/components/FeatureGate.tsx` | Show/hide voice button per flags |

### Voice-to-Booking Flow (Mobile)

```
1. Patient: "I need an appointment with Dr. Sharma"
2. Agent: "Here are available slots..."
3. [TTS plays options]
4. Patient: "Tuesday at 3pm"
5. Agent: "Confirming Tuesday 3pm with Dr. Sharma..."
6. [Mobile shows confirmation card]
7. Patient taps "Confirm" or says "Yes"
8. [Booking created, notification queued]
9. Agent: "Confirmed. Reference number ABC123"
```

### Backend Work

| Task | File | Details | Status |
|------|------|---------|--------|
| Appointments adapter | `appointments/agent_adapter.go` | Slot lookup, booking creation | ✅ Complete |
| Patients adapter | `patients/agent_adapter.go` | Patient lookup, history | ✅ Complete |
| Observability | `observability/agent/*` | Metrics, alerts, logging | ✅ Complete |
| Sentry integration | `agent/sentry.go` | Error tracking with PII filtering | ✅ Complete |
| Pricing tracker | `agent/pricing.go` | LLM usage cost tracking | ✅ Complete |
| Feature flags | `agent/feature_flags.go` | `AGENT_VOICE_ENABLED`, etc. | ✅ Complete |

**Mapped requirements:**
- `AGENT-12`: Observability Integration
- Partial: `AGENT-08` (adapters only, Exotel deferred)

**Expected deliverables:**
- Created: `appointments/agent_adapter.go`
  - Slot lookup for voice booking
  - Create booking from voice session
  - Cancel/reschedule from voice
- Created: `patients/agent_adapter.go`
  - Patient lookup for voice context
  - History retrieval
- Created: `observability/agent/metrics.go`
  - Prometheus metrics: `khanect_agent_escalations_total`, `khanect_agent_p0_triggers_total`, `khanect_agent_voice_sessions_total`, latency histograms
- Created: `observability/agent/alerts.go`
  - Alert definitions for escalation spikes, provider outages
- Created: `observability/agent/logging.go`
  - Structured JSON logs with correlation IDs
  - Tenant/user ID hashing
  - No PII in logs
- Created: `sentry.go` for agent-specific error tracking
- Created: `pricing.go` for LLM usage cost tracking
- Feature flags integration:
  - `AGENT_VOICE_ENABLED`
  - `AGENT_CLINICAL_ENABLED`
  - `AGENT_BILLING_ENABLED`
  - `AGENT_COMPLIANCE_ENABLED`
  - `AI_PROVIDER_MODE`

**Success criteria:**
1. Appointments adapter supports voice booking flows
2. Patients adapter provides patient context
3. Prometheus metrics are emitted
4. Logs contain correlation IDs, no PII
5. Feature flags properly gate functionality
6. Sentry captures errors with context

**Exit criteria:**
- Adapter tests pass
- Observability tests pass
- Metrics endpoints respond
- Feature flags work correctly

---

## Phase 14: Exotel Integration (Future)

**Status:** `deferred`
**Phase Number:** 14

**Objective:**
Add Exotel integration for SMS/WhatsApp notifications and phone-based escalation when ready for production.

**Note:** This phase is explicitly deferred. Current implementation uses in-app voice only. Exotel will add:
- SMS/WhatsApp booking confirmations
- Phone-based emergency escalation (as alternative to in-app)
- Fallback for when app is unavailable

**Mapped requirements:**
- `AGENT-08`: Exotel Client (deferred)
- `AGENT-10`: Migration 006 (deferred)

**Expected deliverables (when implemented):**
- Created: `exotel_client.go` with SMS/WhatsApp/SIP
- Created: `billing/agent_adapter.go`
- Created: Migration `006_notification_templates.up.sql`
- Integration with notification queue
- Template registration handling

---

## Phase 15+: Clinical, Billing, Compliance Agents (Future)

**Status:** `not started`
**Phase Number:** 15+

**Objective:**
Implement full Clinical, Billing, and Compliance agents with proper role-based access per the target matrix in `.planning/REQUIREMENTS.md`.

**Gap to Address:**
| Agent | Current | Target (per Role) |
|-------|---------|-------------------|
| Clinical | Only basic tools | Patient READ, Nurse FULL, Provider FULL |
| Billing | Only `calculate_gst` tool | Patient READ, Nurse READ, Provider READ, Staff FULL |
| Compliance | Not implemented | Provider READ, Admin FULL |

### Migration Path: Current → Target

#### Step 1: Foundation (All Agents)
- Create `clinical/`, `billing/`, `compliance/` agent packages
- Implement basic adapters for each domain
- Add feature flags: `AGENT_CLINICAL_ENABLED`, `AGENT_BILLING_ENABLED`, `AGENT_COMPLIANCE_ENABLED`
- **All flags default to `false`**

#### Step 2: Admin Rollout (First)
- Enable for `CompatRoleAdmin` only
- Admin gets FULL access to all agents
- Validate in staging with admin users
- **Flag state:** `AGENT_*_ENABLED=true` (global) + admin check

#### Step 3: Staff Rollout (Billing)
- Enable Billing Agent for `CompatRoleStaff`
- Staff gets FULL billing access
- Patient billing READ not yet enabled
- **Flag state:** `AGENT_BILLING_ENABLED=true` + role check

#### Step 4: Provider Rollout (Clinical READ)
- Enable Clinical Agent for `CompatRoleProvider`
- Provider gets FULL clinical access
- Add provider-specific tools (ICD-11, drug interactions)
- **Flag state:** `AGENT_CLINICAL_ENABLED=true` + role check

#### Step 5: Nurse Rollout (Clinical FULL)
- Enable Clinical Agent for `CompatRoleNurse`
- Nurse gets FULL clinical access (minus prescribing)
- Add nurse-specific tools (vitals, care plans)
- **Flag state:** `AGENT_CLINICAL_ENABLED=true` + role check

#### Step 6: Patient Rollout (READ Access)
- Enable Clinical READ for `CompatRolePatient`
- Enable Billing READ for `CompatRolePatient`
- Patient can view own records, own invoices only
- Add patient-specific adapters with RLS enforcement
- **Flag state:** `AGENT_*_ENABLED=true` + patient-scoped policies

#### Step 7: Compliance Rollout
- Enable Compliance Agent for `CompatRoleProvider` (READ)
- Enable Compliance Agent for `CompatRoleAdmin` (FULL)
- **Flag state:** `AGENT_COMPLIANCE_ENABLED=true` + role check

### Rollback Strategy

| Stage | Rollback Action | Impact |
|-------|-----------------|--------|
| Admin | Disable feature flag | No production impact (staging only) |
| Staff | Disable feature flag | Staff reverts to manual billing |
| Provider | Disable feature flag | Providers lose clinical decision support |
| Nurse | Disable feature flag | Nurses lose clinical tools |
| Patient | Disable feature flag | Patients lose self-service access |
| Compliance | Disable feature flag | Admins lose compliance dashboards |

### Success Metrics per Stage

| Stage | Metric | Target |
|-------|--------|--------|
| Admin | Admin can use all agents | 100% success rate |
| Staff | Billing operations complete | <5% error rate |
| Provider | Clinical queries accurate | >90% correct drug interaction checks |
| Nurse | Clinical tasks complete | <5% escalation to doctors |
| Patient | Self-service usage | >50% of patients use at least once |
| Compliance | Audit reports generated | 100% of required audits automated |

**Expected deliverables:**
- `clinical/agent.go` with patient record access, medication checks, lab summaries
- `billing/agent.go` with invoice lookup, payment status, insurance verification
- `compliance/agent.go` with consent audit, DPDP checks, ABDM compliance
- Role-appropriate tools for each agent
- Proper access control enforcement

---

## Frontend/Mobile Implementation Summary

### New Files to Create in Mobile App

```
apps/mobile-patient/
├── src/
│   ├── app/
│   │   ├── voice-call.tsx              # ✅ Phase 11 — Main voice call screen (LiveKit)
│   │   ├── emergency.tsx               # Emergency screen (P0)
│   │   └── voice-history.tsx           # Past voice sessions
│   ├── components/
│   │   └── voice/
│   │       ├── VoiceButton.tsx         # ✅ Phase 11 — FAB to start call
│   │       ├── EmergencyScreen.tsx     # Emergency UI
│   │       └── BookingConfirmation.tsx # ✅ Phase 11 — Slot confirmation UI
│   ├── hooks/
│   │   └── useVoiceRoom.ts            # ✅ Phase 11 — LiveKit room connection
│   ├── lib/
│   │   ├── voice/
│   │   │   ├── errors.ts               # Voice error handling
│   │   │   └── analytics.ts            # Voice metrics
│   │   └── feature-flags.ts            # Feature flag client
│   ├── contexts/
│   │   └── VoiceContext.tsx            # ✅ Phase 11 — Global voice state (updated)
│   └── stores/
│       └── voiceStore.ts               # Zustand voice store (reused unchanged)
├── assets/
│   └── emergency/                      # Pre-recorded emergency audio
└── app.json                            # Mic permission config
```

### Mobile Dependencies to Add

```json
{
  "dependencies": {
    "@livekit/react-native": "^2.x",
    "@livekit/react-native-webrtc": "^x.x",
    "expo-av": "~14.0.0"
  }
}
```

### Mobile Testing Strategy

| Test Type | Tool | Coverage |
|-----------|------|----------|
| Unit | Jest | State management, token flow |
| Integration | Detox | Full voice flow, LiveKit room connection |
| Manual | Physical device | Audio quality, network resilience |

---

## Verification Commands

Before claiming any phase complete:

```bash
# Backend tests
go test ./services/backend/agent/...

# Full verification
pnpm nx run-many -t lint,typecheck,test,build --all

# Web specific
pnpm --filter @khanect/web run lint
pnpm --filter @khanect/web run typecheck
pnpm --filter @khanect/web exec vitest run
```

---

## Dependency Graph

```
Phase 1-7 (v1.0 - Completed)
    ↓
Phase 8 (Remove Retell) ✅
    ↓
Phase 9 (Session & Context) ✅ — backend reused by Phase 11
Phase 10 (Sarvam Clients & CB) ✅ — backend reused by Phase 11
    ↓
Phase 11 (LiveKit Voice Gateway) ✅
    ↓
Phase 12 (Escalation & Safety) ✅
    ↓
Phase 13 (Adapters & Observability) ✅
    ↓
Phase 14 (Exotel - Deferred)
    ↓
Phase 15 (Clinical Agent) ✅
    ↓
Phase 16 (Billing Agent) ✅
    ↓
Phase 17 (Compliance Agent) ✅
    ↓
Phase 18 (Mobile & Compliance Enhancement) ✅
```

- Phases 8-11 completed, Phase 11 superseded the WebSocket transport from 9-10
- Phase 11 fully complete: backend deployed to staging, mobile LiveKit UI done, TTS audio publish done
- Phase 12 complete: Escalation & Safety with P0 detection, emergency UI
- Phase 13 complete: Observability Foundation, Service Adapters, Error Tracking & Pricing, Mobile Analytics & UI
- Phase 14 (Exotel) is optional and can be added later without breaking changes
- Phase 15 complete: Clinical Agent Access and Foundation (10/10 UAT)
- Phase 16 complete: Billing Agent Implementation (15/15 tests)
- Phase 17 complete: Compliance Agent Implementation (25/25 UAT)
- Phase 18 complete: Mobile & Compliance Enhancement (10/10 UAT, CI green, PR #4)
- **Milestone v2.16 complete** — all 18 phases done

---

## Role-to-Agent Access Reference

See `.planning/REQUIREMENTS.md` Section **"Role-to-Agent Access Matrix"** for:
- Target access matrix (product intent)
- Current implementation status
- Gap analysis driving Phase 15+ backlog
- Role mapping to code constants
- Tool availability by role

**Quick Reference:**

| Role (Display → Code) | Current Access | Target Access |
|-----------------------|----------------|---------------|
| Patient → `CompatRolePatient` | Triage/Booking FULL | + Clinical READ, Billing READ |
| Doctor → `CompatRoleProvider` | Triage/Booking FULL, Clinical PARTIAL | + Clinical FULL, Billing READ |
| Nurse → `CompatRoleNurse` | Triage/Booking FULL | + Clinical FULL, Billing READ |
| Receptionist → `CompatRoleStaff` | Triage/Booking FULL, Billing PARTIAL | + Billing FULL |
| Admin → `CompatRoleAdmin` | All FULL (except Compliance) | + Compliance FULL |

### Phase 15: Clinical Agent Access and Foundation

**Status:** `completed` ✅  
**Archive:** See `.planning/milestones/v2.16-ROADMAP.md` for full details  
**Summary:** Role-based clinical access (Patient READ, Nurse/Provider/Admin FULL, Staff NONE), consent-aware patient summaries, provider clinical copilot sidebar, PII-free audit logging. UAT: 10/10 passed.

---

## Architecture Summary

### Voice Flow (In-App — LiveKit SFU)

```
Patient taps mic → Permission Check → WebRTC Init → Token from Go backend
    ↓
LiveKit Room (SFU) ← AI Agent joins as Bot Participant
    ↓                        ↓
Opus/WebRTC audio    LiveKit Agent (Go server-sdk-go/v2)
STUN/TURN/ICE           ↓
Adaptive bitrate    Audio Subscription → Sarvam STT
FEC                     ↓
                    Genkit Pipeline (separate flows):
                    [Transcript] → [Intent Classification]
                        → [Entity Extraction] → [Context Retrieval]
                        → [Tool Calling] → [Response Generation]
                        → [TTS] → [Stream back via LiveKit]
```

### Key Decisions

1. **LiveKit SFU** - Replaces raw WebSocket; handles WebRTC, NAT traversal, codec negotiation, adaptive bitrate
2. **LiveKit Cloud** - India regions (DPDP compliant), Build tier free 1000 min/mo
3. **In-app voice only** - No phone/Exotel for initial implementation
4. **Gemini 2.5 Flash** - Voice LLM (320-800ms TTFT, $0.30/$2.50 per 1M tokens)
5. **Genkit pipeline** - Multi-step flows with in-memory state (not single agentic flow)
6. **Emergency in-app** - Show emergency screen in app, not phone transfer
7. **Exotel deferred** - Can be added later for SMS/WhatsApp without breaking changes
8. **Role access phased** - Current: Triage/Booking only. Future: Clinical/Billing/Compliance per target matrix.

---

## Phase 16: Billing Agent Implementation

**Status:** `completed` ✅
**Goal:** Implement Billing Agent with role-appropriate access per the target matrix: Patient/Nurse/Provider READ, Staff/Admin FULL.

**Requirements**:
- ✅ `BILL-01` Billing role matrix and access-level enforcement
- ✅ `BILL-02` Invoice lookup and payment status tools
- ✅ `BILL-03` Insurance verification capabilities
- ✅ `BILL-04` Staff billing workflow with mutation tools
- ✅ `BILL-05` Patient self-read billing (own invoices only)

**Depends on:** Phase 15

---

## Phase 17: Compliance Agent Implementation

**Status:** `completed` ✅
**Goal:** Implement Compliance Agent with role-appropriate access: Provider READ, Admin FULL.

**Requirements**:
- ✅ `COMP-01` Compliance role matrix and access-level enforcement
- ✅ `COMP-02` Consent audit and DPDP compliance tools
- ✅ `COMP-03` ABDM compliance verification
- ✅ `COMP-04` Audit report generation for administrators

**Deliverables**:
- Backend: Compliance tools (6 tools), access contract, audit logging
- Provider UI: Compliance copilot sidebar with consent/DPDP/ABDM status
- Admin UI: Full compliance dashboard at /compliance with metrics, audit reports
- tRPC: compliance router with read (provider) and mutate (admin) endpoints

----

## Phase 18: Mobile & Compliance Enhancement

**Status:** `completed` ✅
**Goal:** Extend mobile experience and add compliance automation features.

**Requirements**:
- ✅ `MOBILE-01` Patient compliance view in mobile app (DPDP right to access)
- ✅ `MOBILE-02` Patient billing view in mobile app
- ✅ `COMP-05` Automated compliance violation alerts
- ✅ `COMP-06` Push notifications for compliance events
- ✅ `COMP-07` Scheduled compliance audits
- ✅ `COMP-08` Automated report generation and email delivery

**Waves**:
- **18-01**: Mobile Patient Compliance & Billing Views
  - Patient compliance screen (consent, DPDP, ABDM status)
  - Patient billing screen (invoices, payments, balance)
  - Mobile service layer with tRPC integration
  - Navigation integration

- **18-02**: Automated Compliance Alerts
  - Daily scan for compliance violations
  - Alert configuration UI
  - Push notifications to mobile
  - Email notifications for critical alerts
  - Webhook support

- **18-03**: Scheduled Audits & Reports
  - Scheduled audit configuration (daily/weekly/monthly)
  - Automated report generation
  - Email delivery of reports
  - Schedule management UI
  - Execution history

**Success Criteria**:
1. Patients can view compliance status in mobile app
2. Patients can view billing summary in mobile app
3. Admins receive automated alerts for violations
4. Compliance reports generated and emailed automatically
5. Scheduled audits run without manual intervention
