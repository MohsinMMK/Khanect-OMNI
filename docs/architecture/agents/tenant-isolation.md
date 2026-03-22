# Tenant Isolation

## Purpose

Every agent interaction is tenant-scoped. Tenant isolation is enforced at multiple layers so one bug in the AI layer does not become a cross-tenant data breach.

## Status

- `Implemented`: tenant context extraction from JWT, service middleware, RLS patterns, voice session tenant isolation (sessions carry `tenant_id`, all STT/LLM/TTS/booking work inherits tenant scope), adapter-level tenant validation for appointments and patients
- `Target`: adapter-level validation for billing domain once `billing/agent_adapter.go` is created

## Tenant context model

The orchestrator creates a tenant context from JWT claims and carries it through the request lifecycle.

Required fields:
- `tenant_id`
- `user_id`
- `role`
- correlation and session identifiers when applicable

## Claim propagation path

The intended path is:

1. Supabase Auth issues JWT with `x-tenant-id`, `x-role`, and `x-user-id`.
2. `agent/api.go` validates the token and creates the tenant context.
3. The orchestrator passes the context to every sub-agent invocation.
4. Each sub-agent passes the same context to its adapter.
5. The adapter performs queries using explicit tenant filters such as `WHERE tenant_id = $1`.
6. PostgreSQL RLS provides a second enforcement layer even if application logic is wrong.

## Defense in depth

Tenant isolation does not rely on a single mechanism.

- JWT claims establish identity and tenant membership.
- OpenFGA ensures the caller can invoke the capability inside the tenant.
- Adapters re-validate the tenant before touching backend services.
- PostgreSQL RLS blocks cross-tenant reads and writes at the database layer.

## Voice session isolation

Voice sessions carry tenant scope through the LiveKit-based flow.

1. The mobile app calls `POST /api/ai/voice/token` with a JWT.
2. The backend validates the token, checks `AGENT_VOICE_ENABLED`, and creates a voice-session record with `tenant_id`.
3. A LiveKit room is created with a deterministic name derived from `tenant_id` and `session_id`.
4. The server-side `LiveKitAgent` joins the room and carries the tenant context through all processing.
5. All STT, LLM, TTS, and booking work inside that session inherits the tenant context from `VoicePipelineState`.
6. Session state is stored in the `voice_sessions` table with `tenant_id` as a required field.
7. Cleanup on disconnect, inactivity timeout (5 min), or farewell intent prevents tenant data from lingering in memory.
8. The `LiveKitAgent` tracks active rooms and cleans up session-to-room mappings on exit.

## Relationship tuples

OpenFGA tuples bind users to tenant membership and agent permissions during onboarding. For example, a patient gets membership in the tenant plus invoke rights for triage and booking, while a doctor also receives clinical invocation rights.

## Isolation failure cases this design is meant to stop

- reading another hospital's patient records
- booking appointments into another tenant's schedule
- attaching a voice session to the wrong tenant
- leaking tenant identifiers or user identifiers in logs or metrics without hashing
- trusting model output for authorization or tenant routing
