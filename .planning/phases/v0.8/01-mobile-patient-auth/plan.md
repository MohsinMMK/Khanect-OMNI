# Implementation Plan — Phase 01: Mobile Patient Auth

## Goal
Harden mobile-patient auth into a production-ready system with atomic token storage, real biometric credential binding, DPDP consent, offline resilience, and 80%+ test coverage.

---

## REQ-ID Traceability

| REQ-ID | Requirement | Wave | Owner File(s) |
|--------|-------------|------|---------------|
| REQ-A01 | Password login with email + password via Supabase Auth | Wave 2 | `apps/mobile-patient/src/app/login.tsx` (harden) |
| REQ-A02 | Signup with tenant selection, email verification alert | Wave 2 | `apps/mobile-patient/src/app/signup.tsx` (harden) |
| REQ-A03 | "Forgot password" flow — Supabase `resetPasswordForEmail` | Wave 2 | `apps/mobile-patient/src/app/forgot-password.tsx` (new) |
| REQ-A04 | Biometric login with real credential binding (not placebo) | Wave 2 | `apps/mobile-patient/src/lib/auth/biometric.ts`, `apps/mobile-patient/src/hooks/useBiometricAuth.ts` |
| REQ-A05 | Biometric fallback to password when hardware unavailable | Wave 2 | `apps/mobile-patient/src/app/login.tsx` |
| REQ-A06 | Biometric revocation on password change / sign out all devices | Wave 3 | `apps/mobile-patient/src/lib/auth/token.ts`, `apps/mobile-patient/src/stores/authStore.ts` |
| REQ-T01 | Access + refresh tokens stored in `expo-secure-store` | Wave 1 | `apps/mobile-patient/src/lib/auth/token-storage.ts` (harden) |
| REQ-T02 | Atomic token storage (single JSON blob, not parallel keys) | Wave 1 | `apps/mobile-patient/src/lib/auth/token-storage.ts` |
| REQ-T03 | Automatic refresh with request queuing (dedupe concurrent refreshes) | Wave 1 | `apps/mobile-patient/src/lib/auth/token.ts` |
| REQ-T04 | Refresh at 10 min before expiry (not 5 min) | Wave 1 | `apps/mobile-patient/src/lib/auth/token.ts` |
| REQ-T05 | Graceful degradation on network failure (offline mode, not hard logout) | Wave 3 | `apps/mobile-patient/src/lib/auth/offline.ts`, `apps/mobile-patient/src/app/_layout.tsx` |
| REQ-T06 | Silent refresh on app foreground | Wave 1 | `apps/mobile-patient/src/lib/auth/useAuth.ts` |
| REQ-S01 | DPDP explicit consent screen before enabling biometric login | Wave 2 | `apps/mobile-patient/src/app/consent/biometric.tsx` |
| REQ-S02 | Consent withdrawal path (Profile → Security → Disable Biometric) | Wave 3 | `apps/mobile-patient/src/app/settings/security.tsx` |
| REQ-S03 | Audit log of biometric attempts sent to backend | Wave 2 | `services/backend/mobile/api_auth.go` |
| REQ-S04 | No raw biometric data stored (OS Secure Enclave/TEE only) | Wave 2 | `apps/mobile-patient/src/lib/auth/biometric.ts` |
| REQ-S05 | Tenant ID derived from JWT claims, not client header | Wave 1 | `apps/mobile-patient/src/lib/auth/token.ts` |
| REQ-S06 | Client-side claim verification (decode JWT payload, assert tenant match) | Wave 3 | `apps/mobile-patient/src/lib/auth/token.ts` |
| REQ-O01 | Offline mode banner instead of login redirect on network blip | Wave 3 | `apps/mobile-patient/src/components/feedback/OfflineBanner.tsx` |
| REQ-O02 | Cached data access when offline (read-only) | Wave 3 | `apps/mobile-patient/src/lib/query-client.ts` (harden) |
| REQ-O03 | Tenant-scoped cache keys (`tenant:{id}:key`) | Wave 3 | `apps/mobile-patient/src/lib/query-client.ts` |
| REQ-TEST01 | Unit tests for `token.ts` (refresh, expiry, headers) | Wave 3 | `apps/mobile-patient/src/lib/auth/__tests__/token.test.ts` |
| REQ-TEST02 | Unit tests for `useAuth.ts` (state changes, lifecycle) | Wave 3 | `apps/mobile-patient/src/lib/auth/__tests__/useAuth.test.ts` |
| REQ-TEST03 | Component tests for `login.tsx` (form validation, error states) | Wave 3 | `apps/mobile-patient/src/app/__tests__/login.test.tsx` |
| REQ-TEST04 | Integration test for biometric flow (mock `expo-local-authentication`) | Wave 3 | `apps/mobile-patient/src/lib/auth/__tests__/biometric.test.ts` |

