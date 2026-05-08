# Implementation Plan: Phase 04 — Mobile Staff Auth

## 1. Phase Goal
Implement secure, role-aware staff authentication for `apps/mobile-staff` with atomic token storage, biometric login, DPDP consent, role-based tab filtering, and an End Shift flow that wipes local patient data — while fixing backend auth endpoint permissions.

---

## 2. REQ-ID Traceability

| REQ-ID | Requirement | Wave | Verifying File / Test |
|--------|-------------|------|----------------------|
| REQ-BE01 | Fix `/mobile/auth/biometric-log` perm to `PermUserView` | 1 | `services/backend/mobile/api_auth.go` |
| REQ-BE02 | Fix `/mobile/auth/device-token` perm to `PermUserView` | 1 | `services/backend/mobile/api_auth.go` |
| REQ-BE03 | Add `staff_id` extraction to `UserContext` | 1 | `services/backend/auth/middleware.go`, `context.go` |
| REQ-BE04 | Role re-validation on token refresh via server profile | 1 | `services/backend/mobile/api_auth.go` + `apps/mobile-staff/src/stores/authStore.ts` |
| REQ-M01 | Port atomic token storage (single JSON blob) | 1 | `apps/mobile-staff/src/lib/auth/token-storage.ts` |
| REQ-M02 | Add `decodeJwtRole()` helper | 1 | `apps/mobile-staff/src/lib/auth/token.ts` |
| REQ-M03 | Store `role` in `authStore` | 1 | `apps/mobile-staff/src/stores/authStore.ts` |
| REQ-M04 | Biometric login (`expo-local-authentication` + SecureStore `requireAuthentication`) | 1 | `apps/mobile-staff/src/lib/auth/biometric.ts` |
| REQ-M05 | DPDP consent screen on first login | 1 | `apps/mobile-staff/src/app/consent.tsx` |
| REQ-M06 | Offline banner + graceful degradation | 1 | `apps/mobile-staff/src/components/OfflineBanner.tsx` |
| REQ-M07 | End Shift wipes local cache + returns to login | 2 | `apps/mobile-staff/src/lib/auth/end-shift.ts` |
| REQ-R01 | Read role from auth store, filter tabs | 2 | `apps/mobile-staff/src/app/(tabs)/_layout.tsx` |
| REQ-R02 | Provider tabs: Tasks, Schedule, Patients, Alerts, Profile | 2 | `apps/mobile-staff/src/app/(tabs)/_layout.tsx` |
| REQ-R03 | Fulfillment tabs: Tasks, Pharmacy, Alerts, Profile | 2 | `apps/mobile-staff/src/app/(tabs)/_layout.tsx` |
| REQ-R04 | Facilities tabs: Tasks, Maintenance, Alerts, Profile | 2 | `apps/mobile-staff/src/app/(tabs)/_layout.tsx` |
| REQ-R05 | Admin tabs: all tabs | 2 | `apps/mobile-staff/src/app/(tabs)/_layout.tsx` |
| REQ-T01 | Component tests for login flow (incl. DPDP consent) | 2 | `apps/mobile-staff/src/app/__tests__/login.test.tsx` |
| REQ-T02 | Component tests for End Shift flow | 2 | `apps/mobile-staff/src/lib/auth/__tests__/end-shift.test.ts` |
| REQ-T03 | Auth store tests (role extraction, token storage) | 2 | `apps/mobile-staff/src/stores/__tests__/authStore.test.ts` |

---

## 3. File List

### Modified Files

| File | Est. Δ Lines | Change |
|------|-------------|--------|
| `services/backend/mobile/api_auth.go` | +8 / −4 | Replace `PermPatientView` with `PermUserView` in 2 endpoints; add `GetProfile` endpoint |
| `services/backend/auth/middleware.go` | +12 | Extract `staff_id` from JWT `user_metadata` / `app_metadata` into `UserContext` |
| `services/backend/auth/context.go` | +2 | Add `StaffID string` field to `UserContext` struct |
| `apps/mobile-staff/package.json` | +3 | Add `expo-local-authentication`, `expo-crypto`, `expo-device` deps |
| `apps/mobile-staff/src/lib/auth/token-storage.ts` | ~180 (rewrite) | Atomic blob storage with legacy 4-key migration |
| `apps/mobile-staff/src/lib/auth/token.ts` | +35 | `decodeJwtRole()`, adjust imports for atomic storage, call `/mobile/auth/profile` on refresh |
| `apps/mobile-staff/src/stores/authStore.ts` | +35 | Add `role`, `biometricEnabled`, `staffId`; extract role on session set; server profile validation on refresh |
| `apps/mobile-staff/src/lib/auth/useAuth.ts` | +25 | Integrate `OfflineBanner` trigger; suppress hard sign-out on network errors |
| `apps/mobile-staff/src/app/login.tsx` | +55 | Biometric prompt after password login; DPDP consent redirect; biometric login button |
| `apps/mobile-staff/src/app/(tabs)/_layout.tsx` | +40 | Conditional tab rendering based on `authStore.role` |
| `apps/mobile-staff/src/app/(tabs)/profile.tsx` | +25 | "End Shift" button with confirmation alert |
| `apps/mobile-staff/src/lib/auth/route-guard.ts` | +8 | Add `/consent` to `PUBLIC_PATHS` |

