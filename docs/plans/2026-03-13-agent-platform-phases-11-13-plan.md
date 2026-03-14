# Agent Platform Phases 11-13 Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Complete the remaining immediate in-app voice platform phases with verification and branch-level GitHub Actions checks after each phase.

**Architecture:** Build the WebSocket gateway first, extend it with escalation and safety behavior second, and only then wire adapters and observability onto the stable session pipeline. Update the `.planning` root files after each verified phase so the roadmap state matches the codebase.

**Tech Stack:** Go 1.24, Encore raw endpoints, gorilla/websocket, Sarvam STT/TTS clients, PostgreSQL repository, GitHub CLI.

---

### Task 1: Phase 11 voice gateway test surface

**Files:**
- Create: `services/backend/agent/voice_gateway_test.go`
- Modify: `services/backend/agent/service.go`
- Modify: `services/backend/agent/api.go`

**Step 1: Write the failing test**

- Add tests that prove the gateway:
  - rejects missing identity
  - creates a session on connect
  - emits a session-ready message
  - cleans up on disconnect

**Step 2: Run test to verify it fails**

Run: `go test ./services/backend/agent/...`

**Step 3: Write minimal implementation**

- Add the Phase 11 gateway entry point and only the dependencies needed for the tests to pass.

**Step 4: Run test to verify it passes**

Run: `go test ./services/backend/agent/...`

**Step 5: Phase verification**

- Check current-branch GitHub Actions status with `gh`.
- If red, inspect logs and fix.

### Task 2: Phase 11 audio and transcript loop

**Files:**
- Modify: `services/backend/agent/voice_gateway.go`
- Modify: `services/backend/agent/voice_gateway_test.go`
- Modify: `services/backend/agent/service.go`

**Step 1: Write the failing test**

- Add tests for:
  - audio message handling
  - Opus-to-WAV forwarding into STT
  - transcript event emission
  - response audio event emission

**Step 2: Run test to verify it fails**

Run: `go test ./services/backend/agent/...`

**Step 3: Write minimal implementation**

- Connect the gateway to the existing STT/TTS clients and codec helpers.

**Step 4: Run test to verify it passes**

Run: `go test ./services/backend/agent/...`

**Step 5: Planning update**

- Update `.planning` root files for Phase 11 completion.

### Task 3: Phase 12 escalation and safety

**Files:**
- Create: `services/backend/agent/escalation.go`
- Create: `services/backend/agent/escalation_test.go`
- Modify: `services/backend/agent/voice_gateway.go`
- Modify: `services/backend/agent/safety.go`
- Modify: `.planning/REQUIREMENTS.md`
- Modify: `.planning/ROADMAP.md`
- Modify: `.planning/STATE.md`

**Step 1: Write the failing test**

- Add tests for emergency detection, low-confidence escalation, repeated-failure escalation, and safe outbound handling.

**Step 2: Run test to verify it fails**

Run: `go test ./services/backend/agent/...`

**Step 3: Write minimal implementation**

- Add escalation state transitions and WebSocket escalation events.

**Step 4: Run test to verify it passes**

Run: `go test ./services/backend/agent/...`

**Step 5: Phase verification**

- Recheck GitHub Actions and update `.planning` root files for Phase 12.

### Task 4: Phase 13 adapters and observability

**Files:**
- Create: `services/backend/appointments/agent_adapter.go`
- Create: `services/backend/patients/agent_adapter.go`
- Create: `services/backend/observability/agent/metrics.go`
- Create: `services/backend/observability/agent/logging.go`
- Create: `services/backend/observability/agent/alerts.go`
- Modify: `services/backend/agent/service.go`
- Modify: `services/backend/agent/voice_gateway.go`
- Modify: `.planning/PROJECT.md`
- Modify: `.planning/MILESTONES.md`
- Modify: `.planning/REQUIREMENTS.md`
- Modify: `.planning/ROADMAP.md`
- Modify: `.planning/STATE.md`

**Step 1: Write the failing test**

- Add tests proving adapter invocation, metrics/log emission, and feature-gated observability behavior.

**Step 2: Run test to verify it fails**

Run: `go test ./services/backend/agent/...`

**Step 3: Write minimal implementation**

- Add only the adapter and observability hooks needed to satisfy the tests and acceptance signals.

**Step 4: Run test to verify it passes**

Run: `go test ./services/backend/agent/...`

**Step 5: Phase verification**

- Recheck GitHub Actions and update `.planning` root files for Phase 13.
