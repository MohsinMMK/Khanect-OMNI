---
phase: 28-ai-agent-integration
plan: 01
subsystem: ai-data-layer
tags: [valibot, tanstack-start, ai, genkit, streaming]

requires:
  - phase: 27-openfga-integration
    provides: Authorization middleware for AI endpoints

provides:
  - "@khanect/data-layer AI contracts (AiQueryRequestSchema, AiToolCallSchema, AiQueryResponseSchema, AiStreamChunkSchema)"
  - "AiRuntime interface in DataLayerRuntime"
  - "queryAiServerFn for non-streaming AI queries"
  - "Web runtime implementation mapping to server functions"

affects:
  - 28-02-streaming-sse
  - 28-03-ui-components

tech-stack:
  added:
    - "Valibot schemas for AI contracts"
    - "TanStack Start server functions for AI proxy"
  patterns:
    - "AI contracts mirror Go backend structures"
    - "Server functions use tenantFunctionMiddleware for auth"

key-files:
  created:
    - packages/data-layer/src/contracts/ai.ts
    - apps/web-vite/app/lib/server-fns/ai.ts
  modified:
    - packages/data-layer/src/runtime/types.ts
    - apps/web-vite/app/lib/data-layer/runtime.ts

key-decisions:
  - "AI contracts use Valibot for type-safe validation"
  - "Server functions proxy to Go backend /api/ai/query endpoint"
  - "DataLayerRuntime extended with AiRuntime interface"

requirements-completed:
  - AI-01
  - AI-02

duration: 15min
completed: 2026-03-27
---

# Phase 28 Plan 01: Shared Contracts & AI Foundation Summary

**`@khanect/data-layer` AI contracts with Valibot schemas, `AiRuntime` interface, TanStack Start server functions proxying to Go backend, and web runtime integration.**

## Performance

- **Duration:** ~15 min
- **Completed:** 2026-03-27
- **Tasks:** 4
- **Files modified:** 4

## Accomplishments

- Created AI contracts in `@khanect/data-layer`:
  - `AiQueryRequestSchema` — query, context, session_id, stream
  - `AiToolCallSchema` — tool_name, arguments, result, error
  - `AiQueryResponseSchema` — content, session_id, tool_calls, model, safety_checks_passed
  - `AiStreamChunkSchema` — type, content, tool_call, error for SSE streaming
- Extended `DataLayerRuntime` with `AiRuntime` interface
- Created `queryAiServerFn` using `tenantFunctionMiddleware` for authorized AI queries
- Implemented web runtime mapping to server functions

## Key Files

- `packages/data-layer/src/contracts/ai.ts` — Valibot AI contracts
- `packages/data-layer/src/runtime/types.ts` — AiRuntime interface
- `apps/web-vite/app/lib/server-fns/ai.ts` — Server functions for AI
- `apps/web-vite/app/lib/data-layer/runtime.ts` — Web runtime implementation

## Decisions Made

- AI contracts mirror Go backend Genkit structures for compatibility
- Server functions handle authorization before proxying to backend
- Streaming vs non-streaming determined by `stream` flag in request

## Self-Check: PASSED

Typecheck passes, runtime tests pass.

---
*Phase: 28-ai-agent-integration*
*Completed: 2026-03-27*
