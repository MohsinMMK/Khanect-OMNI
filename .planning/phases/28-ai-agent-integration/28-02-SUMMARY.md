---
phase: 28-ai-agent-integration
plan: 02
subsystem: streaming-sse
tags: [sse, streaming, fetch, react-hooks, genkit]

requires:
  - plan: 28-01
    provides: AI contracts and server functions

provides:
  - "streamAiServerFn with Response streaming"
  - "useAiStream hook for client-side SSE consumption"
  - "Streaming runtime integration"

affects:
  - 28-03-ui-components

tech-stack:
  patterns:
    - "Server function returns raw Response for SSE"
    - "Client uses fetch + getReader() for streaming"
    - "JSON chunk parsing with state management"

key-files:
  created:
    - apps/web-vite/app/lib/data-layer/ai-hooks.ts
  modified:
    - apps/web-vite/app/lib/server-fns/ai.ts
    - packages/data-layer/src/runtime/types.ts

key-decisions:
  - "TanStack Start server functions can return raw Response objects"
  - "useAiStream hook manages streaming state (messages, isStreaming, toolCalls)"
  - "SSE chunks parsed as JSON with type discrimination"

duration: 20min
completed: 2026-03-27
---

# Phase 28 Plan 02: Streaming SSE Implementation Summary

**Streaming bridge between Go backend Genkit and web-vite client via SSE, with `useAiStream` hook for state management.**

## Performance

- **Duration:** ~20 min
- **Completed:** 2026-03-27
- **Tasks:** 3
- **Files modified:** 3

## Accomplishments

- Implemented `streamAiServerFn` returning raw `Response` with `text/event-stream`
- Created `useAiStream` hook:
  - Uses `fetch()` and `ReadableStream.getReader()` for SSE consumption
  - Manages state: `messages`, `isStreaming`, `currentChunk`, `toolCalls`
  - Parses JSON chunks from `data: ` lines
  - Handles stream completion and errors
- Extended `AiRuntime` with streaming method

## Key Files

- `apps/web-vite/app/lib/server-fns/ai.ts` — `streamAiServerFn` with Response streaming
- `apps/web-vite/app/lib/data-layer/ai-hooks.ts` — `useAiStream` hook
- `packages/data-layer/src/runtime/types.ts` — Streaming method in runtime

## Technical Details

**SSE Flow:**
```
Client → streamAiServerFn → Go Backend (/api/ai/stream)
                              ↓
Client ← SSE chunks ← Genkit streaming
```

**State Management:**
- `isStreaming` — true while receiving chunks
- `currentChunk` — accumulated content for display
- `toolCalls` — tool invocations with status

## Self-Check: PASSED

Streaming endpoint works, hook correctly parses SSE chunks.

---
*Phase: 28-ai-agent-integration*
*Completed: 2026-03-27*
