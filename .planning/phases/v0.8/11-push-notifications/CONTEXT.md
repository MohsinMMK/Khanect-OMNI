# Phase 11: Push Notifications — Context

> Synthesized from local codebase audit.  
> Date: 2026-05-08 | Milestone: v0.8

---

## Goal

Harden push notification infrastructure across both mobile apps and backend. Extract shared push utilities, add staff app parity, and create in-app notification center.

**Out of scope:**
- Firebase Cloud Messaging native setup (deferred to v0.9)
- Rich media notifications (images, actions)
- Push notification A/B testing

---

## Current State

### Mobile Patient App
- `apps/mobile-patient/src/lib/push.ts` — token registration, unregistration, deep link extraction
- `apps/mobile-patient/src/lib/pushPermissions.ts` — permission helper with iOS provisional support
- `apps/mobile-patient/src/lib/notifications.ts` — appointment reminder scheduling (24h + 1h before)
- Registration wired in `_layout.tsx`
- Deep link tap-to-navigate wired in `_layout.tsx`

### Mobile Staff App
- `apps/mobile-staff/src/lib/push.ts` — token registration, unregistration, deep link extraction
- **NO** `pushPermissions.ts` (inline helper only)
- **NO** appointment reminder scheduling
- Registration wired in `_layout.tsx`
- Deep link tap-to-navigate wired in `_layout.tsx`

### Backend
- tRPC routes: `mobile.push.register` and `mobile.push.unregister`
- `packages/api-client/src/schemas.ts` has `mobilePushRegisterInputSchema` and `mobilePushUnregisterInputSchema`
- Go handlers exist (seen in mobile/api.go or similar)

---

## Requirements (REQ-IDs)

### Wave 1: Shared Push Utilities + Staff Parity
- **REQ-PUSH01**: Extract shared push permission helper to `packages/shared/src/push/permissions.ts`
- **REQ-PUSH02**: Refactor patient app to use shared permission helper
- **REQ-PUSH03**: Refactor staff app to use shared permission helper (remove inline)
- **REQ-PUSH04**: Add `apps/mobile-staff/src/lib/notifications.ts` with task reminder scheduling
- **REQ-PUSH05**: Add badge count management to both apps (`expo-notifications.setBadgeCountAsync`)

### Wave 2: Backend Push Service Hardening
- **REQ-PUSH06**: Verify backend push register/unregister endpoints validate tokens
- **REQ-PUSH07**: Add push token deduplication (same token, different user)
- **REQ-PUSH08**: Add push delivery logging (success/failure tracking)
- **REQ-PUSH09**: Add push rate limiting (max 10 push/sec per tenant)

### Wave 3: Notification Center UI + Tests
- **REQ-PUSH10**: Create `apps/mobile-patient/src/components/notifications/NotificationCenter.tsx`
- **REQ-PUSH11**: Create `apps/mobile-staff/src/components/notifications/NotificationCenter.tsx`
- **REQ-PUSH12**: Add notification count badge to tab bars
- **REQ-PUSH13**: Push permission tests
- **REQ-PUSH14**: Notification scheduling tests

---

## Verification Gate

Before marking complete:
1. Both apps typecheck
2. Push permissions compile from shared package
3. Staff app has notification scheduling
4. Backend push endpoints validate tokens
5. Notification center UI renders
6. Tests pass

---

*Next step: PLAN — create implementation plan with DAG and wave breakdown*
