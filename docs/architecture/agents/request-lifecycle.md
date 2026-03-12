# Request Lifecycle

## Standard flow

The orchestrator request path follows a fixed sequence:

| Step | Action | Owner | Notes |
|------|--------|-------|-------|
| 1 | Request arrives at `/api/ai/*` | `agent/api.go` | Auth and tenant context are resolved first |
| 2 | Input safety screening | `agent/safety.go` | Harmful or invalid input can stop the flow early |
| 3 | Intent classification | `agent/triage.go` | Determines the sub-agent or sequence needed |
| 4 | Dispatch | `agent/query.go` | Routes to triage, booking, clinical, billing, or compliance |
| 5 | Domain work | `*_adapter.go` | Adapter invokes backend services with tenant context |
| 6 | Aggregation | `agent/query.go` | Results are combined and filtered |
| 7 | Delivery | `agent/api.go` | Response is returned as REST or stream |

## Multi-agent sequencing

The orchestrator can invoke multiple agents in one interaction. A common case is triage followed by booking:

1. Triage returns urgency and department.
2. The orchestrator carries that context forward.
3. Booking uses the context to query suitable slots and confirm an appointment.
4. The user receives one coherent answer rather than separate agent outputs.

## Conversation context management

Each session maintains a bounded context window managed by the orchestrator.

| Parameter | Voice | Chat |
|----------|------|------|
| Max retained turns | 20 | 50 |
| Max total tokens | 4,096 | 8,192 |
| Summarization trigger | 80% of token budget | 80% of token budget |

When the context buffer gets too large, older turns are summarized by a fast model and replaced with a condensed context block. The newest turns remain verbatim.

Critical state must never be summarized away:
- `tenant_id`
- `patient_id`
- `session_language`
- `active_booking_intent`
- `triage_result`
- `confirmed_appointment_id`

## Session state

The architecture expects request-scoped and session-scoped state to persist the facts required for safe continuation. Important fields include session identifier, tenant identifier, user identifier, channel, language, booking intent state, triage state, confirmation state, and timestamps for cleanup or timeout handling.

## Async side effects

Not every outcome is returned synchronously. After successful booking or escalation, the orchestrator can enqueue downstream work through the jobs adapter for SMS, WhatsApp, ticket creation, alerting, or cleanup tasks.

## Error flow

The user should see safe, bounded errors. Internal stack traces, raw provider failures, or database details must not cross the boundary. The orchestrator decides whether to retry, fall back, escalate, or return a safe failure message.
