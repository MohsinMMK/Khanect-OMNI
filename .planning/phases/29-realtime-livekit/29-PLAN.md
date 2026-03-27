# Phase 29: Real-Time + LiveKit - Plan

**Status:** Ready for execution  
**Context:** 29-CONTEXT.md  
**Target:** apps/web-vite

---

## Summary

Integrate LiveKit real-time voice into the TanStack Start web-vite application, enabling AI-assisted voice interactions through the existing Go backend LiveKit agent infrastructure.

---

## Prerequisites

- [ ] `@livekit/components-react` package available on npm (verified: exists)
- [ ] Go backend LiveKit agent running (Phase 20/28 completed)
- [ ] LiveKit server accessible (cloud or self-hosted)

---

## Plan 29-01: LiveKit SDK Setup

**Goal:** Install LiveKit React SDK and create configuration module.

### Tasks

#### Task 1: Install @livekit/components-react
```bash
pnpm --filter @khanect/web-vite add @livekit/components-react
```

**Verification:**
```bash
pnpm --filter @khanect/web-vite exec node -e "const lk = require('@livekit/components-react'); console.log('LiveKit React loaded:', Object.keys(lk).slice(0, 5))"
```

#### Task 2: Create LiveKit Configuration Module
**File:** `apps/web-vite/app/lib/livekit/config.ts`

```typescript
/**
 * LiveKit configuration for web-vite.
 *
 * Client-side config uses VITE_ prefix.
 * Server-side config uses non-prefixed env vars.
 */

export interface LiveKitConfig {
  wsUrl: string
  apiUrl: string
}

// Client-side config (build time)
export const liveKitClientConfig: LiveKitConfig = {
  wsUrl: import.meta.env.VITE_LIVEKIT_WS_URL ?? 'wss://livekit.example.com',
  apiUrl: '', // Not used client-side
}

// Server-side config (runtime)
export const liveKitServerConfig = {
  apiUrl: process.env.LIVEKIT_API_URL ?? 'http://localhost:7880',
  apiKey: process.env.LIVEKIT_API_KEY ?? '',
  apiSecret: process.env.LIVEKIT_API_SECRET ?? '',
}
```

#### Task 3: Create LiveKit Types
**File:** `apps/web-vite/app/lib/livekit/types.ts`

```typescript
/**
 * LiveKit types for voice interactions.
 */

export type VoiceCallStatus =
  | 'idle'
  | 'requesting-permission'
  | 'connecting'
  | 'connected'
  | 'reconnecting'
  | 'disconnected'
  | 'error'

export type AgentStatus =
  | 'connecting'
  | 'listening'
  | 'thinking'
  | 'speaking'
  | 'ended'

export interface VoiceCallState {
  status: VoiceCallStatus
  agentStatus: AgentStatus
  roomName: string | null
  participantIdentity: string | null
  error: string | null
  muted: boolean
}

export interface LiveKitTokenResponse {
  token: string
  wsUrl: string
  roomName: string
  participantIdentity: string
  expiresAt: string
}
```

#### Task 4: Add Environment Variables
**File:** `apps/web-vite/.env.example` (append to existing)

```bash
# LiveKit Configuration
VITE_LIVEKIT_WS_URL=wss://livekit.khanect.io
LIVEKIT_API_URL=https://livekit.khanect.internal
LIVEKIT_API_KEY=your-api-key
LIVEKIT_API_SECRET=your-api-secret
```

**Verification:**
```bash
pnpm --filter @khanect/web-vite run typecheck
```

---

## Plan 29-02: Server Functions for LiveKit

**Goal:** Create server functions to proxy JWT token requests to Go backend.

### Tasks

#### Task 1: Create Token Server Function
**File:** `apps/web-vite/app/lib/server-fns/livekit.ts`

