---
phase: 10
plan: 10-02
title: Sarvam STT Client
status: complete
completed: 2026-03-12
---

# Summary: Sarvam STT Client

## What Was Done

Created a Speech-to-Text client for Sarvam AI with WebSocket streaming, multiple transcription modes, language auto-detection, mock fallback, and circuit breaker integration.

### Files Created
- `services/backend/agent/stt_client.go` — `STTClient` struct with `TranscribeStream()` method, `STTConfig` with validation, `STTResult` (transcript, language, confidence, VAD signals), `STTStreamHandler` interface, `MockSTTClient` with keyword-based responses, `LanguageDetectionResult` and `ProcessLanguageDetection()`, `NormalizeLanguageCode()` (BCP-47), `SupportedSTTLanguages` list, environment config loading via `LoadSTTConfigFromEnv()`
- `services/backend/agent/stt_client_test.go` — Tests for config validation, mock mode transcription, language detection threshold, language code normalization, STT mode constants, WebSocket URL construction, mock keyword responses

### Key Details
- Sarvam STT WebSocket endpoint: `wss://api.sarvam.ai/speech-to-text-translate/ws` with model `saaras:v3`
- Five transcription modes: `transcribe`, `translate`, `verbatim`, `translit`, `codemix`
- Supported languages: en-IN, hi-IN, te-IN, ta-IN, kn-IN, ur-IN with auto-detection at 0.7 confidence threshold
- Audio input: WAV/PCM via channel-based streaming, base64-encoded over WebSocket
- Circuit breaker integration via `gobreaker.Execute()` — falls back to mock client when circuit opens
- Mock client generates responses based on audio duration, simulating real latency
- Auth via `Api-Subscription-Key` header

### Superseded by Phase 11
Phase 11 replaced the WebSocket voice transport with LiveKit SFU architecture. The STT client itself is **still actively reused** — the LiveKit agent's Genkit voice pipeline calls the STT client to transcribe patient audio tracks received via LiveKit rooms. The streaming interface, language detection, and circuit breaker wrapping all carry forward unchanged.
