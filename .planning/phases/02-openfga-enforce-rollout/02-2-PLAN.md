---
plan_id: 02-2
phase: 2
phase_name: OpenFGA Enforce Rollout
gap_closure: false
objective: Add bounded observability for OpenFGA shadow-mode denies, fallback reasons, and runtime failures so rollout decisions can be evidence-based.
req_ids: [AUTH-01, DOC-01]
---

<context>
Dependencies: None
Blocks: 02-3
Autonomous: true
</context>

<execution>

## Files To Read

- `apps/web/src/lib/auth/openfga.ts`
- current OpenFGA callers under `apps/web/src/lib/mobile/*` and `apps/web/src/server/trpc/routers/*`
- `apps/web/src/lib/errors/correlation.ts`
- `apps/web/src/lib/compliance/audit/audit-logger.ts`

## Task 1: Choose The Smallest Reusable Observability Hook

Prompt:
Decide where OpenFGA decision metadata should be surfaced so current callers can preserve shadow-mode visibility without scattering inconsistent logging logic.

Possible directions:
- adapter-level helper that emits structured events
- small wrapper around `authorizeAccess`
- caller-side logging helper shared by current service modules

Guardrails:
- keep the hook reusable
- do not redesign the whole error stack
- preserve safe default behavior

## Task 2: Instrument High-Value Decision Paths

Prompt:
Implement observability for the current OpenFGA-backed flows with emphasis on:
- shadow denies
- fallback reasons
- runtime failures in configured `shadow` or `enforce` paths

Prefer:
- structured metadata
- correlation-id linkage where possible
- bounded audit/event output over ad hoc console noise

## Task 3: Document How Operators Should Read The Signals

Prompt:
Add the minimum documentation needed so the rollout can be evaluated from actual evidence instead of code spelunking.

</execution>

<verification>
- [ ] Shadow-mode deny/error metadata is preserved somewhere operationally visible
- [ ] The observability hook is shared, not duplicated across callers
- [ ] Correlation or audit context is included where practical
- [ ] The new signal path is documented for rollout use
</verification>
