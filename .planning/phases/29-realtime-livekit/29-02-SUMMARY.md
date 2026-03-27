# Plan 29-02 Summary: Server Functions (JWT Proxy)

**Status:** ✅ Complete  
**Commit:** 3e98a740f  
**Date:** 2026-03-27

---

## What Was Done

Created TanStack Start server functions to proxy LiveKit token requests to Go backend.

## Files Created

| File | Purpose |
|------|---------|
| `apps/web-vite/app/lib/server-fns/livekit.ts` | Token request & session end server functions |
| `apps/web-vite/app/lib/livekit/useLiveKit.ts` | React hook with React Query integration |

## Key Implementation Details

### Token Server Function
- `requestLiveKitTokenServerFn` - POST to Go backend `/agent/livekit/token`
- Auto-generates room names: `{tenantId}:{userId}:{timestamp}`
- Uses `tenantFunctionMiddleware` for auth

### End Session Function
- `endLiveKitSessionServerFn` - POST to end voice session
- Notifies backend to disconnect agent

### useLiveKit Hook
- Manages VoiceCallState
- React Query mutations for async operations
- Provides startCall, endCall, setMuted, setAgentStatus

## Verification

```bash
pnpm --filter @khanect/web-vite run typecheck  # ✅ Pass
```

## Next Steps

Proceed to Plan 29-03: Voice UI Components (PreJoin, ActiveCall, CallControls).
