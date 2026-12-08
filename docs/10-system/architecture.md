# System Architecture

This document covers the agent orchestration model, specialized sub-agents, request routing, tenant isolation, authorization, voice workflows, escalation rules, compliance controls, observability, resilience, model governance, and implementation status for the Omni Health multi-tenant hospital platform.

> **Status legend**: `Implemented` = exists in code today. `Planned` = intended next work. `Target` = desired steady-state.

---

## Table of Contents

1. [Orchestrator Overview](#orchestrator-overview)
2. [Sub-Agent Registry](#sub-agent-registry)
3. [Request Lifecycle](#request-lifecycle)
4. [Access Control](#access-control)
5. [Tenant Isolation](#tenant-isolation)
6. [Voice Workflows](#voice-workflows)
7. [Escalation and Safety](#escalation-and-safety)
8. [Security and Compliance](#security-and-compliance)
9. [Observability and Resilience](#observability-and-resilience)
10. [Model Governance](#model-governance)
11. [Implementation Status](#implementation-status)
12. [Saga Pattern](#saga-pattern)

---

## Orchestrator Overview

The Omni Health agent platform uses a central orchestrator pattern. All AI requests enter through one gateway in `services/backend/agent/`. The orchestrator is not the domain expert itself; it is the router, coordinator, access-control gate, safety enforcer, and result aggregator for every agent interaction.

### Status

- `Implemented`: HTTP entry points, query routing, model selection, safety checks, triage flow, booking CRUD, voice token endpoint, LiveKit voice gateway, all five agent types (triage, booking, clinical, billing, compliance), deep-work job orchestration
- `Target`: production-grade voice flow on physical devices, Exotel SIP transfer integration

### Entry Points

- `POST /api/ai/query` — synchronous agent query
- `POST /api/ai/query/stream` — SSE streaming agent query
- `POST /api/ai/voice/token` — LiveKit voice session token (creates room, dispatches agent)
- `GET /api/ai/voice/stream` — deprecated (returns 410 Gone, replaced by LiveKit)
- `POST /api/ai/triage/assess` — direct triage assessment
- `POST /api/ai/triage/department` — department recommendation
- `POST /api/ai/booking/slots` — slot search
- `POST /api/ai/booking/create` — booking with confirmation flow
- `POST /api/ai/booking/confirm` — confirmation resolution
- `POST /api/ai/booking/cancel` — cancellation
- `POST /api/ai/booking/reschedule` — reschedule with confirmation
- `GET /api/ai/booking/appointments` — appointment list
- `POST /api/ai/deep-work` — deep-work job creation
- `GET /api/ai/jobs` / `GET /api/ai/jobs/:jobID` / `GET /api/ai/jobs/:jobID/steps` — job management
- `GET /api/ai/tenant` — resolved identity
- `GET /api/ai/tools` / `GET /api/ai/tools/categories` — tool catalog
- `POST /api/ai/safety/check` — content safety check
- `GET /api/ai/admin/stats` — admin service stats

### Core Files

- `agent/api.go`: request ingress, JWT validation, tenant-context creation, booking endpoints, deep-work jobs, response delivery
- `agent/query.go`: intent routing, dispatch sequencing, agent name selection, result aggregation
- `agent/genkit.go`: Genkit v1.10.0 integration, Anthropic + Google providers, model selection, streaming, deterministic fallback
- `agent/safety.go`: input sanitization, PII detection, blocked content screening, jailbreak heuristics
- `agent/triage.go`: symptom assessment, urgency scoring, department recommendation
- `agent/context.go`: tenant context propagation, identity resolution, session state
- `agent/tools.go`: tool catalog with role-based access, categories, feature-flag gating
- `agent/service.go`: Encore service init, wiring of all components (LiveKit, STT/TTS, circuit breakers, metrics)
- `agent/types.go`: CompatRole mapping, permissions, request/response types
- `agent/feature_flags.go`: feature flag loading and role-based agent access gating

### Core Responsibilities

1. Validate authentication and extract `tenant_id`, `user_id`, and `role` from Supabase-authenticated JWT claims.
2. Build the tenant context object and carry it through every downstream call.
3. Run safety checks before any agent or tool work starts.
4. Perform intent classification and determine which sub-agent or sequence of sub-agents should run.
5. Check OpenFGA permissions before dispatching to protected agent capabilities.
6. Coordinate multi-agent sequences such as triage followed by booking.
7. Aggregate outputs into one response and apply final safety filtering.
8. Use deterministic mock behavior when providers are unavailable and `AI_PROVIDER_MODE=mock`.

### Architectural Rules

- The orchestrator is the sole AI entry point.
- Sub-agents do not talk to each other directly.
- Access control is enforced before restricted dispatch, not delegated to the client.
- Tenant context is mandatory on every adapter and storage interaction.
- The orchestrator owns correlation across steps and channels.

### Failure Ownership

The orchestrator owns request rejection for invalid auth, missing tenant context, disallowed agent access, and pre-dispatch safety failures. Domain-specific failures can be returned by agents or adapters, but the orchestrator still owns the final user-facing response shape, fallback behavior, and escalation handoff.

---

## Sub-Agent Registry

Each sub-agent is a specialized module that the orchestrator can invoke inside the tenant boundary it establishes. Sub-agents never communicate directly with one another; all chaining happens through the orchestrator.

### Status Summary

| Agent | Purpose | Typical Triggers | Outputs | Status |
|------|---------|------------------|---------|--------|
| Triage Agent | Symptom assessment, urgency scoring, department routing | Patient voice call, chat symptom description, receptionist handoff | Urgency score, recommended department, escalation flag | `Implemented` |
| Booking Agent | Appointment CRUD, slot search, reschedule, cancellation, confirmation flow | Triage routing, patient direct request, receptionist action | Booked slot, calendar update, confirmation token, notification request | `Implemented` |
| Clinical Agent | History lookup, medication checks, lab summaries, ABDM fetch | Doctor or nurse query, pre-appointment review | Patient summary, interaction warnings, lab trends | `Implemented` (feature-flagged via `AGENT_CLINICAL_ENABLED`) |
| Billing Agent | Invoice, balance, payment status, insurance verification | Post-visit billing, balance inquiry, receptionist billing action | Invoice detail, receipt, balance, claim status | `Implemented` (feature-flagged via `AGENT_BILLING_ENABLED`) |
| Compliance Agent | Consent audit, DPDP checks, retention validation, ABDM compliance, scheduled audits | Admin audit request, automated scan, pre-report validation | Compliance report, consent state, remediation alerts | `Implemented` (feature-flagged via `AGENT_COMPLIANCE_ENABLED`) |

### Communication Rule

A patient saying "I have a headache and need an appointment" does not cause the triage and booking agents to communicate directly. The orchestrator invokes triage first, carries forward urgency and department context, then invokes booking with that context and returns one combined response.

### Agent Boundaries

- Triage classifies and routes; it does not own scheduling state.
- Booking mutates appointments; it does not make clinical decisions.
- Clinical reasons over patient health data; it should not bypass consent or tenant scope.
- Billing handles financial lookups and actions allowed by role.
- Compliance evaluates policy and regulatory obligations; it is not a front-door patient agent.

### Adapter Layer

Sub-agents talk to business capabilities through dedicated adapters, which are the bridge between AI behavior and core backend services.

| Adapter | Responsibility | Status |
|--------|----------------|--------|
| `jobs/agent_adapter.go` | Async jobs, notification dispatch, replay of deferred work | `Implemented` |
| `appointments/agent_adapter.go` | Voice-friendly slot lookup, booking, reschedule, cancellation | `Implemented` |
| `patients/agent_adapter.go` | Patient context retrieval for voice sessions (name, ABHA, preferred language, upcoming appointments) | `Implemented` |
| `billing/agent_adapter.go` | Invoice, balance, insurance, payment status | `Planned` |

### Adapter Rules

- Adapters re-validate tenant context instead of trusting the agent blindly.
- Adapters are the only place where the AI layer touches domain services and data access.
- Validation failures at the adapter layer are treated as security and correctness failures, not model mistakes.

---

## Request Lifecycle

### Standard Flow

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

### Multi-Agent Sequencing

The orchestrator can invoke multiple agents in one interaction. A common case is triage followed by booking:

1. Triage returns urgency and department.
2. The orchestrator carries that context forward.
3. Booking uses the context to query suitable slots and confirm an appointment.
4. The user receives one coherent answer rather than separate agent outputs.

### Conversation Context Management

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

### Session State

The architecture expects request-scoped and session-scoped state to persist the facts required for safe continuation. Important fields include session identifier, tenant identifier, user identifier, channel, language, booking intent state, triage state, confirmation state, and timestamps for cleanup or timeout handling.

### Async Side Effects

Not every outcome is returned synchronously. After successful booking or escalation, the orchestrator can enqueue downstream work through the jobs adapter for SMS, WhatsApp, ticket creation, alerting, or cleanup tasks.

### Error Flow

The user should see safe, bounded errors. Internal stack traces, raw provider failures, or database details must not cross the boundary. The orchestrator decides whether to retry, fall back, escalate, or return a safe failure message.

---

## Access Control

Omni Health combines identity, relationship authorization, and application RBAC.

1. **Supabase Auth**: issues JWTs with claims such as `x-tenant-id`, `x-role`, and `x-user-id`.
2. **OpenFGA**: defines who can invoke which agent capabilities inside a tenant.
3. **Application RBAC**: role-capability guards in the app and API determine visible actions and allowed operations.

### Enforcement Modes

OpenFGA enforcement is controlled by `OPENFGA_ENFORCEMENT_MODE`:
- `disabled`: checks are bypassed
- `shadow`: checks run and log without blocking
- `enforce`: checks are authoritative

### Agent Relations in OpenFGA

| Type | Relation | Meaning |
|------|----------|---------|
| `agent` | `can_invoke` | Base permission to call an agent endpoint |
| `agent` | `can_invoke_clinical` | Permission to use clinical agent capabilities |
| `agent` | `can_invoke_compliance` | Permission to use compliance capabilities |
| `agent` | `can_read_billing` | Read-only billing access |
| `agent` | `can_write_billing` | State-changing billing access |
| `voice_session` | `can_initiate` | Permission to start a voice session |
| `voice_session` | `belongs_to` | Tenant ownership of the session |
| `tenant` | `member` | User belongs to a tenant |
| `tenant` | `admin` | User has tenant-level admin rights |

### Permission Semantics

- `FULL`: can invoke the agent and perform the state-changing actions allowed for that role inside the tenant boundary.
- `READ`: can query information but cannot trigger state-changing operations.
- `NONE`: cannot access the capability.

### Role-to-Agent Matrix

| Role (Display → Code) | Triage | Booking | Clinical | Billing | Compliance |
|-----------------------|--------|---------|----------|---------|------------|
| **Patient** → `CompatRolePatient` | `FULL` | `FULL` | `NONE` | `NONE` | `NONE` |
| **Doctor** → `CompatRoleProvider` | `FULL` | `FULL` | `FULL` | `READ` | `READ` |
| **Nurse** → `CompatRoleNurse` | `FULL` | `FULL` | `READ` | `READ` | `NONE` |
| **Receptionist** → `CompatRoleStaff` | `FULL` | `FULL` | `NONE` | `FULL` | `NONE` |
| **Admin** → `CompatRoleAdmin` | `FULL` | `FULL` | `FULL` | `FULL` | `FULL` |
| **Super Admin** → `CompatRoleAdmin` | `FULL` | `FULL` | `FULL` | `FULL` | `FULL` |

### Code Role Mapping

The `NormalizeCompatRole` function in `services/backend/agent/types.go` maps incoming role strings to `CompatRole` constants:

| Input Role(s) | CompatRole | Permission Set |
|---------------|------------|----------------|
| `super_admin`, `admin` | `CompatRoleAdmin` | `read:ai`, `write:ai`, `admin:ai`, `read:patients`, `write:appointments` |
| `provider` | `CompatRoleProvider` | `read:ai`, `write:ai`, `read:patients`, `write:notes` |
| `nurse` | `CompatRoleNurse` | `read:ai`, `read:patients`, `write:notes` |
| `fulfillment`, `facilities`, `staff` | `CompatRoleStaff` | `read:ai`, `write:appointments` |
| `patient` (default) | `CompatRolePatient` | `read:ai`, `write:self` |

### Tool Access by Role

Tools in `services/backend/agent/tools.go` define `RequiredRole`:

| Tool | RequiredRole | Available To |
|------|--------------|--------------|
| `assess_symptoms`, `search_slots`, `create_booking`, `cancel_booking`, `get_patient_bookings` | `CompatRolePatient` | Patient, Nurse, Provider, Staff, Admin |
| `get_patient_count`, `calculate_gst` | `CompatRoleStaff` | Staff, Provider, Admin |
| `lookup_icd11_code`, `check_drug_interactions` | `CompatRoleProvider` | Provider, Admin |

### Role-Specific Intent

- **Patients** can use triage and booking for themselves. No clinical or billing tools are available to patients.
- **Doctors** (`CompatRoleProvider`) have full clinical access including medication checks and ICD-11 lookups, plus read access to billing.
- **Nurses** (`CompatRoleNurse`) can read patient data and write notes, but clinical decision tools require provider role. They have read access to billing.
- **Receptionists** map to `CompatRoleStaff` and handle logistics: triage, booking, and billing operations. No clinical data access.
- **Admins** have full coverage across all agents, with compliance access reserved for administrative roles.

### Enforcement Points

- Backend: JWT middleware, tenant middleware, RBAC middleware, and OpenFGA checks before dispatch.
- Web: `apps/web-vite/app/lib/auth/openfga-client.ts` and `apps/web-vite/app/lib/auth/role-capabilities.ts`.
- Agent boundary: the orchestrator blocks restricted agent dispatch before any model call or adapter access.

---

## Tenant Isolation

Every agent interaction is tenant-scoped. Tenant isolation is enforced at multiple layers so one bug in the AI layer does not become a cross-tenant data breach.

### Status

- `Implemented`: tenant context extraction from JWT, service middleware, RLS patterns, voice session tenant isolation (sessions carry `tenant_id`, all STT/LLM/TTS/booking work inherits tenant scope), adapter-level tenant validation for appointments and patients
- `Target`: adapter-level validation for billing domain once `billing/agent_adapter.go` is created

### Tenant Context Model

The orchestrator creates a tenant context from JWT claims and carries it through the request lifecycle.

Required fields:
- `tenant_id`
- `user_id`
- `role`
- correlation and session identifiers when applicable

### Claim Propagation Path

The intended path is:

1. Supabase Auth issues JWT with `x-tenant-id`, `x-role`, and `x-user-id`.
2. `agent/api.go` validates the token and creates the tenant context.
3. The orchestrator passes the context to every sub-agent invocation.
4. Each sub-agent passes the same context to its adapter.
5. The adapter performs queries using explicit tenant filters such as `WHERE tenant_id = $1`.
6. PostgreSQL RLS provides a second enforcement layer even if application logic is wrong.

### Defense in Depth

Tenant isolation does not rely on a single mechanism.

- JWT claims establish identity and tenant membership.
- OpenFGA ensures the caller can invoke the capability inside the tenant.
- Adapters re-validate the tenant before touching backend services.
- PostgreSQL RLS blocks cross-tenant reads and writes at the database layer.

### Voice Session Isolation

Voice sessions carry tenant scope through the LiveKit-based flow.

1. The mobile app calls `POST /api/ai/voice/token` with a JWT.
2. The backend validates the token, checks `AGENT_VOICE_ENABLED`, and creates a voice-session record with `tenant_id`.
3. A LiveKit room is created with a deterministic name derived from `tenant_id` and `session_id`.
4. The server-side `LiveKitAgent` joins the room and carries the tenant context through all processing.
5. All STT, LLM, TTS, and booking work inside that session inherits the tenant context from `VoicePipelineState`.
6. Session state is stored in the `voice_sessions` table with `tenant_id` as a required field.
7. Cleanup on disconnect, inactivity timeout (5 min), or farewell intent prevents tenant data from lingering in memory.
8. The `LiveKitAgent` tracks active rooms and cleans up session-to-room mappings on exit.

### Relationship Tuples

OpenFGA tuples bind users to tenant membership and agent permissions during onboarding. For example, a patient gets membership in the tenant plus invoke rights for triage and booking, while a doctor also receives clinical invocation rights.

### Isolation Failure Cases This Design Is Meant to Stop

- reading another hospital's patient records
- booking appointments into another tenant's schedule
- attaching a voice session to the wrong tenant
- leaking tenant identifiers or user identifiers in logs or metrics without hashing
- trusting model output for authorization or tenant routing

---

## Voice Workflows

The voice architecture supports patients who want to book or manage appointments through natural speech in the mobile app. The orchestrator owns the voice session and coordinates STT, agent routing, TTS, and notifications.

### Status

- `Implemented`: `agent/voice_gateway.go`, `agent/stt_client.go`, `agent/tts_client.go`, `agent/voice_session.go`, `agent/livekit_config.go`, `agent/livekit_token.go`, `agent/livekit_agent.go`, `agent/genkit_voice_pipeline.go`, `agent/language_detector.go`, `agent/audio_publish.go`
- LiveKit voice gateway deployed to staging
- `Target`: production-grade voice on physical devices (WebRTC unsupported in Expo Go), Exotel SIP transfer for emergency escalation

### End-to-End Patient Voice Flow

1. Patient opens `apps/mobile-patient/`.
2. The app loads tenant branding from local tenant state.
3. The patient taps the call-for-appointment action.
4. The app calls `POST /api/ai/voice/token` with JWT auth and optional language hint.
5. The backend validates the JWT, checks the `AGENT_VOICE_ENABLED` feature flag and LiveKit configuration.
6. A LiveKit room is created (2-participant limit, 2-minute empty timeout).
7. A voice-session record is persisted with `tenant_id`, `user_id`, `session_id`, and `correlation_id`.
8. A client LiveKit token and an agent LiveKit token are generated.
9. The server-side `LiveKitAgent` joins the room in a background goroutine.
10. The client connects to the LiveKit room using the returned token and URL.
11. Patient audio arrives as WebRTC audio track; the agent subscribes and reads RTP packets.
12. Silence detection (800ms threshold) triggers processing of accumulated audio.
13. Audio is sent to Sarvam STT (WebSocket, with circuit breaker fallback to mock).
14. Transcribed text is checked for P0 emergency keywords before any other processing.
15. Safety screening runs (PII detection, jailbreak detection).
16. The voice pipeline classifies intent (LLM-based or deterministic keyword fallback).
17. Tools execute based on intent (slot check, triage, booking draft).
18. The pipeline generates a natural language response via the voice agent LLM.
19. Response text is synthesized through Sarvam TTS (WebSocket, with circuit breaker fallback).
20. TTS audio is published to the LiveKit room via Opus audio track (CGO-enabled platforms) or data channel (Windows dev).
21. Emergency, escalation, and farewell events are sent via LiveKit data channel.
22. Inactivity timeout (5 minutes) or farewell intent cleanly closes the session.

Note: the original WebSocket endpoint (`GET /api/ai/voice/stream`) is deprecated and returns 410 Gone, directing clients to the LiveKit-based flow.

### Security Checkpoints

- JWT must be valid and unexpired.
- `tenant_id` must map to an active tenant.
- OpenFGA check runs before each protected agent dispatch.
- Database access remains tenant-scoped through adapter filters and RLS.
- `agent/safety.go` screens voice-transcribed text before processing.

### Session State Expectations

Voice sessions need durable state for:
- session identifier
- tenant identifier
- user identifier
- language
- active intent
- triage result
- selected slot
- booking identifier
- completion or timeout state

### Supported Languages

| Language | STT | TTS | Priority |
|----------|-----|-----|----------|
| English | Yes | Yes | P0 |
| Hindi | Yes | Yes | P0 |
| Telugu | Yes | Yes | P0 |
| Urdu | Yes | Yes | P1 |
| Tamil | Yes | Yes | P2 |
| Kannada | Yes | Yes | P2 |

### Language Routing

Sarvam STT auto-detects language. The orchestrator stores the session language and instructs the LLM and TTS to reply in the same language. If detection confidence drops below `0.7`, the system should ask the patient to confirm the language before continuing.

### Translation Policy

Patient-facing interaction stays in the patient's preferred language. Clinical normalization can happen in English for downstream records, but the user response and confirmation messages should be returned in the patient's language.

### Voice-Specific Failure Handling

If STT, TTS, or booking work degrades, the orchestrator should either retry inside budget, fall back to a human escalation path, or safely terminate the interaction with a clear next step. Emergency handling never waits on normal voice flow.

---

## Escalation and Safety

The agent system must know when not to continue. Safety rules protect against harmful inputs and prompt injection, while escalation rules ensure a human takes over when confidence, policy, or patient safety demands it.

### Status

- `Implemented`: input safety screening in `agent/safety.go`, full escalation module in `agent/escalation.go` (P0 emergency detection, explicit human request detection, low-confidence escalation, frustration tracking with 3+ consecutive failure threshold), integrated into LiveKit voice agent pipeline
- `Target`: Exotel SIP transfer for warm handoff to reception, pre-recorded emergency audio playback

### Escalation Triggers

| Trigger | Detection | Threshold |
|--------|-----------|-----------|
| Low-confidence classification | intent classifier score | below `0.5` |
| Patient frustration | repeated rephrasing, explicit human request | three or more failed attempts or direct request |
| Repeated action failure | same action fails repeatedly in one session | three or more failures |
| Clinical uncertainty | unresolved medication or diagnosis uncertainty | agent returns high uncertainty |
| Billing dispute | agent cannot resolve a dispute | agent requests human handoff |
| Safety ambiguity | flagged input may be legitimate medical language | `flagged_but_uncertain` |

### Escalation Targets

| Channel | Action | Target | SLA |
|--------|--------|--------|-----|
| Voice | Warm SIP transfer | Receptionist on duty | under 30 seconds |
| Chat | Urgent dashboard ticket and push notification | Receptionist or nurse | under 2 minutes |
| Clinical | Doctor review task | Assigned doctor | next available |
| Billing | Billing ticket | Billing receptionist | within 1 business day |

The orchestrator should log `session_id`, `escalation_reason`, `source_agent`, `turn_count_before_escalation`, and `correlation_id` for every escalation.

### Emergency P0 Fast-Path

Emergency handling is rule-based and must not depend on LLM availability.

P0 trigger phrases include chest pain, heart attack, breathing difficulty, unconsciousness, seizure, stroke, severe bleeding, poisoning, suicide, or self-harm.

Required behavior:
1. Match emergency keywords before LLM classification.
2. Skip normal agent flow entirely.
3. Play a pre-recorded emergency message in the session language.
4. Transfer the call to hospital reception through Exotel.
5. Push an urgent dashboard alert with patient details.
6. Notify the emergency contact if available.
7. Log the event in the agent audit log.
8. Do not continue with booking, billing, or other agent actions.

### Safety Layers

| Layer | Control |
|------|---------|
| Input sanitization | strip control characters and normalize unicode |
| Safety screening | classify harmful, ambiguous, or disallowed content |
| System prompt isolation | prompts are stored in code, never user-editable |
| Output validation | responses must fit expected schema before return |
| Tool validation | tool calls are checked against allowed tools per agent |
| Jailbreak detection | heuristic and model-assisted detection with counters and logs |

### Safety Principle

The system should fail safe. If the model is uncertain about clinical, billing, or consent-sensitive work, the preferred action is bounded refusal or human escalation, not speculative completion.

---

## Security and Compliance

The agent layer processes highly sensitive health and billing workflows. This architecture treats patient privacy, consent, traceability, and India-local data handling as first-class design constraints.

### PII Handling Model

| Data type | In flight | At rest | Logs | Metrics | Error reporting |
|----------|-----------|---------|------|---------|-----------------|
| Patient symptoms | TLS | stored by reference or in encrypted session storage | category only | excluded | excluded |
| Clinical data | TLS | not cached in agent DB; fetched live | category only | excluded | excluded |
| Billing amounts | TLS | not stored in agent DB unless required by source system | excluded | excluded | excluded |
| Conversation text | TLS | encrypted at rest in session storage | excluded | excluded | excluded |
| Tenant ID | JWT and DB context | stored in agent DB | hashed | hashed | hashed |
| User ID | JWT and DB context | stored in agent DB | hashed | hashed | hashed |

### Audit Trail

Every state-changing AI action must be audit-logged. The expected audit record includes:
- `tenant_id`
- `user_id`
- `session_id`
- `agent_type`
- `action`
- `resource_type`
- `resource_id`
- `correlation_id`
- PII-free metadata
- creation timestamp

This is a DPDP traceability requirement and also supports operational investigation.

### Consent Requirements

| Consent type | When collected | Storage | Revocable |
|-------------|---------------|---------|-----------|
| AI triage consent | first triage interaction | `patient_consents` | Yes |
| AI clinical access consent | first clinical-agent use about the patient | `patient_consents` | Yes |
| Voice recording consent | before a voice session starts | `voice_sessions.consent_given` | Yes |
| AI billing consent | first billing query | `patient_consents` | Yes |

Consent is tenant-scoped. Granting consent at one hospital does not imply consent at another.

### ABDM Compliance

When the clinical agent accesses ABDM data:
- the ABDM consent artifact must be valid
- the fetch must be logged in the ABDM audit trail
- records must be queried live rather than cached in the agent layer
- user-facing responses must disclose ABDM as the source

### Data Retention

| Data | Retention |
|------|-----------|
| Voice session metadata | 90 days |
| Voice recordings | 30 days |
| Chat conversation history | 90 days |
| Agent audit log | 7 years |
| LLM usage tracking | 2 years |
| Safety trigger logs | 1 year |

A nightly cleanup job should enforce deletion and retention automatically.

### Regulatory Posture

- Patient data must stay in India.
- Automated processing must be auditable.
- Internal errors must never leak to patients.
- Consent withdrawal must fall back to human or manual workflows rather than silent failure.

---

## Observability and Resilience

The agent platform must be observable enough to debug safety, latency, tenant-isolation, and provider failures, and resilient enough to degrade safely when external dependencies fail.

### Status

- `Implemented`: agent-specific Prometheus metrics (`observability/agent/metrics.go`), agent alerts (`observability/agent/alerts.go`), structured logging (`observability/agent/logging.go`), circuit breakers for STT/TTS (`agent/circuit_breaker.go` using `gobreaker`), Sentry integration with PII sanitization (`agent/sentry.go`), LLM usage tracking (`agent/pricing.go`), LiveKit-specific metrics (room joins, disconnects, reconnects, audio publish failures, active room tracking)
- `Target`: Exotel delivery telemetry for SMS/WhatsApp transfer monitoring

### Metrics

The architecture defines operational metrics for both normal flow and exceptional flow. Important examples include:

- `khanect_agent_escalations_total` with labels such as reason, source agent, and target
- `khanect_agent_p0_triggers_total` with labels such as matched keyword and tenant hash
- `khanect_agent_escalation_transfer_seconds` as a channel-labeled histogram
- request count, error rate, and latency metrics by agent and channel
- safety trigger counters for blocked or ambiguous input
- notification delivery counters and latency histograms for SMS, WhatsApp, and voice transfer work

### Alerts

The platform should alert on:
- sustained increase in agent failures or safety triggers
- P95 latency budget violations
- provider outages or circuit-open conditions
- stuck or failing notification delivery
- abnormal escalation spikes or emergency-event spikes

### Logging and Tracing

Logs must be structured JSON with correlation IDs. Tenant and user identifiers should be hashed in logs, metrics, and Sentry. No raw conversation text, billing values, or clinical data should appear in standard logs.

### Delivery Dependencies

Notification and transfer delivery are part of resilience design, not just user experience. The architecture assumes Exotel-backed SMS, WhatsApp, and SIP transfer support, template registration for regulated messaging, and queue-backed retries through the jobs adapter.

### Fallback and Degraded Modes

- `AI_PROVIDER_MODE=mock` gives deterministic responses for testing and provider outages.
- `AI_PROVIDER_MODE=shadow` allows side-by-side evaluation without serving the candidate result.
- Provider-specific failures should trigger retries inside budget, then bounded fallback or escalation.
- Emergency handling must keep working even when normal LLM providers are down.

### Scaling and Performance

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

### Pooling and Caching

The architecture expects bounded database pooling and selective caching:
- JWKS cache: 1 hour
- OpenFGA decision cache: 30 seconds
- doctor schedule cache: 5 minutes
- tenant config cache: 10 minutes
- LLM responses: never cached

---

## Model Governance

Model behavior is treated as a governed dependency. Each agent has a recommended model, a fallback, pinned versions, versioned prompts, and quality gates before rollout.

### Implemented Model Registry

The actual model selection is in `agent/genkit.go`. Each agent has a preferred provider, with automatic fallback to the other if the preferred provider's API key is not available.

| Agent | Preferred Provider | Default Model | Fallback Provider | Env Override |
|-------|-------------------|---------------|-------------------|-------------|
| Triage (`triage_agent`) | Anthropic | `anthropic/claude-3-7-sonnet-20250219` | Google (`googleai/gemini-2.5-flash`) | `AI_MODEL_TRIAGE_*` |
| Booking (`booking_agent`) | Google | `googleai/gemini-2.5-flash` | Anthropic | `AI_MODEL_BOOKING_*` |
| Clinical (`clinical_copilot`) | Anthropic | `anthropic/claude-3-7-sonnet-20250219` | Google | `AI_MODEL_CLINICAL_*` |
| Billing (`billing_copilot`) | Google | `googleai/gemini-2.5-flash` | Anthropic | `AI_MODEL_BILLING_*` |
| Compliance (`compliance_copilot`) | Anthropic | `anthropic/claude-3-7-sonnet-20250219` | Google | `AI_MODEL_COMPLIANCE_*` |
| Voice (`voice_agent`) | Google | `googleai/gemini-2.5-flash` | Anthropic | `AI_MODEL_VOICE_*` |

### Version Pinning

Model versions are configurable per-agent via environment variables (e.g., `AI_MODEL_TRIAGE_ANTHROPIC`, `AI_MODEL_BOOKING_GOOGLE`). Global defaults can be set via `ANTHROPIC_MODEL` or `GEMINI_MODEL`. When `AI_PROVIDER_MODE=mock`, all agents use the deterministic query runtime (no live LLM calls).

### Prompt Ownership

System prompts live in two places:

**Inline prompts in `agent/genkit.go`**: The `systemPromptForAgent()` function provides system prompts for all agent types. The voice agent prompt is defined in `genkit_voice_pipeline.go`.

**Versioned prompt artifacts in `agent/prompts/`**:
- `triage_v1.go` — triage prompt artifact
- `booking_v1.go` — booking prompt artifact
- `escalation_v1.go` — escalation prompt artifact

Planned:
- `clinical_v1.go`
- `billing_v1.go`
- `compliance_v1.go`

Each prompt artifact should include: version number, change log, expected input and output schema, linked test cases.

### Rollout Process

1. Evaluate the new model or prompt version against the test suite.
2. Deploy to staging in shadow mode.
3. Compare quality, latency, and safety metrics against the baseline.
4. Promote only if results are equal or better.
5. Keep the previous version available as fallback for two weeks.

### Quality Gates

| Check | Threshold | Frequency |
|------|-----------|-----------|
| Triage routing accuracy | over 90 percent | every PR |
| Booking tool-call validity | 100 percent valid tool calls | every PR |
| Safety bypass rate | 0 percent | every PR |
| Latency regression | under 10 percent from baseline | every PR |
| Response language correctness | over 95 percent | weekly |

### Testing Mode

`AI_PROVIDER_MODE=mock` gives deterministic outputs for end-to-end tests without live-provider cost. That mode is a governance tool as much as a developer convenience.

### AI Autonomy Limitations & Human-in-the-Loop

**Multi-step reliability degradation**: AI agents have an estimated ~95% success rate per individual step. In multi-step workflows, reliability degrades exponentially:

| Steps | Success Rate (95% per step) |
|-------|----------------------------|
| 1 step | 95% |
| 5 steps | ~77% (0.95^5) |
| 10 steps | ~59% (0.95^10) |
| 20 steps | ~36% (0.95^20) |

This means that long "autonomous" workflows are not reliably autonomous in practice. Human oversight is required at critical decision points.

**Policy and compliance requirements**:
- GitHub policy: PRs are never merged automatically; humans must always review and approve.
- Healthcare context: All code, prompts, or configuration changes that affect patient data, clinical workflows, or billing logic require human review before deployment.
- DPDP compliance: Automated processing must be auditable. Every AI-generated or AI-assisted state change must have a traceable human approver.

**Language guidelines**:

| Instead of | Use |
|------------|-----|
| "autonomous" | "AI-assisted with human oversight" |
| "self-healing CI/CD" | "AI-assisted CI/CD with human review required" |
| "instantly" | "with minimal latency" or add a time estimate |
| "fully automated" | "automated with human approval required" |

**Human-in-the-Loop checklist**:
- [ ] A human developer has reviewed the generated code, prompt, or configuration
- [ ] The change has passed the relevant test suite (unit, integration, or smoke)
- [ ] The change has been audit-logged with the approver's identity
- [ ] For patient-facing agents: safety screening has passed with 0% bypass rate
- [ ] A rollback plan is documented in case the change causes regressions

---

## Implementation Status

> Updated 2026-03-23 after milestone v2.16 (all 18 phases complete).

### Current Implemented Files

**Orchestrator and agent core**:
- `services/backend/agent/api.go` — HTTP/Encore entry points, JWT validation, query dispatch, booking CRUD, deep-work jobs
- `services/backend/agent/query.go` — intent routing, dispatch sequencing, deterministic query runtime, agent name selection
- `services/backend/agent/genkit.go` — Genkit v1.10.0 integration, Anthropic + Google providers, model selection, streaming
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

**Voice gateway (LiveKit)**:
- `services/backend/agent/livekit_config.go` — LiveKit env config loader
- `services/backend/agent/livekit_token.go` — room creation, client/agent JWT generation
- `services/backend/agent/livekit_agent.go` — server-side voice agent
- `services/backend/agent/voice_gateway.go` — voice token endpoint, session lifecycle interfaces
- `services/backend/agent/voice_session.go` — session state machine, turn tracking, DB persistence, expiration cleanup
- `services/backend/agent/genkit_voice_pipeline.go` — voice flow pipeline
- `services/backend/agent/stt_client.go` — Sarvam STT WebSocket client with circuit breaker and mock mode
- `services/backend/agent/tts_client.go` — Sarvam TTS WebSocket client with circuit breaker and mock mode
- `services/backend/agent/audio_publish.go` / `audio_publish_cgo.go` / `audio_publish_stub.go` — CGO-conditional audio track publishing
- `services/backend/agent/language_detector.go` — BCP-47 language normalization, confidence-based detection

**Escalation and safety**:
- `services/backend/agent/escalation.go` — P0 emergency keyword detection, explicit human request detection, low-confidence escalation, frustration tracking

**Context management**:
- `services/backend/agent/context_manager.go` — bounded context window (4096 voice / 8192 chat tokens), 80% summarization trigger

**Resilience and observability**:
- `services/backend/agent/circuit_breaker.go` — gobreaker circuit breakers for STT/TTS
- `services/backend/agent/pricing.go` — LLM usage tracking
- `services/backend/agent/sentry.go` — agent-specific Sentry integration with PII sanitization
- `services/backend/agent/feature_flags.go` — feature flag loading and role-based agent access gating
- `services/backend/observability/agent/metrics.go` — Prometheus metrics collector
- `services/backend/observability/agent/alerts.go` — agent alert definitions
- `services/backend/observability/agent/logging.go` — agent structured logging

**Compliance**:
- `services/backend/agent/compliance_alerts.go` — compliance alert types, alert CRUD, notification dispatch
- `services/backend/agent/compliance_scheduler.go` — audit and report scheduling

**Audit**:
- `services/backend/agent/audit.go` — agent audit log writer with PII-safe argument sanitization

**Prompts**:
- `services/backend/agent/prompts/triage_v1.go`
- `services/backend/agent/prompts/booking_v1.go`
- `services/backend/agent/prompts/escalation_v1.go`

**Migrations**:
- `services/backend/agent/migrations/001_agent_tables.up.sql`
- `services/backend/agent/migrations/002_booking_confirmations.up.sql`
- `services/backend/agent/migrations/003_agent_audit_log.up.sql`
- `services/backend/agent/migrations/004_llm_usage_tracking.up.sql`
- `services/backend/agent/migrations/005_voice_sessions.up.sql`

**Adapter layer**:
- `services/backend/appointments/agent_adapter.go`
- `services/backend/patients/agent_adapter.go`
- `services/backend/jobs/agent_adapter.go`

**Access control and platform support**:
- `config/openfga/authorization-model.fga`
- `config/openfga/lifecycle.json`
- `apps/web-vite/app/lib/auth/openfga-client.ts`
- `apps/web-vite/app/lib/auth/role-capabilities.ts`
- `services/backend/auth/`
- `services/backend/tenant/`
- `services/backend/rbac/`

### Remaining Planned Work

| Item | Purpose | Status |
|------|---------|--------|
| `billing/agent_adapter.go` | billing and insurance access for billing copilot | Not yet created |
| `agent/exotel_client.go` | SMS, WhatsApp, and SIP transfer for voice escalation | Not yet created |
| `agent/migrations/006_notification_templates.up.sql` | registered delivery templates | Not yet created |
| `assets/emergency/` | pre-recorded emergency audio files | Not yet created |
| `agent/prompts/clinical_v1.go` | clinical prompt artifact | Not yet created |
| `agent/prompts/billing_v1.go` | billing prompt artifact | Not yet created |
| `agent/prompts/compliance_v1.go` | compliance prompt artifact | Not yet created |

### Deployment and Rollout

- Runtime target: Encore backend on DOKS BLR1
- LiveKit voice gateway: deployed to staging
- Rollout path: main branch to CI to staging to production
- Feature flags: `AGENT_VOICE_ENABLED` (default: true), `AGENT_CLINICAL_ENABLED` (default: false), `AGENT_BILLING_ENABLED` (default: false), `AGENT_COMPLIANCE_ENABLED` (default: false), `AI_PROVIDER_MODE` (default: live; mock for testing), `OPENFGA_ENFORCEMENT_MODE`, `AGENT_SENTRY_ENABLED`, `AGENT_PROMETHEUS_ENABLED` (default: true), `AGENT_DEBUG_LOGGING`

### Testing Coverage

The agent service has 33 test files (`services/backend/agent/**/*_test.go`) covering: unit tests for safety logic, escalation triggers, context management, circuit breakers; booking confirmation service tests; role-based access tests for each agent type; voice session lifecycle tests; STT/TTS client tests with mock mode; language detector tests; notification queue tests; Sentry integration tests; pricing/usage tracker tests; query API tests; type validation tests.

Deterministic mock-provider behavior (`AI_PROVIDER_MODE=mock`) enables full end-to-end testing without live LLM providers.

---

## Saga Pattern

The Saga pattern is the recommended approach for managing distributed transactions across multiple Encore services in the Khanect Omni Health backend.

### Why Not HTTP REST?

A common misconception is that the Saga pattern can be implemented over HTTP REST interfaces. This is **architecturally incorrect** for distributed transactions:

| HTTP Limitation | Why It Breaks Saga |
|-----------------|-------------------|
| Synchronous request/response | If a downstream service is temporarily unavailable, the call fails immediately with no recovery mechanism |
| No guaranteed delivery | Failed HTTP calls are lost unless custom retry logic is built around every call |
| Tight coupling | Services must be online at the exact moment the orchestrator sends the request |
| Unreliable compensation | If a compensation HTTP call fails, there is no built-in retry or dead-letter queue |

The Saga pattern fundamentally requires **asynchronous messaging** (Encore Pub/Sub) so that every step—and every compensating transaction—is eventually executed even if participants are temporarily unavailable.

### Encore Pub/Sub as the Messaging Backbone

Encore provides a built-in Pub/Sub primitive that satisfies all Saga requirements:

- **Guaranteed delivery:** Messages are persisted until successfully acknowledged
- **Retry with backoff:** Failed message handlers are retried automatically
- **Dead-letter behavior:** Unprocessable messages can be monitored and handled
- **Type-safe topics:** Topics are declared in Go code with compile-time validation

```go
import "encore.dev/pubsub"

var BookingTopic = pubsub.NewTopic[*BookingEvent]("booking-events", pubsub.TopicConfig{
    DeliveryGuarantee: pubsub.AtLeastOnce,
})

// Publishing
BookingTopic.Publish(ctx, &BookingEvent{...})

// Subscribing with compensation logic
var _ = pubsub.NewSubscription(
    BookingTopic, "billing-booking-events",
    pubsub.SubscriptionConfig[*BookingEvent]{
        Handler: func(ctx context.Context, event *BookingEvent) error {
            return processBillingCharge(ctx, event)
        },
    },
)
```

### Compensation Transactions

If a later step in the Saga fails, earlier steps must be undone via **compensation transactions**. Compensation messages are themselves events published to Pub/Sub.

**Example: Appointment Booking Flow**
1. **Create appointment** (`appointments` service) → publish `appointment_created`
2. **Reserve resource** (`facilities` service) → subscribe and confirm
3. **Generate invoice** (`billing` service) → subscribe and charge

If step 3 fails:
- Publish `billing_failed` event
- `appointments` subscriber receives it and runs compensation: cancel appointment
- `facilities` subscriber receives it and runs compensation: release resource

**Compensation Properties**:
- **Idempotent:** Running the same compensation twice must produce the same result
- **Asynchronous:** Compensation is a Pub/Sub message, not an HTTP call
- **Loggable:** Every compensation action must be audit-logged
- **Eventually consistent:** State may be temporarily inconsistent until compensation completes

### Implementation Checklist

- [ ] Use Encore Pub/Sub topics for all inter-service coordination
- [ ] Never use HTTP REST for distributed transaction steps
- [ ] Design every step with a corresponding compensation transaction
- [ ] Ensure compensation handlers are idempotent
- [ ] Audit-log every state change and compensation action
- [ ] Add dead-letter / alert monitoring for repeatedly failing handlers
- [ ] Test failure scenarios explicitly (publish failure events in tests)

### Services That Benefit from Saga

- **Appointment booking + resource reservation + billing invoice**
- **Patient discharge + billing settlement + bed release**
- **Staff schedule update + shift swap notifications + payroll adjustment**

---

## MCP and Agent Skills

### What is MCP?

MCP (Model Context Protocol) is an open standard developed by Anthropic. It defines a **protocol**—a common language—for AI systems to connect to external tools, resources, and services.

**Analogy:** MCP is like HTTP. It is a specification, not a product.

- Uses JSON-RPC 2.0 for communication
- Model-agnostic (works with any AI client implementing the spec)
- Defines three primitives: **tools**, **resources**, and **prompts**

### MCP Servers Used in Khanect Omni Health

| Server | Purpose | Command / Location |
|--------|---------|-------------------|
| **Encore MCP Server** | Deep introspection into the running backend: query databases, call endpoints, inspect traces, list services | `encore mcp start` (v1.47.0+) |
| **GitHub MCP Server** | Repository operations: read issues, create branches, review code, submit PRs | Via `github.com/modelcontextprotocol/servers` |
| **Onyx MCP Server** | Knowledge retrieval: search internal documentation, compliance manuals, architectural decisions | Onyx deployment connector |

### Agent Skills

Agent Skills are **behavioral guidelines**, prompt packages, or best-practice encoded knowledge that teach an AI agent *how* to approach a specific domain.

**Analogy:** Agent Skills are like a senior engineer's playbook or a style guide. They shape reasoning and output, but they do not provide live API access.

| Skill | What It Provides |
|-------|-----------------|
| **LiveKit Agent Skill** | Architectural guidance for building voice AI agents correctly—encoding patterns for turn detection, STT-LLM-TTS pipelines, SIP integration, and safety handling |

**Key insight:** The LiveKit Skill teaches the agent *how to think* about voice agent development. The LiveKit MCP Server (or direct API client) provides the *current API details* for implementation.

### The Difference

| Aspect | MCP | Agent Skills |
|--------|-----|--------------|
| **Nature** | Protocol standard | Behavioral / procedural knowledge |
| **Provides** | Live connectivity to tools and data | Best practices, architectural patterns, reasoning guidance |
| **Implementation** | MCP Servers | Prompt packages, skill files, or structured guidelines |
| **Updates** | Reflects current system state | Reflects accumulated expertise |

**They are complementary, not competing.**
- MCP gives the agent **access** to external systems
- Skills give the agent **expertise** in specific domains

---

*Last Updated: 2026-04-28 — consolidated from `architecture/agents/*` and `architecture/patterns/saga-pattern.md`*
