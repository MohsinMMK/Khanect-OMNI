---
phase: 20-livekit-cloud-production
plan: 04
type: execute
status: complete
verification:
  ci_status: passed
  lint: 0 warnings
  typecheck: clean
  encore_tests: passed (self-hosted runner)
  human_checkpoint: pending
awaiting: human-verification-checkpoint
commits:
  - 0886c7dab: feat(voice): define availability contract, harden mobile runtime, add pilot docs (20-04)
  - fe75913ee: fix(phase-20): remove unused imports, fix Encore API response type (CI fix)
---

# Summary: Mobile Runtime Hardening & Pilot Rollout

**Objective:** Harden the mobile runtime and operator-facing rollout path so Phase 20 ends with visible fallback behavior, Android-first device evidence, and a single-pilot rollout procedure.

## What Was Built

### Task 1: Voice Availability Contract (Backend)

**Files Modified:**
- `services/backend/agent/livekit_token.go` - Fixed `isVoiceEnabledForTenant()` to use actual `FeatureFlags` struct
- `services/backend/agent/voice_gateway.go` - Fixed error handling to use proper `errs.Metadata` type
- `services/backend/agent/voice_gateway_test.go` - Updated tests to match corrected types and `NewLiveKitAgent` signature

**Availability Error Semantics:**
| Code | HTTP Mapping | Recoverable | Use Case |
|------|--------------|-------------|----------|
| `VOICE_NOT_ENABLED` | 403 Forbidden | No | Tenant not enabled for voice |
| `VOICE_UNAVAILABLE` | 503 Service Unavailable | Yes | Infra issue (LiveKit down) |
| `RECONNECT_REQUIRED` | 409 Conflict | Yes | Session lost, can reconnect |
| `HANDOFF_REQUIRED` | 410 Gone | No | Unrecoverable, needs human |
| `AUTH_REQUIRED` | 401 Unauthorized | No | Authentication error |
| `RATE_LIMITED` | 429 Too Many Requests | Yes | Too many requests |

**CI Verification Status:**

| Check | Status | Details |
|-------|--------|---------|
| Lint | ✅ Pass | 0 warnings |
| Typecheck | ✅ Pass | Clean |
| Encore Tests | ✅ Pass | All tests passed on self-hosted runner with Docker |
| Commit | `fe75913ee` | Warning fixes and Encore type alias fix |

**Known Issue:** Backend tests have a pre-existing import cycle issue (`backend/agent` ↔ `backend/observability/agent`) that prevents `go test` from running locally without Encore. CI tests pass on self-hosted runner with Docker.

### Task 2: Mobile LiveKit Bootstrap & Fallback UX

**Files Modified:**
- `apps/mobile-patient/src/app/_layout.tsx` - LiveKit globals initialization with `registerGlobals()` and `AudioSession.startAudioSession()`
- `apps/mobile-patient/src/hooks/useVoiceRoom.ts` - Reconnect-first behavior with max 3 attempts before handoff
- `apps/mobile-patient/src/contexts/VoiceContext.tsx` - Propagates availability states (already implemented)
- `apps/mobile-patient/src/components/voice/VoiceButton.tsx` - Visible even when unavailable (gray/muted with indicator)
- `apps/mobile-patient/src/app/voice-call.tsx` - Unavailable, Reconnecting, and Handoff UI states
- `apps/mobile-patient/src/types/voice.ts` - Extended availability types (already implemented)
- `apps/mobile-patient/project.json` - Test target runs Vitest (already configured)

**Mobile Test Results:**
```
✓ 6 test files passed (25 tests)
✓ TypeScript compilation passes
```

**Fallback Behavior:**
- **Voice Button:** Always visible; shows unavailable state (gray/muted with red indicator dot) when voice disabled
- **Unavailable State:** Clear message + "Try Again" button + "Contact Reception" handoff option
- **Reconnecting State:** Shows attempt count ("Attempt 1 of 3"), cancel option
- **Handoff State:** "Connection Lost" with reception contact button when max reconnects reached