### New Files

| File | Est. Lines | Purpose |
|------|-----------|---------|
| `apps/mobile-staff/src/lib/auth/biometric.ts` | ~170 | Port from patient app: enroll, authenticate, revoke, check-enrolled |
| `apps/mobile-staff/src/lib/auth/end-shift.ts` | ~55 | Sign out + truncate WatermelonDB tables + clear SecureStore |
| `apps/mobile-staff/src/lib/auth/decode-jwt.ts` | ~20 | Decode JWT payload, extract `role` claim without verification |
| `apps/mobile-staff/src/app/consent.tsx` | ~75 | DPDP consent screen: purpose statement, agree button, SecureStore flag |
| `apps/mobile-staff/src/components/OfflineBanner.tsx` | ~35 | NetInfo-driven banner; dismissible; no auth side-effects |
| `apps/mobile-staff/src/app/(tabs)/patients.tsx` | ~18 | Placeholder tab screen for Provider role |
| `apps/mobile-staff/src/app/(tabs)/pharmacy.tsx` | ~18 | Placeholder tab screen for Fulfillment role |
| `apps/mobile-staff/src/app/(tabs)/maintenance.tsx` | ~18 | Placeholder tab screen for Facilities role |
| `apps/mobile-staff/src/lib/auth/__tests__/token-storage.test.ts` | ~110 | Atomic store / retrieve / clear / migration tests |
| `apps/mobile-staff/src/lib/auth/__tests__/biometric.test.ts` | ~140 | Enroll, auth success, auth failure, revocation tests |
| `apps/mobile-staff/src/lib/auth/__tests__/end-shift.test.ts` | ~80 | Wipe calls, sign-out, table truncation tests |
| `apps/mobile-staff/src/stores/__tests__/authStore.test.ts` | ~70 | Role extraction, profile validation, biometric state |
| `apps/mobile-staff/src/app/__tests__/login.test.tsx` | ~70 | Render, submit, DPDP redirect, biometric button |
| `apps/mobile-staff/src/app/__tests__/consent.test.tsx` | ~50 | Render, agree, SecureStore flag write |
| `apps/mobile-staff/src/components/__tests__/OfflineBanner.test.tsx` | ~40 | Online/offline state transitions |

### Deleted Files
- None

---

## 4. Wave Breakdown

### Wave 1: Backend Auth Fixes + Mobile Auth Infra
**Goal:** Close P0 security gaps (shared device, session overlap, data exposure) and build auth infrastructure.

#### Task 1.1 — Backend Auth Endpoint Permission Fixes
- **File:** `services/backend/mobile/api_auth.go`
- **Changes:** Replace `checker.Require(role, rbac.PermPatientView)` with `checker.Require(role, rbac.PermUserView)` in `LogBiometricAttempt` and `ExchangeDeviceToken`. Add `GetProfile` endpoint (`GET /mobile/auth/profile`) returning `{ role, staff_id, tenant_id }` from `UserContext`.
- **Acceptance:** `encore check` passes; backend tests green.
- **Dependencies:** None

#### Task 1.2 — Backend UserContext staff_id
- **Files:** `services/backend/auth/context.go`, `services/backend/auth/middleware.go`
- **Changes:** Add `StaffID string` to `UserContext`. In `JWTMiddleware` and `EncoreAuthHandler`, extract `staff_id` from `user_metadata.staff_id` then `app_metadata.staff_id`, fallback to `user_id`.
- **Acceptance:** `encore check` passes.
- **Dependencies:** None

