---
phase: 11
plan: 01
title: LiveKit Voice Gateway Backend
status: complete
started: 2026-03-16
completed: 2026-03-18
---

# Summary: LiveKit Voice Gateway Backend

## What Was Done

Replaced raw WebSocket voice gateway with LiveKit SFU architecture for production-grade voice:

### New Files
- `livekit_config.go` — Environment-based LiveKit configuration (URL, API key, API secret)
- `livekit_token.go` — JWT token generation for patients/agents, room creation, agent dispatch via `POST /api/ai/voice/token`
- `livekit_agent.go` — Server-side agent joins LiveKit rooms, subscribes to patient audio tracks, processes through STT→Pipeline→TTS loop with 5-min inactivity timeout
- `genkit_voice_pipeline.go` — Multi-step Genkit voice pipeline: intent classification → entity extraction → tool calling → response generation. Deterministic keyword fallback when LLM unavailable.

### Modified Files
- `voice_gateway.go` — Rewritten: interfaces + POST /api/ai/voice/token + deprecated GET /api/ai/voice/stream stub
- `voice_gateway_test.go` — 22 tests covering config, tokens, intent classification, pipeline, WAV helpers, agent lifecycle

### Key Dependencies
- `livekit/server-sdk-go/v2 v2.16.0`
- `livekit/protocol v1.45.0`
- `pion/webrtc/v4 v4.2.6`

### Architecture
- Voice agent routes to Google provider (Gemini 2.5 Flash) for low-latency responses
- Existing STT/TTS clients, circuit breakers, session management, context manager all reused from Phases 9-10
- LiveKit Cloud handles WebRTC, STUN/TURN, codec negotiation, adaptive bitrate

## Verification
- `go test ./services/backend/agent/...` — all 22 tests pass
- `encore check --tests` — passes in CI
- Deployed to staging via DOKS
