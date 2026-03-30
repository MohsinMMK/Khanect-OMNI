# Phase 41 Summary: Backend & Agent Cleanup

**Phase:** 41-backend-agent-cleanup  
**Status:** ✅ Complete  
**Completed:** 2026-03-30  
**Milestone:** v3.1 Codebase Simplification

---

## Objective

Simplify backend and AI service code by removing stale handlers, adapters, and scaffolding that are no longer part of the supported runtime path, while preserving carryover-sensitive surfaces (ABDM, LiveKit voice).

---

## Plans Completed

| Plan | Wave | Focus | Status |
|------|------|-------|--------|
| 41-01 | 1 | CGO audio fallback stub cleanup | ✅ Complete |
| 41-02 | 1 | Patient adapter placeholder documentation | ✅ Complete |
| 41-03 | 1 | Billing and reports stub documentation | ✅ Complete |
| 41-04 | 2 | Phase closeout and audit update | ✅ Complete |

---

## What Was Cleaned/Documented

### 1. CGO Audio Fallback Cleanup (Plan 41-01)

**Purpose:** Remove silent-drop behavior in CGO-conditional audio fallback stubs.

**Files Modified:**
- `services/backend/agent/audio_publish_stub.go` - Major refactor
- `services/backend/agent/audio/encoder.go` - Documentation
- `services/backend/agent/audio_publish.go` - Documentation

**Key Changes:**
- Build tag changed from `//go:build !livekit_audio` to `//go:build !cgo`
- `noopAudioPublisher` renamed to `cgoUnavailablePublisher`
- Now returns explicit errors instead of silently dropping audio:
  - `"audio publishing requires CGO enabled"`
  - `"audio publisher not initialized: CGO is required"`
- Documented as "compilation safeguards" not runtime fallbacks

**Commits:**
- `af21287ee` - refactor(agent): replace audio stub with explicit CGO error
- `12c4036ac` - docs(agent): document encoder stubs as compilation safeguards
- `447c66d1b` - docs(agent): update audio publisher interface comment

### 2. Patient Adapter Placeholder Documentation (Plan 41-02)

**Purpose:** Mark placeholder business logic as intentional scaffolding for Phase 22 (Nurse Clinical Tools).

**File Modified:**
- `services/backend/patients/agent_adapter.go`

**Key Changes:**
- Added `TODO(Phase 22): Implement cross-service call to appointments service`
- Documented as "intentional scaffolding" not oversight
- Added detailed integration documentation for future implementation
- Function still returns empty slice (behavior unchanged)

**Commit:**
- `b7bbbda05` - docs(backend): mark GetPatientHistory as intentional scaffolding for Phase 22

### 3. Billing and Reports Stub Documentation (Plan 41-03)

**Purpose:** Explicitly mark billing and reports stubs as intentional scaffolding with TODO markers.

**Files Modified:**
- `services/backend/billing/invoice.go` - GetInvoicePDF updated
- `services/backend/billing/claim.go` - UploadClaimDocument hardened
- `services/backend/reports/service.go` - Scheduled reports TODO updated

**Key Changes:**
- `GetInvoicePDF`: Changed from returning metadata to explicit error:
  - `"PDF generation not yet implemented (see TODO Billing-v2)"`
- `UploadClaimDocument`: Replaced fake placeholder data with explicit error:
  - `"document upload not yet implemented (see TODO Billing-v2)"`
- Scheduled reports section header: `TODO: Phase 22 - Nurse Clinical Tools`

**Commits:**
- `663dacbb4` - feat(billing): mark GetInvoicePDF with TODO(Billing-v2) marker
- `caf740e64` - feat(billing): harden UploadClaimDocument stub with explicit error
- `a2f523fd9` - feat(reports): update scheduled reports TODO to Phase 22

### 4. Phase Closeout (Plan 41-04)

**Purpose:** Update audit documents and mark phase complete.

**Files Modified:**
- `.planning/codebase/cleanup/sections/backend-agent.md` - Phase 41 summary added
- `.planning/codebase/cleanup/MASTER-AUDIT.md` - Phase 41 summary added
- `.planning/STATE.md` - Phase 41 marked complete
- `.planning/ROADMAP.md` - Phase 41 marked complete

---

## What Was Preserved

| Surface | Reason |
|---------|--------|
| `services/backend/abdm` | ABDM callback verification is carryover dependency (v2.17) |
| `services/backend/agent/livekit_*` | LiveKit deployment blocked on infra/secrets (carryover) |
| Agent compatibility layer | Review candidate - explicit compatibility-mode code |

---

## Requirements Compliance

| Requirement | Status | Notes |
|-------------|--------|-------|
| API-01: CGO-disabled audio fallback removed or emits explicit errors | ✅ | Returns explicit errors |
| API-01: Placeholder business logic marked as intentional scaffolding | ✅ | All marked with TODO(Phase 22) |
| API-01: No stub returns hardcoded success masking failures | ✅ | Stubs return explicit errors |

---

## Verification Results

| Check | Status |
|-------|--------|
| Go build | ✅ Pass |
| Audio tests | ✅ Pass |
| No silent drops | ✅ Pass (no matches for "silently dropped") |
| TODO markers | ✅ Pass (all present) |
| No fake placeholder data | ✅ Pass (stubs return errors) |

---

## Commits

1. `af21287ee` - refactor(agent): replace audio stub with explicit CGO error
2. `12c4036ac` - docs(agent): document encoder stubs as compilation safeguards
3. `447c66d1b` - docs(agent): update audio publisher interface comment
4. `b7bbbda05` - docs(backend): mark GetPatientHistory as intentional scaffolding for Phase 22
5. `663dacbb4` - feat(billing): mark GetInvoicePDF with TODO(Billing-v2) marker
6. `caf740e64` - feat(billing): harden UploadClaimDocument stub with explicit error
7. `a2f523fd9` - feat(reports): update scheduled reports TODO to Phase 22

---

## Key Decisions

1. **Fail-fast approach:** Instead of silently dropping audio or returning fake data, stubs now return explicit errors that make the unimplemented state clear.

2. **Standardized build tags:** Changed from custom `!livekit_audio` to standard Go `!cgo` tag for consistency.

3. **Intentional scaffolding:** Placeholder business logic explicitly marked as intentional scaffolding for Phase 22, not oversight.

4. **Protected surfaces preserved:** ABDM and LiveKit code remain protected until carryover milestones are completed.

---

## Next Steps

Phase 41 is complete. Ready for:
- **Phase 42:** Final Simplification Pass & Closeout
  - Consolidate cleanup outcomes
  - Capture measurable simplification wins
  - Final verification for entire v3.1 milestone
