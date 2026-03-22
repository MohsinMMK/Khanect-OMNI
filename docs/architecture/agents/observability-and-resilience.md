# Observability and Resilience

## Purpose

The agent platform must be observable enough to debug safety, latency, tenant-isolation, and provider failures, and resilient enough to degrade safely when external dependencies fail.

## Status

- `Implemented`: agent-specific Prometheus metrics (`observability/agent/metrics.go`), agent alerts (`observability/agent/alerts.go`), structured logging (`observability/agent/logging.go`), circuit breakers for STT/TTS (`agent/circuit_breaker.go` using `gobreaker`), Sentry integration with PII sanitization (`agent/sentry.go`), LLM usage tracking (`agent/pricing.go`), LiveKit-specific metrics (room joins, disconnects, reconnects, audio publish failures, active room tracking)
- `Target`: Exotel delivery telemetry for SMS/WhatsApp transfer monitoring

## Metrics

The architecture defines operational metrics for both normal flow and exceptional flow. Important examples include:

- `khanect_agent_escalations_total` with labels such as reason, source agent, and target
- `khanect_agent_p0_triggers_total` with labels such as matched keyword and tenant hash
- `khanect_agent_escalation_transfer_seconds` as a channel-labeled histogram
- request count, error rate, and latency metrics by agent and channel
- safety trigger counters for blocked or ambiguous input
- notification delivery counters and latency histograms for SMS, WhatsApp, and voice transfer work

## Alerts

The platform should alert on:
- sustained increase in agent failures or safety triggers
- P95 latency budget violations
- provider outages or circuit-open conditions
- stuck or failing notification delivery
- abnormal escalation spikes or emergency-event spikes

## Logging and tracing

Logs must be structured JSON with correlation IDs. Tenant and user identifiers should be hashed in logs, metrics, and Sentry. No raw conversation text, billing values, or clinical data should appear in standard logs.

## Delivery dependencies

Notification and transfer delivery are part of resilience design, not just user experience. The architecture assumes Exotel-backed SMS, WhatsApp, and SIP transfer support, template registration for regulated messaging, and queue-backed retries through the jobs adapter.

## Fallback and degraded modes

- `AI_PROVIDER_MODE=mock` gives deterministic responses for testing and provider outages.
- `AI_PROVIDER_MODE=shadow` allows side-by-side evaluation without serving the candidate result.
- Provider-specific failures should trigger retries inside budget, then bounded fallback or escalation.
- Emergency handling must keep working even when normal LLM providers are down.

## Scaling and performance

| Component | Strategy | Session affinity |
|----------|----------|------------------|
| Orchestrator HTTP | stateless horizontal scale | not required |
| Voice gateway | horizontal scale with sticky sessions | required |
| Sub-agents | stateless per call | not required |
| Adapters | stateless with connection pooling | not required |

Latency targets:
- JWT validation under 10 ms
- OpenFGA check under 50 ms
- intent classification under 200 ms
- sub-agent LLM call under 3 s
- adapter DB call under 100 ms
- response aggregation under 20 ms
- text request P95 under 3.5 s
- voice turn P95 under 5 s

## Pooling and caching

The architecture expects bounded database pooling and selective caching:
- JWKS cache: 1 hour
- OpenFGA decision cache: 30 seconds
- doctor schedule cache: 5 minutes
- tenant config cache: 10 minutes
- LLM responses: never cached