```typescript
/**
 * LiveKit server functions for token generation.
 *
 * Proxies to Go backend for actual token generation.
 */

import { createServerFn } from '@tanstack/react-start'
import { tenantFunctionMiddleware, type TenantFunctionContext } from './middleware/tenant-context'
import { liveKitServerConfig } from '../livekit/config'
import type { LiveKitTokenResponse } from '../livekit/types'

export interface RequestLiveKitTokenInput {
  roomName?: string
}

/**
 * Request a LiveKit token from the Go backend.
 * Creates a new room if roomName not provided.
 */
export const requestLiveKitTokenServerFn = createServerFn({ method: 'POST' })
  .middleware([tenantFunctionMiddleware])
  .handler(async ({ context, input }: { context: TenantFunctionContext; input?: RequestLiveKitTokenInput }): Promise<LiveKitTokenResponse> => {
    const ctx = context

    // Generate unique room name if not provided
    const roomName = input?.roomName ?? `${ctx.tenantId}:${ctx.userId}:${Date.now()}`
    const participantIdentity = `user:${ctx.userId}`

    // Call Go backend for token
    const response = await fetch(`${liveKitServerConfig.apiUrl}/agent/livekit/token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        // Include auth header if backend requires it
      },
      body: JSON.stringify({
        roomName,
        participantIdentity,
        tenantId: ctx.tenantId,
        userId: ctx.userId,
      }),
    })

    if (!response.ok) {
      const error = await response.text()
      throw new Error(`Failed to get LiveKit token: ${error}`)
    }

    const data = await response.json()

    return {
      token: data.token,
      wsUrl: data.wsUrl ?? liveKitServerConfig.wsUrl,
      roomName,
      participantIdentity,
      expiresAt: data.expiresAt,
    }
  })

/**
 * End a LiveKit session.
 * Notifies backend to disconnect agent.
 */
export const endLiveKitSessionServerFn = createServerFn({ method: 'POST' })
  .middleware([tenantFunctionMiddleware])
  .handler(async ({ context, input }: { context: TenantFunctionContext; input?: { roomName: string } }): Promise<void> => {
    if (!input?.roomName) {
      throw new Error('roomName is required')
    }

    const response = await fetch(`${liveKitServerConfig.apiUrl}/agent/livekit/session/end`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        roomName: input.roomName,
        tenantId: context.tenantId,
        userId: context.userId,
      }),
    })

    if (!response.ok) {
      const error = await response.text()
      throw new Error(`Failed to end session: ${error}`)
    }
  })
```

#### Task 2: Create LiveKit Hook
**File:** `apps/web-vite/app/lib/livekit/useLiveKit.ts`

```typescript
/**
 * LiveKit hook for voice call management.
 */

import { useState, useCallback } from 'react'
import { useMutation } from '@tanstack/react-query'
import { requestLiveKitTokenServerFn, endLiveKitSessionServerFn } from '../server-fns/livekit'
import type { VoiceCallState, LiveKitTokenResponse } from './types'

export function useLiveKit() {
  const [state, setState] = useState<VoiceCallState>({
    status: 'idle',
    agentStatus: 'connecting',
    roomName: null,
    participantIdentity: null,
    error: null,
    muted: false,
  })

  const [tokenData, setTokenData] = useState<LiveKitTokenResponse | null>(null)

  const requestTokenMutation = useMutation({
    mutationFn: requestLiveKitTokenServerFn,
    onSuccess: (data) => {
      setTokenData(data)
      setState((prev) => ({
        ...prev,
        status: 'connecting',
        roomName: data.roomName,
        participantIdentity: data.participantIdentity,
        error: null,
      }))
    },
    onError: (error) => {
      setState((prev) => ({
        ...prev,
        status: 'error',
        error: error instanceof Error ? error.message : 'Failed to get token',
      }))
    },
  })

  const endSessionMutation = useMutation({
    mutationFn: endLiveKitSessionServerFn,
    onSuccess: () => {
      setTokenData(null)
      setState({
        status: 'idle',
        agentStatus: 'ended',
        roomName: null,
        participantIdentity: null,
        error: null,
        muted: false,
      })
    },
  })

  const startCall = useCallback(async () => {
    setState((prev) => ({ ...prev, status: 'requesting-permission' }))
    await requestTokenMutation.mutateAsync({})
  }, [requestTokenMutation])

  const endCall = useCallback(async () => {
    if (state.roomName) {
      await endSessionMutation.mutateAsync({ roomName: state.roomName })
    }
  }, [endSessionMutation, state.roomName])

  const setMuted = useCallback((muted: boolean) => {
    setState((prev) => ({ ...prev, muted }))
  }, [])

  const setAgentStatus = useCallback((agentStatus: VoiceCallState['agentStatus']) => {
    setState((prev) => ({ ...prev, agentStatus }))
  }, [])

  const setCallStatus = useCallback((status: VoiceCallState['status']) => {
    setState((prev) => ({ ...prev, status }))
  }, [])

  return {
    state,
    tokenData,
    startCall,
    endCall,
    setMuted,
    setAgentStatus,
    setCallStatus,
    isLoading: requestTokenMutation.isPending,
  }
}
```

**Verification:**
```bash
pnpm --filter @khanect/web-vite run typecheck
```

---

## Plan 29-03: Voice Call UI Components

**Goal:** Create voice call UI components using LiveKit React.

### Tasks

#### Task 1: Create PreJoin Component
**File:** `apps/web-vite/app/components/voice/PreJoin.tsx`

```tsx
import { PreJoin as LiveKitPreJoin } from '@livekit/components-react'
import type { LocalUserChoices } from '@livekit/components-react'