---

## File Inventory

### New Files

| File | Purpose | Est. Lines |
|------|---------|------------|
| `apps/mobile-patient/src/lib/auth/token-storage.ts` | Atomic SecureStore primitives (single `auth.session_bundle` key) with migration fallback | ~100 (rewrite) |
| `apps/mobile-patient/src/lib/auth/biometric.ts` | Real credential binding: enroll, authenticate, revoke, device token | ~140 |
| `apps/mobile-patient/src/lib/auth/offline.ts` | Offline gate, retry queue, banner state | ~60 |
| `apps/mobile-patient/src/app/forgot-password.tsx` | Forgot password screen with Supabase reset | ~130 |
| `apps/mobile-patient/src/app/consent/biometric.tsx` | DPDP consent screen before biometric enable | ~110 |
| `apps/mobile-patient/src/app/settings/security.tsx` | Security settings: disable biometric, view consent status | ~100 |
| `apps/mobile-patient/src/components/feedback/OfflineBanner.tsx` | Sticky offline banner component | ~50 |
| `apps/mobile-patient/src/lib/auth/__tests__/token.test.ts` | Unit tests for token refresh, expiry, atomic storage | ~140 |
| `apps/mobile-patient/src/lib/auth/__tests__/useAuth.test.ts` | Unit tests for auth hook lifecycle | ~120 |
| `apps/mobile-patient/src/lib/auth/__tests__/biometric.test.ts` | Integration tests for biometric with mocked expo-local-authentication | ~100 |
| `apps/mobile-patient/src/app/__tests__/login.test.tsx` | Component tests for login screen | ~90 |
| `services/backend/mobile/api_auth.go` | Mobile auth endpoints: audit log biometric, device token exchange | ~80 |
| `services/backend/mobile/types_auth.go` | Auth-related request/response types for mobile | ~40 |
| `services/backend/mobile/migrations/001_mobile_audit_logs.up.sql` | Create `mobile_audit_logs` table | ~20 |
| `services/backend/mobile/migrations/002_mobile_device_tokens.up.sql` | Create `mobile_device_tokens` table | ~20 |

### Modified Files

| File | Changes | Est. Lines |
|------|---------|------------|
| `apps/mobile-patient/package.json` | Add dependencies: `expo-device`, `expo-crypto`; verify `@react-native-community/netinfo` | ~5 (delta) |
| `apps/mobile-patient/src/lib/auth/token.ts` | Consolidate token logic; singleton refresh gate; 10-min threshold; JWT tenant extraction; remove `storeSessionData`/`getSessionData` re-export; deprecate auth-client.ts overlap | ~180 |
| `apps/mobile-patient/src/lib/auth/useAuth.ts` | Wire atomic storage; silent foreground refresh; biometric revocation on sign-out; password change listener | ~70 (delta) |
| `apps/mobile-patient/src/lib/auth/auth-client.ts` | Deprecate — strip to thin re-export wrapper pointing to `token.ts` | ~20 (delta) |
| `apps/mobile-patient/src/hooks/useBiometricAuth.ts` | Replace stub with real `biometric.ts` integration; add enrollment flow | ~40 (delta) |
| `apps/mobile-patient/src/app/login.tsx` | Add "Forgot password?" link; biometric fallback logic; error SafeMessage; gate biometric button via `authStore.biometricEnabled` | ~40 (delta) |
| `apps/mobile-patient/src/app/signup.tsx` | No email verification polling (out of scope); minor hardening only | ~10 (delta) |
| `apps/mobile-patient/src/app/_layout.tsx` | Add OfflineBanner; wire offline gate on auth redirect; soft redirect on network blip; handle `khanect://reset-password` deep link | ~40 (delta) |
| `apps/mobile-patient/src/lib/trpc/client.ts` | Add offline-aware auth token getter | ~20 (delta) |
| `apps/mobile-patient/src/lib/query-client.ts` | Tenant-scoped cache keys via `useTenantQuery` wrapper; offline stale-time override | ~30 (delta) |
| `apps/mobile-patient/src/stores/authStore.ts` | Add `biometricEnabled` flag (gates biometric UI), `consentGiven` flags; revoke biometric on signOut | ~30 (delta) |
| `services/backend/mobile/service.go` | Register auth endpoints logger/db | ~10 (delta) |

