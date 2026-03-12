# Orchestrator Overview

## Purpose

The Omni Health agent platform uses a central orchestrator pattern. All AI requests enter through one gateway in `services/backend/agent/`. The orchestrator is not the domain expert itself; it is the router, coordinator, access-control gate, safety enforcer, and result aggregator for every agent interaction.

## Status

- `Implemented`: HTTP entry points, query routing, model selection, safety checks, and triage flow
- `Planned`: voice streaming entry point and additional agent domains
- `Target`: one control plane for all chat, API, and voice agent traffic

## Entry points

- `/api/ai/query`
- `/api/ai/query/stream`
- `/api/ai/voice/stream` (`Planned`)

## Core files

- `agent/api.go`: request ingress, JWT validation, tenant-context creation, response delivery
- `agent/query.go`: intent routing, dispatch sequencing, result aggregation
- `agent/genkit.go`: model and provider selection
- `agent/safety.go`: guardrails and input screening
- `agent/triage.go`: intent classification and symptom routing foundation
- `agent/context.go`: tenant context propagation and session-related state
- `agent/tools.go`: tool definitions exposed to the LLM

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