interface PreJoinProps {
  onSubmit: (choices: LocalUserChoices) => void
  onError: (error: Error) => void
}

export function PreJoin({ onSubmit, onError }: PreJoinProps) {
  return (
    <div className="flex flex-col items-center justify-center p-8">
      <h2 className="text-xl font-semibold mb-4">Start Voice Call</h2>
      <p className="text-gray-600 mb-6">
        Connect with our AI assistant for help with appointments, prescriptions, and more.
      </p>
      <LiveKitPreJoin
        onSubmit={onSubmit}
        onError={onError}
        defaults={{
          audioEnabled: true,
          videoEnabled: false, // Voice only
        }}
        joinLabel="Start Call"
        micLabel="Microphone"
        camLabel="Camera"
      />
    </div>
  )
}
```

#### Task 2: Create Active Call Component
**File:** `apps/web-vite/app/components/voice/ActiveCall.tsx`

```tsx
import { useEffect } from 'react'
import { LiveKitRoom, useRoomContext } from '@livekit/components-react'
import { RoomEvent } from 'livekit-client'
import type { VoiceCallState } from '../../lib/livekit/types'

interface ActiveCallProps {
  token: string
  wsUrl: string
  agentStatus: VoiceCallState['agentStatus']
  muted: boolean
  onDisconnected: () => void
  onAgentStatusChange: (status: VoiceCallState['agentStatus']) => void
}

function AgentStatusIndicator({ status }: { status: VoiceCallState['agentStatus'] }) {
  const statusConfig = {
    connecting: { color: 'bg-yellow-400', text: 'Connecting...' },
    listening: { color: 'bg-green-400', text: 'Listening' },
    thinking: { color: 'bg-blue-400', text: 'Thinking...' },
    speaking: { color: 'bg-purple-400', text: 'Speaking' },
    ended: { color: 'bg-gray-400', text: 'Ended' },
  }

  const config = statusConfig[status]

  return (
    <div className="flex items-center gap-2">
      <span className={`w-3 h-3 rounded-full animate-pulse ${config.color}`} />
      <span className="text-sm text-gray-600">{config.text}</span>
    </div>
  )
}

function RoomEventHandler({
  onAgentStatusChange,
}: {
  onAgentStatusChange: (status: VoiceCallState['agentStatus']) => void
}) {
  const room = useRoomContext()

  useEffect(() => {
    // Listen for agent state changes via data messages
    const handleDataReceived = (payload: Uint8Array, participant?: { identity: string }) => {
      if (participant?.identity?.includes('agent')) {
        try {
          const data = JSON.parse(new TextDecoder().decode(payload))
          if (data.type === 'agent-status') {
            onAgentStatusChange(data.status)
          }
        } catch {
          // Ignore invalid data
        }
      }
    }

    room.on(RoomEvent.DataReceived, handleDataReceived)

    return () => {
      room.off(RoomEvent.DataReceived, handleDataReceived)
    }
  }, [room, onAgentStatusChange])

  return null
}

export function ActiveCall({
  token,
  wsUrl,
  agentStatus,
  muted,
  onDisconnected,
  onAgentStatusChange,
}: ActiveCallProps) {
  return (
    <LiveKitRoom
      token={token}
      serverUrl={wsUrl}
      connect={true}
      audio={!muted}
      video={false}
      onDisconnected={onDisconnected}
    >
      <RoomEventHandler onAgentStatusChange={onAgentStatusChange} />
      <div className="flex flex-col items-center gap-6 p-8">
        <AgentStatusIndicator status={agentStatus} />
        {/* Audio visualizer or avatar would go here */}
      </div>
    </LiveKitRoom>
  )
}
```

#### Task 3: Create Call Controls Component
**File:** `apps/web-vite/app/components/voice/CallControls.tsx`

```tsx
import { useState } from 'react'

interface CallControlsProps {
  muted: boolean
  onMuteToggle: () => void
  onEndCall: () => void
}

