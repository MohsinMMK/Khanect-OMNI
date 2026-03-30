# Backend and Agent Inventory

This section records the current role, evidence tier, status, reason, and verification command for backend and AI-service cleanup candidates. Later cleanup work must preserve carryover-sensitive services such as ABDM, LiveKit voice, and auth/runtime compatibility until replacement proof exists.

## Phase 41 Summary (Completed 2026-03-30)

Phase 41 (Backend & Agent Cleanup) completed with the following changes:

### CGO Audio Fallback Cleanup (Plan 41-01)

**Files Modified:**
- `services/backend/agent/audio_publish_stub.go` - Major refactor: explicit errors, standard `!cgo` tag
- `services/backend/agent/audio/encoder.go` - Documentation: compilation safeguard comments
- `services/backend/agent/audio_publish.go` - Documentation: updated interface comments

**Changes:**
- Changed build tag from `//go:build !livekit_audio` to `//go:build !cgo` (standard Go convention)
- Renamed `noopAudioPublisher` to `cgoUnavailablePublisher`
- `newAudioPublisher()` now returns explicit error: `"audio publishing requires CGO enabled"`
- `WritePCM()` now returns explicit error: `"audio publisher not initialized: CGO is required"`
- No more silent audio drop behavior

**Commits:**
- `af21287ee` - refactor(agent): replace audio stub with explicit CGO error
- `12c4036ac` - docs(agent): document encoder stubs as compilation safeguards
- `447c66d1b` - docs(agent): update audio publisher interface comment

### Patient Adapter Placeholder Documentation (Plan 41-02)

**File Modified:**
- `services/backend/patients/agent_adapter.go`

**Changes:**
- Added `TODO(Phase 22): Implement cross-service call to appointments service`
- Documented as "intentional scaffolding" not an oversight
- Added detailed integration documentation for future Phase 22 implementation
- Behavior unchanged (still returns empty slice for voice agent context)

**Commit:**
- `b7bbbda05` - docs(backend): mark GetPatientHistory as intentional scaffolding for Phase 22

### Billing and Reports Stub Documentation (Plan 41-03)

**Files Modified:**
- `services/backend/billing/invoice.go` - GetInvoicePDF now returns explicit error with TODO marker
- `services/backend/billing/claim.go` - UploadClaimDocument now returns explicit error with TODO marker
- `services/backend/reports/service.go` - Scheduled reports TODO updated from Phase 16 to Phase 22

**Changes:**
- `GetInvoicePDF`: Changed from returning `s.GetInvoice(ctx, id)` to explicit error with `TODO(Billing-v2)` marker
- `UploadClaimDocument`: Replaced fake placeholder data with explicit error with `TODO(Billing-v2)` marker
- Scheduled reports section header updated to `TODO: Phase 22 - Nurse Clinical Tools`

**Commits:**
- `663dacbb4` - feat(billing): mark GetInvoicePDF with TODO(Billing-v2) marker
- `caf740e64` - feat(billing): harden UploadClaimDocument stub with explicit error
- `a2f523fd9` - feat(reports): update scheduled reports TODO to Phase 22

### Verification Results

| Check | Status | Notes |
|-------|--------|-------|
| Build verification | ✅ Pass | `go build ./...` succeeds |
| Audio tests | ✅ Pass | `go test ./agent/audio/...` passes |
| TODO markers present | ✅ Pass | All files have appropriate TODO markers |
| No silent audio drop | ✅ Pass | No `silently dropped` patterns remain |
| No fake placeholder data | ✅ Pass | Stubs now return explicit errors |

## Current Inventory

| Path or Group | Current Role | Evidence Tier | Status | Reason / Dependency | Verification |
|---------------|--------------|---------------|--------|---------------------|--------------|
| `services/backend` | Encore backend and service root | `build-backed` | `protected` | Go module, Encore verification, and milestone carryover work all still depend on this tree; broad deletion here is unsafe | `cd services/backend && go build ./...` |
| `services/backend/abdm` | ABDM integration and callback handling | `build-backed` | `protected` | ABDM callback verification is still an open carryover dependency, so these files are blocked from cleanup without replacement proof | `findstr /s "ABDM" services/backend/abdm docs/operations/abdm` |
| `services/backend/agent/livekit_*` and related voice gateway files | Voice gateway and LiveKit runtime | `build-backed` | `protected` | LiveKit deployment is still blocked on infra and secrets, which makes these files undeployed but not dead; Phase 41 must preserve them unless the voice path is explicitly retired | `findstr /s "LiveKit voice" services/backend/agent docs/operations/voice` |
| Agent compatibility query and identity surfaces (`api.go`, `query.go`, `context.go`) | Deterministic compatibility-mode endpoints and role normalization | `build-backed` | `review` | These files explicitly reference compatibility mode and `compat-deterministic` behavior, so they are strong cleanup-review surfaces once the fully wired agent runtime is proven | `findstr /s "compat compatibility compat-deterministic" services/backend/agent/api.go services/backend/agent/query.go services/backend/agent/context.go` |
| `services/backend/agent/audio/encoder.go` and non-CGO audio fallback surfaces | Stubbed or degraded voice-audio path | `build-backed` | `completed` | **Phase 41-01**: CGO audio fallback hardened to explicit errors. Stub implementations documented as compilation safeguards. | `findstr /s "cgoUnavailable" services/backend/agent/audio_publish_stub.go` |
| Backend placeholder or stub business logic (`billing`, `reports`, patient adapters) | Incomplete non-agent service paths | `build-backed` | `completed` | **Phase 41-02, 41-03**: Placeholder business logic marked with explicit TODO markers as intentional scaffolding for Phase 22 (Nurse Clinical Tools). Stubs return explicit errors instead of fake data. | `findstr /s "TODO(Phase 22) TODO(Billing-v2)" services/backend/billing services/backend/reports services/backend/patients` |

## Section Highlights

- Backend cleanup is blocked by carryover-sensitive surfaces more than by package-level dead code.
- The highest-signal review area is the AI compatibility layer, because it explicitly advertises compatibility or deterministic fallback behavior.
- ABDM and LiveKit code may look undeployed today, but both are protected until the carryover milestone says otherwise.
- **Phase 41 completed**: CGO audio fallback hardened, patient adapter documented, billing/reports stubs marked with TODOs.

## Remaining Review Candidates (Post-Phase 41)

These items remain as review candidates for future phases but are **not** approved for deletion:

1. **Agent compatibility layer** (`api.go`, `query.go`, `context.go`): Contains explicit compatibility-mode code that should be reviewed once the fully wired agent runtime is proven.

2. **ABDM integration** (`services/backend/abdm`): Protected until ABDM callback verification is completed as part of v2.17 carryover.

3. **LiveKit voice gateway** (`services/backend/agent/livekit_*`): Protected until LiveKit deployment is proven in production.

4. **Pricing placeholders** (`agent/pricing.go`): Placeholder pricing values marked as such - should be moved to configuration in future phase.

5. **Auth API placeholders** (`auth/api.go`): Placeholder values that can be overridden - should be reviewed for configuration-based approach.
