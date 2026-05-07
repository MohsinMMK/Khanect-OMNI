# Phase 01: Mobile Patient Auth — Context

> Synthesized from parallel research, local codebase audit, and risk assessment.  
> Date: 2026-05-08 | Milestone: v0.8

---

## Goal

Implement production-ready patient authentication for `apps/mobile-patient` with:
- Password login + signup (existing, harden)
- Biometric login (Face ID / fingerprint) with real credential binding
- Secure token storage and automatic refresh
- Offline mode with graceful degradation
- DPDP-compliant consent flow for biometric use
- Auth test coverage (target 80%+)

---

## Current State

The mobile-patient app has a **functional but incomplete auth stack**:

| Component | Status | Gap |
|-----------|--------|-----|
| Password login | ✅ Working | Missing "Forgot password" flow |
| Signup + tenant select | ✅ Working | No email verification polling |
| Supabase Auth | ✅ Working | Single identity provider (no fallback) |
| `expo-secure-store` token persistence | ✅ Working | Dual overlapping modules (`token.ts` + `auth-client.ts`) |
| Periodic token refresh | ✅ Working | Race condition on concurrent refresh |
| Biometric UI | ⚠️ Stub only | Shows toast but does NOT authenticate |
| Offline auth | ❌ Missing | Hard sign-out on network failure |
| DPDP consent | ❌ Missing | No biometric consent screen |
| OpenFGA mobile | ❌ Missing | RBAC only, no per-resource auth |
| Auth tests | ❌ Zero | No test coverage |

**Key files:**
- `apps/mobile-patient/src/app/login.tsx` — login screen
- `apps/mobile-patient/src/app/signup.tsx` — signup screen
- `apps/mobile-patient/src/stores/authStore.ts` — Zustand auth state
- `apps/mobile-patient/src/lib/auth/token-storage.ts` — secure store primitives
- `apps/mobile-patient/src/lib/auth/token.ts` — gateway token manager
- `apps/mobile-patient/src/lib/auth/auth-client.ts` — authenticated fetch (legacy overlap)
- `apps/mobile-patient/src/lib/auth/useAuth.ts` — auth lifecycle hook
- `apps/mobile-patient/src/hooks/useBiometricAuth.ts` — biometric stub
- `apps/mobile-patient/src/lib/trpc/client.ts` — tRPC client
- `services/backend/auth/` — Go auth gateway
- `services/backend/mobile/` — Go mobile service

---

## Requirements (REQ-IDs)

### Authentication Core
- **REQ-A01**: Password login with email + password via Supabase Auth
- **REQ-A02**: Signup with tenant selection, email verification alert
- **REQ-A03**: "Forgot password" flow — Supabase `resetPasswordForEmail`
- **REQ-A04**: Biometric login with real credential binding (not placebo)
- **REQ-A05**: Biometric fallback to password when hardware unavailable
- **REQ-A06**: Biometric revocation on password change / sign out all devices

### Token & Session
- **REQ-T01**: Access token + refresh token stored in `expo-secure-store`
- **REQ-T02**: Atomic token storage (single JSON blob, not parallel keys)
- **REQ-T03**: Automatic refresh with request queuing (dedupe concurrent refreshes)
- **REQ-T04**: Refresh at 10 min before expiry (not 5 min)
- **REQ-T05**: Graceful degradation on network failure (offline mode, not hard logout)
- **REQ-T06**: Silent refresh on app foreground

### Security & Compliance
- **REQ-S01**: DPDP explicit consent screen before enabling biometric login
- **REQ-S02**: Consent withdrawal path (Profile → Security → Disable Biometric)
- **REQ-S03**: Audit log of biometric attempts sent to backend
- **REQ-S04**: No raw biometric data stored (OS Secure Enclave/TEE only)
- **REQ-S05**: Tenant ID derived from JWT claims, not client header
- **REQ-S06**: Client-side claim verification (decode JWT payload, assert tenant match)

### Offline & Cache
- **REQ-O01**: Offline mode banner instead of login redirect on network blip
- **REQ-O02**: Cached data access when offline (read-only)
- **REQ-O03**: Tenant-scoped cache keys (`tenant:{id}:key`)