export function CallControls({ muted, onMuteToggle, onEndCall }: CallControlsProps) {
  const [isEnding, setIsEnding] = useState(false)

  const handleEndCall = async () => {
    setIsEnding(true)
    await onEndCall()
    setIsEnding(false)
  }

  return (
    <div className="flex items-center gap-4">
      <button
        onClick={onMuteToggle}
        className={`p-4 rounded-full ${
          muted ? 'bg-red-100 text-red-600' : 'bg-gray-100 text-gray-600'
        } hover:bg-gray-200 transition-colors`}
        aria-label={muted ? 'Unmute' : 'Mute'}
      >
        {muted ? (
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" />
          </svg>
        ) : (
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
          </svg>
        )}
      </button>

      <button
        onClick={handleEndCall}
        disabled={isEnding}
        className="p-4 rounded-full bg-red-500 text-white hover:bg-red-600 transition-colors disabled:opacity-50"
        aria-label="End call"
      >
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 8l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2M5 3a2 2 0 00-2 2v1c0 8.284 6.716 15 15 15h1a2 2 0 002-2v-3.28a1 1 0 00-.684-.948l-4.493-1.498a1 1 0 00-1.21.502l-1.13 2.257a11.042 11.042 0 01-5.516-5.517l2.257-1.128a1 1 0 00.502-1.21L9.228 3.683A1 1 0 008.279 3H5z" />
        </svg>
      </button>
    </div>
  )
}
```

**Verification:**
```bash
pnpm --filter @khanect/web-vite run typecheck
```

---

## Plan 29-04: Voice Route and Integration

**Goal:** Create voice call route and integrate into app shell.

### Tasks

#### Task 1: Create Voice Layout Route
**File:** `apps/web-vite/app/routes/_authenticated.voice.tsx`

```tsx
import { createFileRoute, Outlet } from '@tanstack/react-router'

export const Route = createFileRoute('/_authenticated/voice')({
  component: VoiceLayout,
})

function VoiceLayout() {
  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col">
      <Outlet />
    </div>
  )
}
```

#### Task 2: Create Voice Index Route
**File:** `apps/web-vite/app/routes/_authenticated.voice.index.tsx`

```tsx
import { createFileRoute } from '@tanstack/react-router'
import { useLiveKit } from '../../lib/livekit/useLiveKit'
import { PreJoin } from '../../components/voice/PreJoin'
import { ActiveCall } from '../../components/voice/ActiveCall'
import { CallControls } from '../../components/voice/CallControls'
import { liveKitClientConfig } from '../../lib/livekit/config'
import type { LocalUserChoices } from '@livekit/components-react'

export const Route = createFileRoute('/_authenticated/voice/')({
  component: VoicePage,
})

function VoicePage() {
  const {
    state,
    tokenData,
    startCall,
    endCall,
    setMuted,
    setAgentStatus,
    setCallStatus,
  } = useLiveKit()

  const handlePreJoinSubmit = async (choices: LocalUserChoices) => {
    if (choices.audioEnabled) {
      await startCall()
    }
  }

  const handlePreJoinError = (error: Error) => {
    console.error('PreJoin error:', error)
  }

  const handleDisconnected = () => {
    setCallStatus('disconnected')
  }

  return (
    <div className="flex-1 flex flex-col">
      {state.status === 'idle' && (
        <PreJoin onSubmit={handlePreJoinSubmit} onError={handlePreJoinError} />
      )}

      {(state.status === 'connecting' || state.status === 'connected') && tokenData && (
        <div className="flex-1 flex flex-col">
          <div className="flex-1">
            <ActiveCall
              token={tokenData.token}
              wsUrl={tokenData.wsUrl}
              agentStatus={state.agentStatus}
              muted={state.muted}
              onDisconnected={handleDisconnected}
              onAgentStatusChange={setAgentStatus}
            />
          </div>
          <div className="p-6 border-t flex justify-center">
            <CallControls
              muted={state.muted}
              onMuteToggle={() => setMuted(!state.muted)}
              onEndCall={endCall}
            />
          </div>
        </div>
      )}

      {state.status === 'error' && (
        <div className="flex-1 flex flex-col items-center justify-center p-8">
          <div className="text-red-500 mb-4">
            <svg className="w-12 h-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h2 className="text-lg font-semibold mb-2">Connection Error</h2>
          <p className="text-gray-600 mb-4">{state.error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Try Again
          </button>
        </div>
      )}
    </div>
  )
}
```

#### Task 3: Add Voice Link to Navigation
**File:** Update sidebar configuration (e.g., `app/components/shell/admin-sidebar-config.ts`)

Add voice call option to relevant sidebars:
```typescript
{
  label: 'Voice Assistant',
  icon: 'Phone',
  href: '/voice',
}
```

#### Task 4: Update Route Tree
After creating routes, run:
```bash
pnpm --filter @khanect/web-vite run typecheck
```

Or manually update `routeTree.gen.ts` to include voice routes.

---

## Plan 29-05: Testing and Verification

**Goal:** Test LiveKit integration and verify voice call functionality.

### Tasks

#### Task 1: Create LiveKit Hook Tests
**File:** `apps/web-vite/app/lib/livekit/useLiveKit.test.ts`

```typescript
import { describe, it, expect, vi } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useLiveKit } from './useLiveKit'