#### Task 1.3 — Atomic Token Storage
- **File:** `apps/mobile-staff/src/lib/auth/token-storage.ts`
- **Changes:** Rewrite to single `auth.session_bundle` SecureStore key (JSON blob: `accessToken`, `refreshToken`, `expiresAt`, `issuedAt`, `tenantId`, `staffId`). Add `migrateLegacyTokens()` that reads old 4 keys, assembles blob, writes it, deletes legacy keys. `clearTokens()` deletes blob + legacy keys.
- **Acceptance:** `getStoredTokens()` returns correct data after `storeTokens()`; migration test passes.
- **Dependencies:** None

#### Task 1.4 — JWT Role Decode + Token Manager Update
- **Files:** `apps/mobile-staff/src/lib/auth/decode-jwt.ts`, `apps/mobile-staff/src/lib/auth/token.ts`
- **Changes:** `decode-jwt.ts`: base64-decode JWT payload, return `role` string. `token.ts`: import atomic storage functions; add `getStaffId()` helper; `refreshAccessToken()` calls new `GET /mobile/auth/profile` after Supabase refresh and compares returned role with JWT role claim — mismatch triggers `clearTokens()` + sign-out.
- **Acceptance:** `decodeJwtRole(validToken)` returns expected role; role mismatch clears auth state.
- **Dependencies:** Task 1.3 (atomic storage), Task 1.1 (backend profile endpoint)

#### Task 1.5 — Auth Store Role + Biometric State
- **File:** `apps/mobile-staff/src/stores/authStore.ts`
- **Changes:** Add fields: `role: StaffRole | null`, `staffId: string | null`, `biometricEnabled: boolean`. `syncGatewayTokens` extracts role via `decodeJwtRole`. `setBiometricEnabled` action. `refreshSession` calls profile validation after Supabase refresh. Define `StaffRole` union type (`'provider' | 'fulfillment' | 'facilities' | 'admin' | 'super_admin'`).
- **Acceptance:** After login, `authStore.role` matches JWT; after refresh with mismatched role, store signs out.
- **Dependencies:** Task 1.4

#### Task 1.6 — Biometric Integration
- **Files:** `apps/mobile-staff/src/lib/auth/biometric.ts`, `apps/mobile-staff/package.json`
- **Changes:** Port patient app `biometric.ts` (enroll, authenticate, revoke, isEnrolled). Add deps `expo-local-authentication`, `expo-crypto`, `expo-device` to `package.json` (run `pnpm install`). Store device token hash with `requireAuthentication: true`.
- **Acceptance:** `enrollBiometricCredential(session)` stores hash; `authenticateWithBiometric()` returns session on success, null on cancel/failure.
- **Dependencies:** Task 1.3 (atomic token storage read)

#### Task 1.7 — DPDP Consent Screen
- **Files:** `apps/mobile-staff/src/app/consent.tsx`, `apps/mobile-staff/src/lib/auth/route-guard.ts`
- **Changes:** Screen with text: "You will access patient data for treatment purposes only. All access is logged." + "I Agree" button. On agree, write `dpdp.consent_given` to SecureStore. `login.tsx` after successful sign-in checks `dpdp.consent_given`; if missing, `router.replace('/consent')`. Add `/consent` to `PUBLIC_PATHS`.
- **Acceptance:** First login routes to `/consent`; agreeing writes flag; subsequent logins skip it.
- **Dependencies:** Task 1.5

#### Task 1.8 — Offline Banner
- **Files:** `apps/mobile-staff/src/components/OfflineBanner.tsx`, `apps/mobile-staff/src/lib/auth/useAuth.ts`
- **Changes:** `OfflineBanner`: uses `@react-native-community/netinfo` (already in deps), shows amber banner when `isConnected === false`. `useAuth.ts`: suppress hard sign-out when `refreshAccessToken` fails with network error; set `error` to null and let banner show.
- **Acceptance:** Airplane mode shows banner; app stays authenticated; no login redirect.
- **Dependencies:** None

#### Task 1.9 — Login Screen Biometric + DPDP Flow
- **File:** `apps/mobile-staff/src/app/login.tsx`
- **Changes:** On mount, if biometric enrolled, show "Sign in with biometrics" button. After password login success, if device supports biometrics and not yet enrolled, prompt enrollment (opt-in). After login, check DPDP consent flag; redirect if needed.
- **Acceptance:** Biometric button appears when enrolled; enrollment prompt after first password login; DPDP redirect works.
- **Dependencies:** Task 1.6, Task 1.7

---

