---
phase: 10
plan: 10-01
title: Circuit Breaker Foundation
status: complete
completed: 2026-03-12
---

# Summary: Circuit Breaker Foundation

## What Was Done

Created a circuit breaker foundation for the agent service using `github.com/sony/gobreaker`, providing resilience against Sarvam STT/TTS provider failures with separate failure domains.

### Files Created
- `services/backend/agent/circuit_breaker.go` — `CircuitBreakerConfig`, `CircuitBreakers` struct (separate STT/TTS breakers), `DefaultCircuitBreakerConfig()`, `NewSTTCircuitBreaker()`, `NewTTSCircuitBreaker()`, `WithFallback[T]` generic helper, `IsCircuitOpen()` helper, `IsMockMode()` (checks `AI_PROVIDER_MODE` env var), environment-based config loading via `LoadCircuitBreakerConfig()`
- `services/backend/agent/circuit_breaker_test.go` — Tests for configuration, state transitions, independent STT/TTS breakers, 4xx vs 5xx error classification, fallback mechanism, and mock mode detection

### Key Details
- Default thresholds: 5 consecutive failures to trip, 60s statistical window, 30s open-state timeout, 3 max requests in half-open
- STT and TTS breakers are fully independent (one can trip without affecting the other)
- 4xx client errors do not count toward failure threshold; only 5xx/connection errors trip the breaker
- `OnStateChange` callback emits metrics on circuit state transitions
- All thresholds configurable via environment variables (`CIRCUIT_BREAKER_STT_FAILURE_THRESHOLD`, etc.)

### Superseded by Phase 11
Phase 11 replaced the WebSocket voice transport with LiveKit SFU architecture. However, the circuit breaker foundation is **still actively reused** by the LiveKit-based agent service — STT/TTS calls in the Genkit voice pipeline continue to be wrapped by circuit breakers, and the deterministic keyword fallback leverages the mock/fallback infrastructure built here.