// Mock server functions
vi.mock('../server-fns/livekit', () => ({
  requestLiveKitTokenServerFn: vi.fn(),
  endLiveKitSessionServerFn: vi.fn(),
}))

describe('useLiveKit', () => {
  it('initializes with idle state', () => {
    const { result } = renderHook(() => useLiveKit())

    expect(result.current.state.status).toBe('idle')
    expect(result.current.state.agentStatus).toBe('connecting')
    expect(result.current.isLoading).toBe(false)
  })

  it('updates mute state', () => {
    const { result } = renderHook(() => useLiveKit())

    act(() => {
      result.current.setMuted(true)
    })

    expect(result.current.state.muted).toBe(true)
  })

  it('updates agent status', () => {
    const { result } = renderHook(() => useLiveKit())

    act(() => {
      result.current.setAgentStatus('speaking')
    })

    expect(result.current.state.agentStatus).toBe('speaking')
  })
})
```

#### Task 2: Full Verification Pipeline

```bash
# Type check
pnpm --filter @khanect/web-vite run typecheck

# Run tests
pnpm --filter @khanect/web-vite run test:run

# Build verification
pnpm --filter @khanect/web-vite run build

# Full check
pnpm --filter @khanect/web-vite run check
```

---

## Plan 29-06: Documentation

**Goal:** Document LiveKit integration for developers.

### Tasks

#### Task 1: Create LiveKit README
**File:** `apps/web-vite/app/lib/livekit/README.md`

```markdown
# LiveKit Voice Integration

## Overview

Real-time voice calling with AI assistant using LiveKit.

## Quick Start

### Starting a Voice Call

```tsx
import { useLiveKit } from './lib/livekit/useLiveKit'

function VoiceButton() {
  const { startCall, state } = useLiveKit()

  return (
    <button onClick={startCall} disabled={state.status !== 'idle'}>
      Start Voice Call
    </button>
  )
}
```

### Using LiveKit Components

```tsx
import { LiveKitRoom, VideoConference } from '@livekit/components-react'

<LiveKitRoom token={token} serverUrl={wsUrl} connect={true}>
  <VideoConference />
</LiveKitRoom>
```

## Architecture

### Token Flow
1. Client requests token via server function
2. Server function proxies to Go backend
3. Go backend generates LiveKit JWT
4. Client connects to LiveKit room with token

### Agent Integration
- Go backend agent auto-joins room
- Agent sends status updates via data messages
- Web UI displays agent state (listening/thinking/speaking)

## Environment Variables

```bash
VITE_LIVEKIT_WS_URL=wss://livekit.khanect.io
LIVEKIT_API_URL=https://livekit.khanect.internal
LIVEKIT_API_KEY=...
LIVEKIT_API_SECRET=...
```

## Troubleshooting

### "Failed to get token"
- Check Go backend is running
- Verify LIVEKIT_API_URL is correct

### "Cannot connect to room"
- Check VITE_LIVEKIT_WS_URL
- Verify token is not expired
```

---

## Verification Checklist

- [ ] `pnpm --filter @khanect/web-vite add @livekit/components-react` completes
- [ ] `pnpm --filter @khanect/web-vite run typecheck` passes
- [ ] `pnpm --filter @khanect/web-vite run test:run` passes
- [ ] `pnpm --filter @khanect/web-vite run build` succeeds
- [ ] Voice route accessible at `/voice`
- [ ] Token server function works
- [ ] Documentation complete

---

## Notes

- LiveKit React components are client-side only
- Token generation happens server-side (Go backend)
- Voice calls are tenant-isolated via room naming
- Mobile app uses same LiveKit infrastructure