### Deleted Files

| File | Reason |
|------|--------|
| None | `auth-client.ts` stays as thin re-export to avoid breaking imports; deletion deferred to Phase 02 |

---

## Wave Breakdown

### Wave 1: Backend Endpoint + Token Consolidation + SecureStore Atomic Storage

**Parallelism:** Tasks are independent (backend, token-storage, token.ts, useAuth.ts). Can run in parallel lanes.

**Success Criteria (Wave 1 Gate):**
- `pnpm vitest run src/lib/auth/__tests__/token.test.ts` passes (mock SecureStore)
- `tsc --noEmit` passes for all modified auth files
- Token refresh dedupes concurrent requests (verified by test)
- Atomic storage uses single `auth.session_bundle` key
- DB migrations register with Encore

#### Task 1.0 — Migration: Dual-Key → Atomic Storage Fallback
- **File:** `apps/mobile-patient/src/lib/auth/token-storage.ts`
- **Changes:** Add migration helper `migrateDualKeyToAtomic()`. On first read of atomic key `auth.session_bundle`, if missing, attempt to read legacy dual keys (`auth.access_token`, `auth.refresh_token`, `auth.expires_at`, `auth.tenant_id`). If any legacy key exists, assemble atomic blob, write it, then clear all legacy keys. Keep this fallback live for the entire phase.
- **Dependencies:** None
- **Acceptance:** Mock test verifies fallback read succeeds when atomic key absent but dual keys present; after migration, legacy keys are deleted.

#### Task 1.1 — Atomic SecureStore Primitives
- **File:** `apps/mobile-patient/src/lib/auth/token-storage.ts`
- **Changes:** Replace 5 parallel SecureStore keys with single `auth.session_bundle` key storing `{accessToken, refreshToken, expiresAt, issuedAt, tenantId}`. Keep `TokenStorageError`. Remove `storeSessionData` / `getSessionData` exports (obsolete). Add size check: if serialized blob > 1.5KB, throw `TokenStorageError` to trigger fallback handling.
- **Dependencies:** Task 1.0
- **Acceptance:** Mock SecureStore test verifies single `setItemAsync`/`getItemAsync` call per operation; JSON parse failure returns `null` safely; blob > 1.5KB throws size error.

#### Task 1.2 — Token Manager Consolidation
- **File:** `apps/mobile-patient/src/lib/auth/token.ts`
- **Changes:** Merge gateway token logic; replace 300s threshold with 600s; add singleton refresh gate (`refreshPromise` ref) to prevent race; add `decodeJwtTenantId()` for client-side tenant claim verification (REQ-S06); remove duplicated tenant ID SecureStore key (moved into atomic blob); **remove `storeSessionData` / `getSessionData` re-export from bottom of file** (they no longer exist in token-storage.ts).
- **Dependencies:** Task 1.1
- **Acceptance:** `getValidAccessToken()` queues concurrent calls behind one refresh; `buildAuthHeaders()` no longer sets `X-Tenant-ID` header (derived server-side from JWT); no compile errors from removed re-exports.

#### Task 1.3 — Auth Hook Refresh Wiring
- **File:** `apps/mobile-patient/src/lib/auth/useAuth.ts`
- **Changes:** Wire atomic storage init; keep periodic refresh interval (4 min); on foreground, check `AppState` → if offline skip refresh (via NetInfo check); if token expired and refresh fails, emit SafeMessage via toast (not hard redirect). Verify `@react-native-community/netinfo` is present in `package.json`; add if missing.
- **Dependencies:** Tasks 1.1, 1.2
- **Acceptance:** App foreground with valid network triggers silent refresh; app foreground offline skips refresh and does not logout; NetInfo dependency verified in `package.json`.

