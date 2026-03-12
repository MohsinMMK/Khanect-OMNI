# Implementation Status

## Current implemented files

### Orchestrator and agent core

- `services/backend/agent/api.go`
- `services/backend/agent/query.go`
- `services/backend/agent/genkit.go`
- `services/backend/agent/triage.go`
- `services/backend/agent/safety.go`
- `services/backend/agent/context.go`
- `services/backend/agent/tools.go`
- `services/backend/agent/booking.go`
- `services/backend/agent/notifications.go`
- `services/backend/agent/notification_queue.go`
- `services/backend/agent/retell.go`

### Access control and platform support

- `config/openfga/authorization-model.fga`
- `config/openfga/lifecycle.json`
- `apps/web/src/lib/auth/openfga.ts`
- `apps/web/src/lib/auth/role-capabilities.ts`
- `services/backend/auth/`
- `services/backend/tenant/`
- `services/backend/rbac/`

### Existing observability patterns

- `services/backend/observability/auth/metrics.go`
- `services/backend/observability/auth/alerts.go`
- `services/backend/observability/auth/logging.go`
- `apps/web/src/lib/observability/api-telemetry.ts`
- `apps/web/src/lib/errors/`

## Planned files to create

| File | Purpose |
|------|---------|
| `appointments/agent_adapter.go` | appointment queries and mutations |
| `patients/agent_adapter.go` | patient lookup and history retrieval |
| `billing/agent_adapter.go` | billing and insurance access |
| `agent/voice_gateway.go` | WebSocket voice entry point |
| `agent/stt_client.go` | Sarvam STT integration |
| `agent/tts_client.go` | Sarvam TTS integration |
| `agent/voice_session.go` | voice-session lifecycle |
| `agent/escalation.go` | human handoff and emergency flow |
| `agent/context_manager.go` | bounded context and summarization |
| `agent/exotel_client.go` | SMS, WhatsApp, and SIP transfer |
| `agent/circuit_breaker.go` | dependency protection |
| `agent/pricing.go` | LLM usage pricing table |
| `agent/sentry.go` | agent-specific Sentry integration |
| `agent/prompts/` | versioned prompt artifacts |
| `agent/migrations/003_agent_audit_log.up.sql` | audit trail |
| `agent/migrations/004_llm_usage_tracking.up.sql` | cost tracking |
| `agent/migrations/005_voice_sessions.up.sql` | voice-session storage |
| `agent/migrations/006_notification_templates.up.sql` | registered delivery templates |
| `assets/emergency/` | pre-recorded emergency audio |
| `observability/agent/metrics.go` | agent Prometheus metrics |
| `observability/agent/alerts.go` | agent alerts |
| `observability/agent/logging.go` | agent structured logs |

## Deployment and rollout

- Runtime target: Encore backend on DOKS BLR1
- Rollout path: main branch to CI to staging to production
- Feature flags:
  - `AGENT_VOICE_ENABLED`
  - `AGENT_CLINICAL_ENABLED`
  - `AGENT_BILLING_ENABLED`
  - `AGENT_COMPLIANCE_ENABLED`
  - `AI_PROVIDER_MODE`
  - `OPENFGA_ENFORCEMENT_MODE`

## Testing strategy captured by the architecture

The long-form architecture expects:
- unit tests for agent functions and safety logic
- integration tests for adapter and RLS behavior
- contract tests for adapter interfaces
- adversarial safety tests
- regression tests for model and prompt behavior
- load tests for concurrent sessions

It also notes existing coverage in `services/backend/agent/` and deterministic mock-provider behavior for testing.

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

## Recommended next cleanup

The next sensible step is to reduce `AGENT-ARCHITECTURE.md` to a short index that links to this folder, once you are comfortable treating these focused docs as the primary reference.
