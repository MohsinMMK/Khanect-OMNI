# Implementation Status

> Updated 2026-03-23 after milestone v2.16 (all 18 phases complete).

## Current implemented files

### Orchestrator and agent core

- `services/backend/agent/api.go` — HTTP/Encore entry points, JWT validation, query dispatch, booking CRUD, deep-work jobs
- `services/backend/agent/query.go` — intent routing, dispatch sequencing, deterministic query runtime, agent name selection
- `services/backend/agent/genkit.go` — Genkit v1.4.0 integration, Anthropic + Google providers, model selection, streaming
- `services/backend/agent/triage.go` — symptom assessment, urgency scoring, department recommendation
- `services/backend/agent/safety.go` — input sanitization, PII detection, blocked content screening, jailbreak heuristics
- `services/backend/agent/context.go` — tenant context propagation, identity resolution, session state
- `services/backend/agent/tools.go` — tool catalog with role-based access, categories, feature-flag gating
- `services/backend/agent/booking.go` — slot search, booking create/cancel/reschedule, confirmation flow
- `services/backend/agent/notifications.go` — notification dispatch, HTTP bridge to jobs service
- `services/backend/agent/notification_queue.go` — queue-backed notification processing with retry
- `services/backend/agent/types.go` — CompatRole, permission mapping, request/response types, deep-work job types
- `services/backend/agent/service.go` — Encore service init, wiring of all components
- `services/backend/agent/repository.go` — database access layer for jobs, confirmations, voice sessions

### Voice gateway (LiveKit)

- `services/backend/agent/livekit_config.go` — LiveKit env config loader (`LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`)
- `services/backend/agent/livekit_token.go` — room creation, client/agent JWT generation, `POST /api/ai/voice/token` endpoint
- `services/backend/agent/livekit_agent.go` — server-side voice agent: joins rooms, processes audio (STT -> pipeline -> TTS), publishes response audio
- `services/backend/agent/voice_gateway.go` — voice token endpoint, session lifecycle interfaces, deprecated WebSocket endpoint (`GET /api/ai/voice/stream` returns 410 Gone)
- `services/backend/agent/voice_session.go` — session state machine, turn tracking, session manager with DB persistence, expiration cleanup
- `services/backend/agent/genkit_voice_pipeline.go` — voice flow pipeline: intent classification -> tool execution -> response generation
- `services/backend/agent/stt_client.go` — Sarvam STT WebSocket client with circuit breaker and mock mode
- `services/backend/agent/tts_client.go` — Sarvam TTS WebSocket client with circuit breaker and mock mode
- `services/backend/agent/audio_publish.go` / `audio_publish_cgo.go` / `audio_publish_stub.go` — CGO-conditional audio track publishing (Opus on Linux/DOKS, noop on Windows)
- `services/backend/agent/language_detector.go` — BCP-47 language normalization, confidence-based detection, STT/TTS language mapping

### Escalation and safety

- `services/backend/agent/escalation.go` — P0 emergency keyword detection, explicit human request detection, low-confidence escalation, frustration tracking (3+ consecutive failures)

### Context management

- `services/backend/agent/context_manager.go` — bounded context window (4096 voice / 8192 chat tokens), 80% summarization trigger, critical state preservation, simple summarizer fallback

### Resilience and observability

- `services/backend/agent/circuit_breaker.go` — gobreaker circuit breakers for STT/TTS, env-configurable thresholds, fallback execution, metrics collector interfaces
- `services/backend/agent/pricing.go` — LLM usage tracking (per-provider cost, daily aggregation, tenant-scoped)
- `services/backend/agent/sentry.go` — agent-specific Sentry integration with PII sanitization (hashed tenant/user/session IDs)
- `services/backend/agent/feature_flags.go` — feature flag loading (`AGENT_VOICE_ENABLED`, `AGENT_CLINICAL_ENABLED`, `AGENT_BILLING_ENABLED`, `AGENT_COMPLIANCE_ENABLED`), role-based agent access gating
- `services/backend/observability/agent/metrics.go` — Prometheus metrics collector for agent operations
- `services/backend/observability/agent/alerts.go` — agent alert definitions
- `services/backend/observability/agent/logging.go` — agent structured logging

### Compliance

- `services/backend/agent/compliance_alerts.go` — compliance alert types (consent expiring, DPDP violation, ABDM unlinked, retention non-compliant), alert CRUD, notification dispatch
- `services/backend/agent/compliance_scheduler.go` — audit and report scheduling (daily/weekly/monthly), schedule execution, report generation

### Audit

