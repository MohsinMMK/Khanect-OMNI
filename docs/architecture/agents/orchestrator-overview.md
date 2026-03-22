# Orchestrator Overview

## Purpose

The Omni Health agent platform uses a central orchestrator pattern. All AI requests enter through one gateway in `services/backend/agent/`. The orchestrator is not the domain expert itself; it is the router, coordinator, access-control gate, safety enforcer, and result aggregator for every agent interaction.

## Status

- `Implemented`: HTTP entry points, query routing, model selection, safety checks, triage flow, booking CRUD, voice token endpoint, LiveKit voice gateway, all five agent types (triage, booking, clinical, billing, compliance), deep-work job orchestration
- `Target`: production-grade voice flow on physical devices, Exotel SIP transfer integration

## Entry points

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

## Core files

- `agent/api.go`: request ingress, JWT validation, tenant-context creation, booking endpoints, deep-work jobs, response delivery
- `agent/query.go`: intent routing, dispatch sequencing, agent name selection, result aggregation
- `agent/genkit.go`: Genkit v1.4.0 integration, Anthropic + Google providers, model selection, streaming, deterministic fallback
- `agent/safety.go`: input sanitization, PII detection, blocked content screening, jailbreak heuristics
- `agent/triage.go`: symptom assessment, urgency scoring, department recommendation
- `agent/context.go`: tenant context propagation, identity resolution, session state
- `agent/tools.go`: tool catalog with role-based access, categories, feature-flag gating
- `agent/service.go`: Encore service init, wiring of all components (LiveKit, STT/TTS, circuit breakers, metrics)
- `agent/types.go`: CompatRole mapping, permissions, request/response types
- `agent/feature_flags.go`: feature flag loading and role-based agent access gating

## Core responsibilities

1. Validate authentication and extract `tenant_id`, `user_id`, and `role` from Supabase-authenticated JWT claims.
2. Build the tenant context object and carry it through every downstream call.
3. Run safety checks before any agent or tool work starts.
4. Perform intent classification and determine which sub-agent or sequence of sub-agents should run.
5. Check OpenFGA permissions before dispatching to protected agent capabilities.
6. Coordinate multi-agent sequences such as triage followed by booking.
7. Aggregate outputs into one response and apply final safety filtering.
8. Use deterministic mock behavior when providers are unavailable and `AI_PROVIDER_MODE=mock`.

## Architectural rules

- The orchestrator is the sole AI entry point.
- Sub-agents do not talk to each other directly.
- Access control is enforced before restricted dispatch, not delegated to the client.
- Tenant context is mandatory on every adapter and storage interaction.
- The orchestrator owns correlation across steps and channels.

## Failure ownership

The orchestrator owns request rejection for invalid auth, missing tenant context, disallowed agent access, and pre-dispatch safety failures. Domain-specific failures can be returned by agents or adapters, but the orchestrator still owns the final user-facing response shape, fallback behavior, and escalation handoff.
