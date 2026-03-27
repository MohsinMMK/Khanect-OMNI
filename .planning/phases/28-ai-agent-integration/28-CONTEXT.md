# Phase 28: AI Agent Integration - Context

**Gathered:** 2026-03-27
**Status:** Ready for planning
**Source:** GSD Discuss-Phase (Peak Options)

<domain>
## Phase Boundary
This phase delivers a streaming AI Agent integration into the `web-vite` (TanStack Start) surface, bridging the Go backend's Genkit orchestrator to a new "Clinical Copilot" UI.

### Key Deliverables:
- AI Data Layer methods in `DataLayerRuntime` (Query & Stream).
- `useAiStream` React hook for SSE consumption.
- Persistent Right Sidebar "Assistant" component.
- Live Tool-Call status indicators in the chat UI.
</domain>

<decisions>
## Implementation Decisions

### Streaming & Visibility
- **Content Flow:** Real-time word-by-word streaming (no artificial delay).
- **Tool Visibility:** Explicit status indicators for every `tool_call` (e.g., "Searching...", "Validating...").
- **Error Handling:** Partial content is preserved on safety redaction; clear warnings for PII blocks.

### UI/UX Integration
- **Placement:** Persistent collapsible Right Sidebar in `_authenticated.tsx` layout.
- **Context Injection:** The UI must automatically inject the current route's entity IDs (PatientID, ProviderID) into the AI request context.

### Session Management
- **Persistence:** Global session persistence across route changes (shared `session_id`).
- **State:** Chat history remains visible during navigation until explicitly cleared by the user.

### Claude's Discretion
- Technical implementation of the SSE proxy in TanStack Start.
- Styling of the chat bubbles (Tailwind-based, consistent with existing shell).
- Exact wording of the tool status messages.
</decisions>

<canonical_refs>
## Canonical References
- `services/backend/agent/api.go` — Backend SSE stream implementation.
- `services/backend/agent/types.go` — `AgentQueryRequest` and `StreamChunk` types.
- `apps/web-vite/app/lib/data-layer/runtime.ts` — Target for AI runtime methods.
- `apps/web-vite/app/routes/_authenticated.tsx` — Target layout for the Assistant sidebar.
</canonical_refs>