#### Task 1.4 — Backend Mobile Auth Endpoints
- **File:** `services/backend/mobile/api_auth.go` (new)
- **Changes:** Add `LogBiometricAttempt` endpoint (POST `/mobile/auth/biometric-log`) — writes audit row to `mobile_audit_logs`. Add `ExchangeDeviceToken` endpoint (POST `/mobile/auth/device-token`) — validates device token against `mobile_device_tokens` table, returns a **refresh token**. The client exchanges this refresh token directly with Supabase via `supabase.auth.refreshSession()`; the backend does **not** mint JWTs or Supabase sessions. Add corresponding types in `types_auth.go`.
- **Dependencies:** None (backend isolated)
- **Acceptance:** `encore check --tests` passes; endpoints register correctly in `service.go`.

#### Task 1.5 — Database Migrations
- **Files:** `services/backend/mobile/migrations/001_mobile_audit_logs.up.sql`, `002_mobile_device_tokens.up.sql`
- **Changes:**
  - `001_mobile_audit_logs.up.sql`: create `mobile_audit_logs` (`id UUID PRIMARY KEY`, `user_id UUID`, `hospital_id UUID`, `event_type TEXT`, `device_id TEXT`, `success BOOLEAN`, `metadata JSONB`, `created_at TIMESTAMPTZ`).
  - `002_mobile_device_tokens.up.sql`: create `mobile_device_tokens` (`id UUID PRIMARY KEY`, `user_id UUID`, `hospital_id UUID`, `token_hash TEXT UNIQUE`, `device_id TEXT`, `expires_at TIMESTAMPTZ`, `created_at TIMESTAMPTZ`, `revoked_at TIMESTAMPTZ`).
- **Dependencies:** None
- **Acceptance:** `encore check --tests` passes; migrations are registered by Encore.

---

### Wave 2: Biometric Credential Binding + DPDP Consent Screen + Forgot Password

**Parallelism:** Serial due to shared UI files and Zustand store state. Must land in order.

**Success Criteria (Wave 2 Gate):**
- Biometric login stores device token with `requireAuthentication: true`
- DPDP consent screen blocks biometric enrollment until explicit opt-in
- Forgot password flow sends Supabase reset email and shows confirmation
- All new screens use `gap-*` layout, `p-4` padding, Phosphor icons
- `biometricEnabled` flag gates biometric UI

#### Task 2.1 — Real Biometric Credential Binding
- **File:** `apps/mobile-patient/src/lib/auth/biometric.ts` (new)
- **Changes:** Implement `enrollBiometricCredential(session)` → stores `biometric.device_token` in SecureStore with `requireAuthentication: true`, value = SHA-256 hash of `refreshToken + deviceId` (use `expo-crypto` for SHA-256, `expo-device` for `deviceId`). Implement `authenticateWithBiometric()` → prompts biometric, checks `isEnrolledAsync`; if OS enrollment changed, auto-revoke and return `null`; otherwise retrieves device token, exchanges via backend `ExchangeDeviceToken`, then client calls `supabase.auth.refreshSession()` with returned refresh token. Implement `revokeBiometricCredential()` → deletes SecureStore key. No raw biometric data ever stored. Wire `onAuthStateChange('USER_UPDATED')` listener in `useAuth.ts` to detect `password_change` events and trigger `revokeBiometricCredential()` (REQ-A06).
- **Dependencies:** Wave 1 tasks (token.ts, atomic storage)
- **Acceptance:** `expo-secure-store` writes with `requireAuthentication: true`; enrollment null after password change (revocation); mock test verifies hash computation; OS enrollment change returns `null` safely.

#### Task 2.2 — Biometric Hook Replacement
- **File:** `apps/mobile-patient/src/hooks/useBiometricAuth.ts`
- **Changes:** Replace stub `authenticate()` with real `biometric.ts` calls; add `enroll()` and `revoke()` methods; expose `isEnrolled` state read from SecureStore.
- **Dependencies:** Task 2.1
- **Acceptance:** Hook returns `isEnrolled: true` only when device token exists; `authenticate()` returns session on success, `null` on failure.