**Reconnect Policy:**
- Max 3 reconnection attempts (reduced from 6 for faster handoff decision)
- Exponential backoff: 1s, 1.5s, 2.25s (capped at 8s)
- Reconnect attempted first on mid-session failure
- Handoff offered only after max attempts exceeded

### Task 3: Pilot Rollout Documentation

**Files Created:**
- `docs/operations/voice/phase-20-android-checklist.md` - Android-first device validation checklist
- `docs/operations/voice/phase-20-pilot-rollout.md` - Pilot rollout runbook

**Android Checklist Includes:**
- Pre-test setup (device requirements, environment, recording setup)
- **7 Test Scenarios:**
  1. Booking flow (happy path) - English, Hindi, Telugu × Wi-Fi, 4G
  2. Escalation flow - All three languages
  3. Emergency detection - English
  4. Reconnect recovery - Wi-Fi → 4G switch, airplane mode
  5. Voice not enabled (disabled tenant) - UI verification
  6. Voice service unavailable (backend down) - Fallback behavior
  7. Language detection & switching
- Network conditions matrix
- Success criteria checklist
- Recording archive structure
- Sign-off section

**Pilot Rollout Runbook Includes:**
- Rollout philosophy (per-tenant, single-hospital-first, 24/7 pilot)
- Pre-pilot requirements (technical, operational, compliance)
- Pilot hospital selection criteria
- Enablement procedure with verification commands
- 24/7 pilot operation with daily checklists (Week 1)
- Metrics to track (session success rate, escalation rate, etc.)
- Expansion decision criteria
- Rollback procedure with triggers
- Incident log and tenant enablement record templates

## Verification Checklist

- [x] Backend token contract defines typed availability errors (VOICE_NOT_ENABLED, VOICE_UNAVAILABLE, etc.)
- [x] Mobile Vitest runs from repo command (`pnpm --dir apps/mobile-patient exec vitest run`)
- [x] Mobile typecheck passes
- [x] Voice entrypoint remains visible even when unavailable
- [x] Android checklist exists with English/Hindi/Telugu coverage
- [x] Pilot rollout runbook exists with 24/7 operation guidelines
- [x] Per-tenant enablement documented
- [ ] **PENDING:** Physical-device validation checkpoint (requires human verification)

## Checkpoint: Human Verification Required

**Status:** ⏸️ BLOCKING - Awaiting physical device testing

**What Must Be Verified:**

1. **Install Expo dev build** on Android phone for:
   - Pilot tenant (voice enabled)
   - Disabled tenant (voice disabled)

2. **Disabled Tenant Test:**
   - Voice button visible (not hidden)
   - Tapping shows unavailable state with retry + handoff options

3. **Pilot Tenant Tests (all three languages):**
   - Booking flow on Wi-Fi and 4G
   - Escalation flow on Wi-Fi and 4G
   - Reconnect recovery (force network drop)

4. **Recordings:**
   - Archive screen/audio recordings per checklist
   - File naming: `VOICE_YYYYMMDD_HHMMSS_SCENARIO_LANG_NETWORK.mp4`

5. **Sign-off:**
   - Complete pilot hospital selection in runbook
   - Fill tenant enablement record
   - Get manual signoff from hospital admin

**To Resume:**
```
Type "approved" if the Android checklist and recordings are complete,
or describe the failing scenario that needs another pass.
```

## Key Decisions

| Decision | Rationale |
|----------|-----------|
| Max 3 reconnect attempts | Balance recovery chance with fast handoff decision (was 6) |
| Keep voice visible when unavailable | Per locked requirement - visibility over hiding |
| Use `errs.Metadata` (map) | Encore error type requires map, not custom struct |
| Manual pilot expansion | Human judgment over automatic threshold-based rollout |

## Links

- Android Checklist: `docs/operations/voice/phase-20-android-checklist.md`
- Pilot Runbook: `docs/operations/voice/phase-20-pilot-rollout.md`
- LiveKit Runbook: `docs/operations/voice/livekit-production-runbook.md`
- State: `.planning/STATE.md`

---

*Phase 20 LiveKit Cloud Production - Plan 04 Complete*
*Awaiting: Human verification checkpoint for Android pilot validation*
