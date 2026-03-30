# Backend and Agent Inventory

This section records the current role, evidence tier, status, reason, and verification command for backend and AI-service cleanup candidates. Later cleanup work must preserve carryover-sensitive services such as ABDM, LiveKit voice, and auth/runtime compatibility until replacement proof exists.

| Path or Group | Current Role | Evidence Tier | Status | Reason / Dependency | Verification |
|---------------|--------------|---------------|--------|---------------------|--------------|
| `services/backend` | Encore backend and service root | `build-backed` | `protected` | Go module, Encore verification, and milestone carryover work all still depend on this tree; broad deletion here is unsafe | `cd services/backend && go test ./...` |
| `services/backend/abdm` | ABDM integration and callback handling | `build-backed` | `protected` | ABDM callback verification is still an open carryover dependency, so these files are blocked from cleanup without replacement proof | `rg -n "ABDM" services/backend/abdm docs/operations/abdm` |
| `services/backend/agent/livekit_*` and related voice gateway files | Voice gateway and LiveKit runtime | `build-backed` | `protected` | LiveKit deployment is still blocked on infra and secrets, which makes these files undeployed but not dead; Phase 41 must preserve them unless the voice path is explicitly retired | `rg -n "LiveKit|voice" services/backend/agent docs/operations/voice` |
| Agent compatibility query and identity surfaces (`api.go`, `query.go`, `context.go`) | Deterministic compatibility-mode endpoints and role normalization | `build-backed` | `review` | These files explicitly reference compatibility mode and `compat-deterministic` behavior, so they are strong cleanup-review surfaces once the fully wired agent runtime is proven | `rg -n "compat|compatibility mode|compat-deterministic" services/backend/agent/api.go services/backend/agent/query.go services/backend/agent/context.go` |
| `services/backend/agent/audio/encoder.go` and non-CGO audio fallback surfaces | Stubbed or degraded voice-audio path | `candidate-only` | `review` | Stub implementations and silent-drop fallbacks are visible, but cleanup cannot remove them until the supported voice publish/encode path is confirmed across deployment targets | `rg -n "stub|ErrEncodingNotImplemented|silently drops audio" services/backend/agent/audio/encoder.go services/backend/agent/audio_publish.go services/backend/agent/audio_publish_stub.go` |
| Backend placeholder or stub business logic (`billing`, `reports`, patient adapters) | Incomplete non-agent service paths | `candidate-only` | `review` | Stub invoice, claim, scheduled-report, and patient adapter paths should be audited in Phase 41, but they may still be intentional scaffolding rather than safe removals | `rg -n "stub|placeholder" services/backend/billing services/backend/reports services/backend/patients` |

## Section Highlights

- Backend cleanup is blocked by carryover-sensitive surfaces more than by package-level dead code.
- The highest-signal review area is the AI compatibility layer, because it explicitly advertises compatibility or deterministic fallback behavior.
- ABDM and LiveKit code may look undeployed today, but both are protected until the carryover milestone says otherwise.