- `services/backend/agent/audit.go` — agent audit log writer, clinical and compliance mutation audit logging with PII-safe argument sanitization

### Prompts

- `services/backend/agent/prompts/triage_v1.go` — triage prompt artifact
- `services/backend/agent/prompts/booking_v1.go` — booking prompt artifact
- `services/backend/agent/prompts/escalation_v1.go` — escalation prompt artifact

### Migrations

- `services/backend/agent/migrations/001_agent_tables.up.sql` — core agent tables
- `services/backend/agent/migrations/002_booking_confirmations.up.sql` — booking confirmation flow
- `services/backend/agent/migrations/003_agent_audit_log.up.sql` — audit trail
- `services/backend/agent/migrations/004_llm_usage_tracking.up.sql` — cost tracking
- `services/backend/agent/migrations/005_voice_sessions.up.sql` — voice session storage

### Adapter layer

- `services/backend/appointments/agent_adapter.go` — voice-friendly appointment operations (slot lookup, booking, reschedule, cancellation)
- `services/backend/patients/agent_adapter.go` — patient lookup and context retrieval for voice sessions
- `services/backend/jobs/agent_adapter.go` — async job dispatch (notification delivery, deferred work)

### Access control and platform support

- `config/openfga/authorization-model.fga`
- `config/openfga/lifecycle.json`
- `apps/web-vite/app/lib/auth/openfga.ts`
- `apps/web-vite/app/lib/auth/role-capabilities.ts`
- `services/backend/auth/`
- `services/backend/tenant/`
- `services/backend/rbac/`

### Existing observability patterns

- `services/backend/observability/auth/metrics.go`
- `services/backend/observability/auth/alerts.go`
- `services/backend/observability/auth/logging.go`
- `apps/web-vite/app/lib/observability/api-telemetry.ts`
- `apps/web-vite/app/lib/errors/`

## Remaining planned work

| Item | Purpose | Status |
|------|---------|--------|
| `billing/agent_adapter.go` | billing and insurance access for billing copilot | Not yet created |
| `agent/exotel_client.go` | SMS, WhatsApp, and SIP transfer for voice escalation | Not yet created |
| `agent/migrations/006_notification_templates.up.sql` | registered delivery templates | Not yet created |
| `assets/emergency/` | pre-recorded emergency audio files | Not yet created |
| `agent/prompts/clinical_v1.go` | clinical prompt artifact | Not yet created |
| `agent/prompts/billing_v1.go` | billing prompt artifact | Not yet created |
| `agent/prompts/compliance_v1.go` | compliance prompt artifact | Not yet created |

## Deployment and rollout

- Runtime target: Encore backend on DOKS BLR1
- LiveKit voice gateway: deployed to staging
- Rollout path: main branch to CI to staging to production
- Feature flags:
  - `AGENT_VOICE_ENABLED` (default: true)
  - `AGENT_CLINICAL_ENABLED` (default: false)
  - `AGENT_BILLING_ENABLED` (default: false)
  - `AGENT_COMPLIANCE_ENABLED` (default: false)
  - `AI_PROVIDER_MODE` (default: live; mock for testing)
  - `OPENFGA_ENFORCEMENT_MODE`
  - `AGENT_SENTRY_ENABLED`
  - `AGENT_PROMETHEUS_ENABLED` (default: true)
  - `AGENT_DEBUG_LOGGING`

## Testing coverage

The agent service has 14 test files covering:
- unit tests for safety logic, escalation triggers, context management, circuit breakers
- booking confirmation service tests
- role-based access tests for each agent type (triage, booking, clinical, billing, compliance, ABDM)
- voice session lifecycle tests
- STT/TTS client tests with mock mode
- language detector tests
- notification queue tests
- Sentry integration tests
- pricing/usage tracker tests
- query API tests
- type validation tests

Deterministic mock-provider behavior (`AI_PROVIDER_MODE=mock`) enables full end-to-end testing without live LLM providers.

## Documentation migration status

| Concern | File | State |
|--------|------|-------|
| Orchestrator | `orchestrator-overview.md` | migrated |
| Agent catalog | `sub-agent-registry.md` | migrated |
| Request flow and context | `request-lifecycle.md` | migrated |
| Access control | `access-control.md` | migrated |
| Tenant isolation | `tenant-isolation.md` | migrated |
| Voice workflows | `voice-workflows.md` | migrated |
| Safety and escalation | `escalation-and-safety.md` | migrated |
| Security and compliance | `security-and-compliance.md` | migrated |
| Observability and resilience | `observability-and-resilience.md` | migrated |
| Model governance | `model-governance.md` | migrated |
