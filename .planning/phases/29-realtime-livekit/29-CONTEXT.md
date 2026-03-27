# Phase 29: Real-Time + LiveKit - Context

**Gathered:** 2026-03-27
**Status:** Ready for planning

<domain>
## Phase Boundary

Integrate LiveKit real-time voice and data synchronization into the TanStack Start web-vite application. Enable AI-assisted voice interactions through the existing Go backend LiveKit agent infrastructure.

**In Scope:**
- LiveKit React SDK integration (`@livekit/components-react`)
- Voice call UI components (join, in-call, end)
- JWT token generation via server functions (proxy to Go backend)
- Room connection management with TanStack Start
- Audio track handling for AI voice agent interactions
- Real-time data sync for collaborative features (optional foundation)

**Out of Scope:**
- LiveKit server deployment (already exists in backend)
- AI agent logic (implemented in Go backend Phase 20/28)
- Mobile voice integration (already exists in mobile-patient app)
- PSTN/SIP phone integration (out of scope per PROJECT.md)
</domain>

<decisions>
## Implementation Decisions

### D-01: Use Official LiveKit React Components
**Decision:** Use `@livekit/components-react` for UI components and room management.

**Rationale:**
- Official LiveKit React SDK with pre-built components
- Hooks for tracks, room state, and participants
- Compatible with TanStack Start (client-side only)
- Mobile app already uses LiveKit (consistency)

**Installation:**
```bash
pnpm --filter @khanect/web-vite add @livekit/components-react
```

### D-02: Server Function JWT Proxy
**Decision:** Create server functions to proxy JWT token requests to the Go backend.

**Pattern:**
```typescript
// Server function calls Go backend API for LiveKit token
export const getLiveKitTokenServerFn = createServerFn({ method: 'POST' })
  .middleware([tenantFunctionMiddleware])
  .handler(async ({ context }) => {
    // Call Go backend /agent/livekit/token endpoint
    // Return token + wsUrl
  })
```

**Security:**
- Token generation stays in Go backend (already implemented)
- Server function adds tenant authorization check
- Tokens are short-lived (5 minutes)

### D-03: Voice Call UI Layout
**Decision:** Create dedicated voice call route with floating/minimizable UI.

**Layout Pattern:**
```
/_authenticated/voice/
  - Pre-join screen (mic check, permissions)
  - Active call screen (mute, end, agent status)
  - Minimized call indicator (persistent across navigation)
```

### D-04: Agent Status Display
**Decision:** Show AI agent state to user during voice call.

**States:**
- `connecting` - Joining room
- `listening` - Agent waiting for user input
- `thinking` - Agent processing (STT → LLM → TTS)
- `speaking` - Agent playing audio response
- `ended` - Call finished

### D-05: TanStack Start Route Pattern
**Decision:** Use file-based route for voice feature.

**Route Structure:**
```
app/routes/
  _authenticated.voice.tsx       # Voice layout route
  _authenticated.voice.index.tsx # Pre-join/default
  _authenticated.voice.call.tsx  # Active call
```

### D-06: Vite+ Verification Pipeline
**Decision:** All verification runs through `vp` CLI.

**Commands:**
```bash
pnpm --filter @khanect/web-vite run typecheck
pnpm --filter @khanect/web-vite run test:run
pnpm --filter @khanect/web-vite run check
pnpm --filter @khanect/web-vite run build
```

### D-07: Environment Configuration
**Decision:** Use environment variables for LiveKit configuration.

```bash
# Server-side (for proxy to Go backend)
LIVEKIT_API_URL=https://livekit.khanect.internal
LIVEKIT_API_KEY=...
LIVEKIT_API_SECRET=...

# Client-side (for room connection)
VITE_LIVEKIT_WS_URL=wss://livekit.khanect.io
```

### Claude's Discretion
- Specific UI component styling (follow existing design system)
- Error message copy and user feedback text
- Exact timing for token refresh logic
</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### LiveKit Documentation
- `/livekit/components-js` — LiveKit React components API
- `/livekit/client-sdk-js` — LiveKit browser client SDK
- Mobile app reference: `apps/mobile-patient/` LiveKit implementation

### Backend Integration
- `services/backend/agent/livekit_agent.go` — Go backend LiveKit agent
- `services/backend/agent/livekit_config.go` — LiveKit configuration
- `services/backend/agent/voice_gateway.go` — Voice gateway API

### Existing Patterns
- `apps/web-vite/app/lib/server-fns/` — Server function patterns
- `apps/web-vite/app/routes/_authenticated.*.tsx` — Layout route patterns
- `@khanect/data-layer` — Shared data contracts

### External Documentation
- LiveKit React SDK: https://github.com/livekit/components-js
- TanStack Start: https://tanstack.com/start/latest/docs/framework/react/overview
</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- **`tenantFunctionMiddleware`** — For auth context in server functions
- **AI data layer** — `@khanect/data-layer` has AI contracts from Phase 28
- **Shell components** — AppShell layout for embedding voice UI

### Backend Assets
- **LiveKit Agent** — Go backend has full voice pipeline (STT → LLM → TTS)
- **Token API** — Backend can generate LiveKit JWT tokens
- **Voice Gateway** — HTTP API for voice session management

### Mobile Reference
- **`@livekit/react-native`** — Mobile patient app uses this
- Similar patterns apply to web (room connection, tracks, events)
</code_context>

<specifics>
## Specific Implementation Notes

1. **Package Installation:**
   ```bash
   pnpm --filter @khanect/web-vite add @livekit/components-react
   ```

2. **JWT Token Flow:**
   - Web client → Server function → Go backend → LiveKit token
   - Token includes room name, participant identity, permissions

3. **Room Naming:**
   - Format: `{tenant-id}:{user-id}:{timestamp}`
   - Ensures unique rooms per call

4. **Agent Join:**
   - Backend agent auto-joins room when user connects
   - Uses participant metadata to identify AI agent

5. **Permissions:**
   - Microphone access required
   - Camera not needed for voice-only calls
</specifics>

<deferred>
## Deferred Ideas

- Video calling (out of scope — voice only for AI agent)
- Screen sharing (not needed for healthcare voice assistant)
- Recording (future compliance consideration)
</deferred>

---

*Phase: 29-realtime-livekit*
*Context gathered: 2026-03-27*
*Based on: TanStack Start patterns, LiveKit React SDK, existing Go backend*