#### Task 2.3 — DPDP Biometric Consent Screen
- **File:** `apps/mobile-patient/src/app/consent/biometric.tsx` (new)
- **Changes:** Full-screen modal explaining biometric use under DPDP Act 2023; explicit "I Consent" primary action + "Decline" secondary; on consent, set `authStore.biometricConsent = true`, navigate to enrollment; on decline, dismiss modal. Store consent timestamp in atomic blob.
- **Dependencies:** Task 2.2
- **Acceptance:** Screen blocks biometric button on login until consent given; declining still allows password login.

#### Task 2.4 — Login Screen Hardening
- **File:** `apps/mobile-patient/src/app/login.tsx`
- **Changes:** Add "Forgot password?" link below password field; wire biometric button to check `authStore.biometricEnabled` flag (default `false`) → if enabled, check consent → if not consented, push `/consent/biometric`; if consented and enrolled, call `authenticateWithBiometric()`; on hardware unavailable, hide biometric button (REQ-A05); use SafeMessage pattern for errors.
- **Dependencies:** Tasks 2.2, 2.3
- **Acceptance:** Biometric button hidden when `biometricEnabled` is `false`; hidden on devices without hardware; unconsented user tapping biometric sees consent screen first.

#### Task 2.5 — Forgot Password Screen
- **File:** `apps/mobile-patient/src/app/forgot-password.tsx` (new)
- **Changes:** Email input + submit; calls `supabase.auth.resetPasswordForEmail(email, { redirectTo: 'khanect://reset-password' })`; shows success toast "Check your email"; link back to login. Add deep link handler in `_layout.tsx` for `khanect://reset-password` route. No custom reset UI (handled by Supabase email template).
- **Dependencies:** None
- **Acceptance:** Form validates email format; error shows SafeMessage; success navigates back to login after toast; deep link route registered.

---

### Wave 3: Integration Wiring + Offline Mode + Tests + Docs

**Parallelism:** Serial with validation after each task.

**Success Criteria (Wave 3 Gate):**
- All auth tests pass (`pnpm vitest run src/lib/auth/__tests__`)
- Offline banner appears on network loss; no hard redirect to login
- Tenant-scoped cache keys prevent cross-tenant data leakage
- `git diff --stat` shows only planned files; commit ready

#### Task 3.1 — Offline Banner + Soft Redirect
- **File:** `apps/mobile-patient/src/components/feedback/OfflineBanner.tsx` (new), `apps/mobile-patient/src/app/_layout.tsx`
- **Changes:** Create sticky banner using `NetInfo` (`useNetworkStatus` hook already exists); banner shows "You are offline. Some features may be unavailable." In `_layout.tsx`, replace hard auth redirect on network blip with soft banner display; allow cached read access.
- **Dependencies:** Wave 1, Wave 2
- **Acceptance:** Airplane mode shows banner; app stays on current screen; cached data still renders.

#### Task 3.2 — Tenant-Scoped Query Cache
- **File:** `apps/mobile-patient/src/lib/query-client.ts`
- **Changes:** Create `useTenantQuery` wrapper hook that prefixes `queryKey` with `['tenant', tenantId, ...key]`. Set `staleTime: Infinity` when offline to prevent background fetches. Clear tenant-scoped keys on signOut. Do not mutate `queryCache.key` — TanStack Query does not expose a global key transformer.
- **Dependencies:** Task 1.2 (tenant ID extraction)
- **Acceptance:** Sign out + sign in with different tenant shows fresh data; previous tenant cache not leaked.

#### Task 3.3 — Security Settings Screen
- **File:** `apps/mobile-patient/src/app/settings/security.tsx` (new)
- **Changes:** Toggle to disable biometric (revokes credential + clears consent); display consent status and timestamp; link to privacy policy. Uses existing settings patterns. Documented decision: consent is per-session (stored in atomic blob). Sign out clears blob, so re-enrollment requires fresh consent. This is intentional for DPDP compliance (consent must be fresh per account session).
- **Dependencies:** Tasks 2.1, 2.3
- **Acceptance:** Toggle off → biometric login disabled; re-enrollment requires consent screen again.

