---
phase: 10
plan: 10-03
title: Sarvam TTS Client
status: complete
completed: 2026-03-12
---

# Summary: Sarvam TTS Client

## What Was Done

Created a Text-to-Speech client for Sarvam AI with WebSocket streaming, multi-language voice synthesis, configurable voice parameters, mock fallback, and circuit breaker integration.

### Files Created
- `services/backend/agent/tts_client.go` — `TTSClient` struct with `Synthesize()` method, `TTSConfig` with validation, `TTSResult` (audio bytes, language, duration), `TTSStreamHandler` interface (OnAudioChunk/OnComplete/OnError), `MockTTSClient` with pre-recorded responses, `TTSLanguage` constants for 6 Indian languages, base64 audio decoding, environment config loading
- `services/backend/agent/tts_client_test.go` — Tests for config validation (sample rate, temperature, API key), mock mode synthesis, circuit breaker fallback, context cancellation, base64 decoding, predefined response coverage

### Key Details
- Sarvam TTS WebSocket endpoint: `wss://api.sarvam.ai/text-to-speech/ws` with model `bulbul:v3`
- P0 languages: English (en-IN), Hindi (hi-IN), Telugu (te-IN); P1/P2: Urdu, Tamil, Kannada
- Configurable: speaker (default/friendly/professional), pace (slow/medium/fast), temperature (0.0-1.0)
- Output format: WAV/PCM for mobile playback
- Circuit breaker wraps all synthesis calls; mock TTS provides audio without API calls when circuit opens
- Mock client simulates 200-500ms network delay and returns pre-recorded WAV for common phrases
- 4xx errors do not count toward circuit breaker threshold

### Superseded by Phase 11
Phase 11 replaced the WebSocket voice transport with LiveKit SFU architecture. The TTS client is **still actively reused** — the LiveKit agent's `publisherTTSHandler` calls the TTS client to synthesize responses, then publishes the resulting PCM audio to LiveKit rooms via `PCMLocalTrack`. The `synthesizeResponse` and `handleUtterance` functions thread the TTS client through the audio publish pipeline.