### Wave 2: Role-Based Tabs + End Shift + Auth Tests
**Goal:** Surface role differences in UI, enable safe shift handoff, verify with tests.

#### Task 2.1 — Placeholder Tab Screens
- **Files:** `apps/mobile-staff/src/app/(tabs)/patients.tsx`, `pharmacy.tsx`, `maintenance.tsx`
- **Changes:** Minimal placeholder screens: `<View><Text>Patients</Text></View>` etc. Required so `(tabs)/_layout.tsx` can reference them without crash.
- **Acceptance:** Each screen renders without error when navigated to.
- **Dependencies:** None

#### Task 2.2 — Role-Based Tab Filtering
- **File:** `apps/mobile-staff/src/app/(tabs)/_layout.tsx`
- **Changes:** Read `role` from `authStore`. Define `visibleTabs` map:
  - `provider`: Tasks, Schedule, Patients, Alerts, Profile
  - `fulfillment`: Tasks, Pharmacy, Alerts, Profile
  - `facilities`: Tasks, Maintenance, Alerts, Profile
  - `admin` / `super_admin`: all tabs
  Render `<NativeTabs.Trigger>` only for visible tabs. If `role` is null (loading), render all tabs as fallback.
- **Acceptance:** Login as provider → sees 5 tabs; login as fulfillment → sees 4 tabs (no Schedule); facilities → sees 4 tabs (no Schedule).
- **Dependencies:** Task 1.5 (role in store), Task 2.1 (placeholder screens)

#### Task 2.3 — End Shift Flow
- **Files:** `apps/mobile-staff/src/lib/auth/end-shift.ts`, `apps/mobile-staff/src/app/(tabs)/profile.tsx`
- **Changes:** `end-shift.ts`: `async function endShift()` that:
  1. Calls `supabase.auth.signOut()`
  2. Calls `clearTokens()`
  3. Calls `revokeBiometricCredential()`
  4. Deletes `dpdp.consent_given` from SecureStore
  5. Truncates WatermelonDB tables: `patients`, `vitals`, `clinical_notes`, `diagnoses`, `medications`, `tasks`
  6. Clears `sync_queue` (schema lacks `user_id` stamp — full clear is safer)
  7. Navigates to `/login`
  `profile.tsx`: Add "End Shift" button with `<Alert>` confirmation ("This will sign you out and delete all local patient data.").
- **Acceptance:** Tap End Shift → confirm → back to login; SecureStore empty; WatermelonDB tables have 0 rows.
- **Dependencies:** Task 1.3, Task 1.6, Task 1.7

#### Task 2.4 — Auth Tests
- **Files:** `__tests__` listed in Section 3 New Files
- **Changes:**
  - `token-storage.test.ts`: store/retrieve/clear/migration
  - `biometric.test.ts`: mock `expo-local-authentication`, `expo-crypto`, `expo-secure-store`, `expo-device`
  - `end-shift.test.ts`: mock WatermelonDB `database.batch` / `collection.query().destroyAllPermanently()`
  - `authStore.test.ts`: mock Supabase client; test role extraction and mismatch sign-out
  - `login.test.tsx`: mock `useAuthStore`, test DPDP redirect path
  - `consent.test.tsx`: mock SecureStore, test flag write
  - `OfflineBanner.test.tsx`: mock NetInfo event emitter
- **Acceptance:** All 7 test files pass; `pnpm --filter @khanect/mobile-staff run test:run` exits 0.
- **Dependencies:** All Wave 1 + Wave 2.1–2.3

---

## 5. Test Strategy

| Layer | Approach | Files |
|-------|----------|-------|
| Unit — token storage | Mock `expo-secure-store` with in-memory Map | `token-storage.test.ts` |
| Unit — biometric | Mock `expo-local-authentication`, `expo-crypto`, `expo-device` | `biometric.test.ts` |
| Unit — end shift | Mock WatermelonDB `Database`, `Collection` | `end-shift.test.ts` |
| Unit — auth store | Mock `@supabase/supabase-js` client | `authStore.test.ts` |
| Component — login | `@testing-library/react-native`, mock router + auth store | `login.test.tsx` |
| Component — consent | Mock SecureStore, test button press + flag | `consent.test.tsx` |
| Component — offline banner | Mock `@react-native-community/netinfo` | `OfflineBanner.test.tsx` |
| Integration — backend | Existing Go test pattern (`*_test.go`) | Extend `api_auth_test.go` if exists, else note gap |