### Tests
- **REQ-TEST01**: Unit tests for `token.ts` (refresh, expiry, headers)
- **REQ-TEST02**: Unit tests for `useAuth.ts` (state changes, lifecycle)
- **REQ-TEST03**: Component tests for `login.tsx` (form validation, error states)
- **REQ-TEST04**: Integration test for biometric flow (mock `expo-local-authentication`)

---

## Architecture Decisions

1. **Consolidate token modules**: Merge `token.ts` and `auth-client.ts` into a single `token.ts` that owns all refresh logic. `auth-client.ts` REST wrapper is stale (mobile uses tRPC); deprecate it.
2. **Biometric credential binding**: Store a device-specific token in `expo-secure-store` with `requireAuthentication: true`. Exchange device token for Supabase session via backend endpoint.
3. **Atomic storage**: Use single SecureStore key `auth.session_bundle` containing `{accessToken, refreshToken, expiresAt, tenantId}` as JSON.
4. **Offline mode**: If `Network.getNetworkStateAsync()` reports offline, skip refresh attempts, show banner, allow cached read access.
5. **No OpenFGA in this phase**: Mobile OpenFGA shadow checks are Phase 02 scope. This phase focuses on auth correctness.

---

## External Research Highlights

- `expo-local-authentication` uses Biometric Prompt (Android) / FaceID-TouchID (iOS)
- `expo-secure-store` with `requireAuthentication: true` cryptographically binds data to biometric success
- Enrollment changes invalidate biometric-protected data — must handle `null` return / exception
- Android `BIOMETRIC_STRONG` required; Samsung face recognition often `BIOMETRIC_WEAK`
- DPDP Act 2023: explicit consent required, 7-day erasure, no "legitimate interests", 22 languages
- HIPAA: AES-256 at rest, TLS 1.2+ in transit, automatic logoff, audit controls

See `external.md` for full research with sources.

---

## Risks (Ranked)

| # | Risk | Severity | Mitigation in Plan |
|---|------|----------|-------------------|
| 1 | Biometric is UI placebo | HIGH | Implement real credential binding (REQ-A04) |
| 2 | Concurrent refresh race | HIGH | Atomic JSON blob + singleton refresh gate (REQ-T02, T03) |
| 3 | PHI in unencrypted AsyncStorage | HIGH | Not in this phase scope; Phase 03 (Patient Records) will migrate cache |
| 4 | DPDP missing biometric consent | HIGH | Consent screen + audit log (REQ-S01, S02, S03) |
| 5 | Hard logout on network blip | MEDIUM | Offline mode banner + retry (REQ-T05, O01) |
| 6 | No auth tests | MEDIUM | Add test files (REQ-TEST01-04) |
| 7 | Tenant header spoofing | LOW | Backend derives tenant from JWT only; client-side assertion added (REQ-S06) |

---

## Reusable Code

| Module | What to Reuse |
|--------|--------------|
| `packages/api-client/src/trpc.ts` | `createApiTrpcProxyClient()` for tRPC |
| `packages/shared/src/supabase/client.ts` | Typed Supabase client + `withTenant()` |
| `services/backend/auth/errors.go` | `AuthError` + `MapJWTError` |
| `services/backend/auth/service.go` | Token refresh service pattern |

---

## Non-Goals

- OpenFGA mobile integration (Phase 02)
- Push notification deep link auth (Phase 11)
- Social login / OAuth (v0.9+ if needed)
- Full offline mutation queue (Phase 03)
- Migration of AsyncStorage cache to encrypted store (Phase 03)

---

## Verification Gate

Before marking complete:
1. `cd apps/mobile-patient && pnpm test` — all auth tests pass
2. Biometric login works on device/simulator
3. Network failure shows offline banner, not login redirect
4. DPDP consent screen appears before biometric enable
5. Token refresh dedupes concurrent requests
6. `git diff --stat` shows files changed; commit ready

---

*Next step: PLAN — create implementation plan with DAG and wave breakdown*
