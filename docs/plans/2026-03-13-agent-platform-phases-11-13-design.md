# Agent Platform Phases 11-13 Design

**Scope:** Complete roadmap Phases 11-13 only. Keep Phase 14 deferred and Phase 15+ as backlog.

## Goal

Deliver the remaining in-app voice platform foundation by adding the voice gateway, then layering escalation/safety behavior, then integrating adapters and observability.

## Architecture

The voice flow remains mobile app to WebSocket to backend to Sarvam STT/TTS. The backend gateway is responsible for identity resolution, session lifecycle transitions, audio transport, and translating WebSocket messages into existing agent session and provider calls. Phase 12 extends the same gateway/session flow with escalation and safety decisions. Phase 13 adds domain adapters and observability around the established session pipeline instead of creating a parallel execution path.

## Phase Execution Loop

For each phase:

1. Write failing tests first.
2. Implement the minimum code to satisfy the phase acceptance signals.
3. Run targeted verification for the changed surface.
4. Check current-branch GitHub Actions status with `gh`.
5. If GitHub Actions are red, inspect logs, fix the failure, and recheck.
6. Update `.planning/config.json`, `.planning/REQUIREMENTS.md`, `.planning/ROADMAP.md`, `.planning/STATE.md`, and any milestone/project summary files impacted by the completed phase.
7. Start the next phase only after the phase is verified and the branch checks are green.

## Phase 11 Design

- Add a raw Encore WebSocket endpoint at `/api/ai/voice/stream`.
- Reuse `resolveIdentity` for tenant and user context.
- Create and persist a voice session through `VoiceSessionManager`.
- Accept structured WebSocket messages for session init, audio input, and client disconnect.
- Decode incoming Opus payloads to WAV before forwarding to the STT client.
- Stream STT transcript events and TTS audio responses back through the same WebSocket.
- Keep the initial gateway intentionally small: authentication, session lifecycle, audio ingress, provider handoff, and cleanup.

## Phase 12 Design

- Build escalation triggers on top of the Phase 11 event loop.
- Integrate safety screening before agent/tool execution and before outbound responses.
- Use in-app escalation messages for emergency and ambiguous scenarios.
- Persist escalation state in the voice session and include correlation identifiers in emitted events.

## Phase 13 Design

- Add adapters required for the voice flows that survive after the gateway is live.
- Add metrics, structured logs, and alert surfaces around session lifecycle, provider failures, and escalation events.
- Wire feature flags and cost/usage tracking only through the finalized gateway/session execution path.

## CI Gate

There is no open PR for the current branch, so the GitHub Actions gate for this pass is the latest runs for the current branch.