#### Task 3.4 — Auth Unit & Integration Tests
- **Files:**
  - `apps/mobile-patient/src/lib/auth/__tests__/token.test.ts`
  - `apps/mobile-patient/src/lib/auth/__tests__/useAuth.test.ts`
  - `apps/mobile-patient/src/lib/auth/__tests__/biometric.test.ts`
  - `apps/mobile-patient/src/app/__tests__/login.test.tsx`
- **Changes:**
  - Create `src/lib/auth/__tests__/` and `src/app/__tests__/` directories if they do not exist.
  - `token.test.ts`: Mock `expo-secure-store`; test atomic read/write; test concurrent refresh dedupe; test 10-min threshold; test JWT tenant decode; test migration fallback.
  - `useAuth.test.ts`: Mock `supabase.auth`; test sign-in → store init; test sign-out → clear tokens; test foreground refresh; test password change listener triggers revocation.
  - `biometric.test.ts`: Mock `expo-local-authentication` (return `{success: true}`); mock `expo-device`; test enroll → store with `requireAuthentication`; test authenticate → success; test revoke → null; test OS enrollment change → null.
  - `login.test.tsx`: Render login screen; test email validation; test error state rendering; test biometric button conditional.
- **Dependencies:** All prior tasks
- **Acceptance:** All 4 test files green; coverage report shows `src/lib/auth/*` ≥ 80%.

#### Task 3.5 — Integration Wiring & Final Validation
- **Files:** All modified auth files
- **Changes:** Run `pnpm typecheck`, `pnpm lint`, `pnpm test:run`; verify no `auth-client.ts` direct usage remains (all through `token.ts`); verify `X-Tenant-ID` header removed from tRPC client; update AGENTS.md auth section if needed.
- **Dependencies:** All prior tasks
- **Acceptance:** `pnpm nx run mobile-patient:test:run` passes; `pnpm nx run mobile-patient:typecheck` passes; no new lint errors.

---

## Test Strategy

### Unit Tests
- **Scope:** `token.ts`, `useAuth.ts`, `biometric.ts`, `token-storage.ts`
- **Mock Strategy:**
  - `expo-secure-store`: vi.mock returning in-memory Map
  - `expo-local-authentication`: vi.mock with `authenticateAsync` returning `{success: boolean}`
  - `expo-device`: vi.mock with `deviceId` static string
  - `expo-crypto`: vi.mock with `digestString` returning hex hash
  - `@supabase/supabase-js`: vi.mock `auth.signInWithPassword`, `auth.refreshSession`, `auth.signOut`, `auth.onAuthStateChange`
  - `react-native` AppState: vi.mock event emitter
- **Coverage Targets:**
  - `token.ts`: 90% (refresh gate, expiry math, JWT decode)
  - `token-storage.ts`: 85% (atomic ops, error paths, migration fallback)
  - `biometric.ts`: 80% (enroll, auth, revoke, OS enrollment change)
  - `useAuth.ts`: 80% (lifecycle, foreground, signOut, password change listener)

### Integration Tests
- **Scope:** Login screen render → submit → store update; biometric flow end-to-end with mocked OS layer
- **Approach:** React Native Testing Library for component tests; no backend hit (mock tRPC/Supabase)

### E2E / Manual
- Biometric login on physical device (iOS Face ID, Android fingerprint)
- Airplane mode → offline banner → cached data visible
- Password change → biometric revoked → re-enrollment requires consent
- Deep link `khanect://reset-password` opens reset flow

---

## Rollback Plan

If biometric binding breaks existing login:

1. **Immediate:** Set `authStore.biometricEnabled` to `false` (default `false`, opt-in only). Login screen hides biometric button automatically.
2. **Code revert:** Revert `login.tsx`, `useBiometricAuth.ts`, `biometric.ts` to pre-phase state. `token.ts` and `token-storage.ts` changes are **not** backward-compatible without the Task 1.0 migration fallback. Keep the dual-key migration path live for the entire phase, OR revert `token-storage.ts` and `token.ts` together with UI files.
3. **Data cleanup:** Run `SecureStore.deleteItemAsync('biometric.device_token')` on app startup for one release cycle.
4. **Verification:** Confirm password login still works; confirm no SecureStore corruption from atomic migration.

