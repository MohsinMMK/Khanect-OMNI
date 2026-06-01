# Agent / LiveKit Hotspot Review

## Graph Summary

- Batch: `graphify-out/batches/backend-agent`
- Corpus: 90 files, ~61,948 words
- Graph: 1324 nodes, 2843 edges, 43 communities
- Second largest backend graph after inpatient.

## File Scale

Largest files:

- `api.go` — 896 LOC
- `voice_gateway_test.go` — 862 LOC
- `voice_session.go` — 741 LOC
- `stt_client_test.go` — 716 LOC
- `escalation_test.go` — 671 LOC
- `tts_client.go` — 601 LOC
- `livekit_agent.go` — 596 LOC
- `stt_client.go` — 542 LOC
- `genkit_voice_pipeline.go` — 418 LOC

## Findings

### AG-1 — Test coverage exists for key voice edges

Observed test coverage includes:

- LiveKit config env loading and partial config errors
- voice gateway fake session/transcriber/synthesizer flows
- escalation trigger and invalid state transition
- STT/TTS config and mock behavior
- context manager budget and summarization behavior
- circuit breaker

This is healthier than expected for a large agent service.

### AG-2 — Voice session + gateway are primary operational risk

Hot files:

- `voice_session.go`
- `voice_gateway_test.go`
- `livekit_agent.go`
- `livekit_token.go`
- `genkit_voice_pipeline.go`

Risk zones:

- token/session expiry
- invalid state transitions
- LiveKit env/config drift
- STT/TTS stream failures
- fallback response leaking internals
- escalation during non-ready states

### AG-3 — Fallback behavior must stay safe

`genkit_voice_pipeline.go` returns fallback response when generation fails. Need ensure no internal errors/PHI leakage in voice output.

### AG-4 — LiveKit config tests are present

Good coverage around missing/partial env. Add production-shape config tests if not already using real self-hosted URL patterns.

## Recommended Next Code Work

1. Add test: LiveKit token TTL and room identity constraints.
2. Add test: voice pipeline generation error returns safe fallback text, not raw error.
3. Add test: STT stream error closes session or reports safe error state.
4. Add test: escalation cannot occur from connecting state (appears present) and can occur from active state.
5. Add runbook check: production env includes `LIVEKIT_URL`, API key/secret, TURN settings.

## Refactor Guidance

- Do not split `voice_gateway_test.go` first; it acts as integration harness.
- Prefer extracting small interfaces around token creation and LiveKit room creation if tests become brittle.
- Keep safety/escalation checks before tool execution in pipeline.