**Test runner:** Vitest (configured in `apps/mobile-staff`).
**Coverage target:** All new functions in `lib/auth/` and `stores/authStore.ts`.

---

## 6. Rollback Plan

| Step | Action | Owner |
|------|--------|-------|
| 1 | Revert `services/backend/mobile/api_auth.go` to previous commit | Git revert |
| 2 | Revert `services/backend/auth/middleware.go` and `context.go` | Git revert |
| 3 | Restore old `token-storage.ts` (4-key parallel storage) from git history | Git checkout |
| 4 | Remove new SecureStore keys (`auth.session_bundle`, `biometric.device_token`, `dpdp.consent_given`) via debug build or instructions to staff | Manual / debug script |
| 5 | Re-install previous app version via EAS OTA rollback if deployed | `eas update:rollback` |
| 6 | Notify ops: biometric enrollment data lost, staff must re-enroll | Slack / Runbook |

**Critical:** Atomic token storage migration is one-way (deletes legacy keys). Rollback requires staff to re-log in with password. No patient data loss risk because WatermelonDB syncs from server.

---

## 7. DAG Dependency Graph (Text)

```
Wave 1
======
[1.1 Backend perm fixes] ──┐
[1.2 Backend staff_id] ────┤
                           ├──► [1.4 Token manager + role decode] ──► [1.5 Auth store]
[1.3 Atomic storage] ──────┘                                         │
                           ┌─────────────────────────────────────────┘
                           ▼
[1.6 Biometric] ◄──────────┤                                         │
                           │                                         ▼
[1.7 DPDP consent] ◄───────┘                              [1.9 Login screen]
                           │                                         ▲
[1.8 Offline banner] ◄─────┘                                         │
                                                                     │
Wave 2
======
[2.1 Placeholder tabs] ────┐                                         │
                           ├──► [2.2 Role-based tabs] ◄──────────────┘
[1.5 Auth store] ──────────┘                                         │
                                                                     │
[2.3 End Shift] ◄────────── [1.3 Atomic] + [1.6 Biometric] + [1.7 DPDP]
                                                                     │
[2.4 Tests] ◄────────────── ALL Wave 1 + Wave 2 tasks ───────────────┘
```

---

## 8. Risks & Ambiguities

| Risk | Mitigation in Plan |
|------|-------------------|
| **Missing tab screens** (Patients, Pharmacy, Maintenance do not exist) | Create minimal placeholder screens in Task 2.1. Full feature tabs deferred to future phases. |
| **sync_queue truncation** | CONTEXT says "keep sync_queue only if stamped with `user_id`". Schema lacks `user_id`. Plan truncates entire `sync_queue` on End Shift — safest for shared devices. |
| **Biometric deps not yet installed** | Task 1.6 explicitly adds `expo-local-authentication`, `expo-crypto`, `expo-device` to `package.json` and runs `pnpm install`. |
| **Role re-validation latency** | `refreshSession` now calls backend `GET /mobile/auth/profile`. On poor networks, this adds ~200–500ms. Acceptable for security gain. Offline banner prevents hard sign-out if this call fails with network error. |
| **Legacy token migration race** | Migration runs lazily on first `getStoredTokens()` call. Single-threaded SecureStore access prevents races. |
| **JWT role claim casing** | `decodeJwtRole` must normalize to lowercase before matching `StaffRole` union. Backend `ParseRole` also handles casing. |
| **Admin vs SuperAdmin tab visibility** | Both mapped to "all tabs" per REQ-R05. No client-side differentiation needed. |

---

## 9. Verification Gate (Before Marking Complete)

1. Staff logs in with password → sees DPDP consent → agrees → enters tabs.
2. Biometric enrollment prompt shows after first login (if device supports it).
3. Subsequent cold start shows "Sign in with biometrics" button.
4. `authStore.role` matches server-side role after login and refresh.
5. Provider sees 5 tabs; Fulfillment sees 4 tabs (no Schedule); Facilities sees 4 tabs (no Schedule).
6. End Shift → confirm → returns to login; SecureStore keys cleared; WatermelonDB patient tables empty.
7. Airplane mode shows offline banner; app remains authenticated; no redirect to login.
8. Backend `encore check` passes.
9. Mobile `pnpm run typecheck` passes (0 errors).
10. Mobile `pnpm run lint` passes (0 errors).
11. Mobile `pnpm run test:run` passes (all new tests green).
12. `git diff --stat` shows only files listed in Section 3.