---

## DAG Dependency Graph

```
Wave 1 (Parallel)
=================
[1.0] Migration fallback (dual-key → atomic)
   │
   ▼
[1.1] token-storage.ts (atomic storage)
   │
   ▼
[1.2] token.ts (consolidation, refresh gate)
   │
   ▼
[1.3] useAuth.ts (foreground refresh wiring)

[1.4] backend/api_auth.go (independent backend)
[1.5] backend migrations (independent)

Wave 2 (Serial)
===============
[1.1] + [1.2] ──► [2.1] biometric.ts (credential binding)
                        │
                        ▼
                    [2.2] useBiometricAuth.ts (hook replacement)
                        │
                        ▼
                    [2.3] consent/biometric.tsx (DPDP screen)
                        │
                        ▼
                    [2.4] login.tsx (hardening)

[2.5] forgot-password.tsx (independent, can parallel with 2.4)

Wave 3 (Serial)
===============
[2.4] + [1.3] ──► [3.1] OfflineBanner.tsx + _layout.tsx
                        │
                        ▼
                    [3.2] query-client.ts (tenant cache)
                        │
                        ▼
                    [3.3] settings/security.tsx
                        │
                        ▼
                    [3.4] __tests__/*.test.ts
                        │
                        ▼
                    [3.5] Integration wiring + validation
```

---

## Edge Cases Handled

| Edge Case | Location | Handling |
|-----------|----------|----------|
| OS-level biometric enrollment change | Task 2.1 | `isEnrolledAsync` check in `authenticateWithBiometric()`; auto-revoke and return `null` if enrollment changed |
| SecureStore size limit (~2KB on some Android OEMs) | Task 1.1 | Size check before `setItemAsync`; if > 1.5KB, throw `TokenStorageError` |
| Token size bloat from large JWT claims | Task 1.1 | Same size check; triggers fallback or error path |
| Password change event from Supabase | Task 2.1 | `onAuthStateChange('USER_UPDATED')` listener detects `password_change`; triggers `revokeBiometricCredential()` |
| `resetPasswordForEmail` redirect deep link | Task 2.5 | `redirectTo: 'khanect://reset-password'`; deep link handler in `_layout.tsx` |
| NetInfo dependency missing | Task 1.3 | Verify `@react-native-community/netinfo` in `package.json`; add if absent |
| Consent timestamp lost on sign out | Task 3.3 | Intentional per-session consent for DPDP compliance; re-enrollment requires fresh consent |

---

## Risks

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| `expo-secure-store` `requireAuthentication: true` fails on some Android devices | Medium | High | Fallback to standard SecureStore on `Error` enrollment; log to backend; test on Samsung devices |
| Concurrent refresh race not fully eliminated | Low | High | Singleton promise gate + unit test with 10 parallel callers |
| JWT tenant claim missing in some Supabase sessions | Medium | Medium | Graceful fallback to stored tenant ID; log warning; do not hard-fail |
| Offline banner conflicts with existing toast system | Low | Low | Banner uses absolute positioning below safe area; toasts stack above |
| DPDP consent text needs legal review | Medium | Medium | Mark screen as `// LEGAL_REVIEW_REQUIRED` placeholder copy |
| Atomic migration corrupts existing dual-key storage | Low | High | Task 1.0 migration fallback live for full phase; test dual-key → atomic → clear cycle |
| SecureStore atomic blob exceeds OEM size limit | Low | High | Task 1.1 size check + `TokenStorageError` fallback; monitor device telemetry |
| OS biometric enrollment change leaves stale credential | Medium | Medium | Task 2.1 `isEnrolledAsync` check auto-revokes stale credential on next authenticate |

---

*Revised: 2026-05-08*
*Changes from review: Added Task 1.0 migration, DB migrations (1.5), fixed Task 3.2 to useTenantQuery, added expo-device/expo-crypto, fixed token.ts re-export, clarified ExchangeDeviceToken returns refresh token, updated rollback plan, added edge cases, fixed api.go→api_auth.go traceability, added biometricEnabled flag.*
