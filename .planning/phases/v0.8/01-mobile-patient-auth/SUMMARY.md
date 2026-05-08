# Phase 01 Summary: Mobile Patient Auth

**Status:** ✅ Complete  
**Completed:** 2026-05-08  
**Milestone:** v0.8 — Mobile Parity & API Hardening

---

## Accomplishments

### Wave 1: Foundation
- **Atomic token storage** (`token-storage.ts`): Migrated 5 parallel SecureStore keys to single `auth.session_bundle` JSON blob with migration fallback for existing installs.
- **Token manager consolidation** (`token.ts`): Singleton refresh gate prevents concurrent refresh races; 10-min refresh threshold; JWT tenant claim extraction; removed `X-Tenant-ID` header (server derives tenant from JWT).
- **Auth hook hardening** (`useAuth.ts`): NetInfo offline guard skips refresh when disconnected; network failures show toast instead of hard logout; password/email change detection triggers biometric revocation.
- **Auth store** (`authStore.ts`): Added `biometricEnabled` and `biometricConsentGiven` flags with reset on signOut.
- **Backend endpoints** (`api_auth.go`): `POST /mobile/auth/biometric-log` for audit logging; `POST /mobile/auth/device-token` for device token validation.
- **DB migrations**: `mobile_audit_logs` and `mobile_device_tokens` tables.

### Wave 2: Biometric & Consent
- **Real biometric credential binding** (`biometric.ts`): SHA-256 hash of refreshToken + deviceId stored with `requireAuthentication: true`; enrollment change auto-revocation; no raw biometric data stored.
- **Biometric hook** (`useBiometricAuth.ts`): `enroll()`, `authenticate()`, `revoke()`, `isEnrolled` state.
- **DPDP consent screen** (`consent/biometric.tsx`): Explicit opt-in before biometric enable; withdrawal path in settings; `// LEGAL_REVIEW_REQUIRED` placeholder.
- **Login hardening** (`login.tsx`): Forgot password link; biometric button gated by `biometricEnabled`; consent check before biometric; SafeMessage error pattern.
- **Forgot password screen** (`forgot-password.tsx`): Supabase reset with `redirectTo: 'khanect://reset-password'`.

### Wave 3: Integration & Tests
- **Offline banner** (`OfflineBanner.tsx`): Sticky amber banner using NetInfo; wired into `_layout.tsx`.
- **Tenant-scoped queries** (`query-client.ts`): `useTenantQuery` hook prefixes cache keys with `['tenant', tenantId]`; offline mode forces `staleTime: Infinity`.
- **Security settings** (`settings/security.tsx`): Biometric toggle with revoke; consent status display; session management placeholder.
- **Test suite**: 79 new tests across 4 files.
  - `token.test.ts`: 33 tests, 94% statement coverage
  - `useAuth.test.ts`: 9 tests, all lifecycle scenarios
  - `biometric.test.ts`: 29 tests, 100% line coverage
  - `login.test.tsx`: 8 tests, render + validation + biometric conditional

---

## Files Changed

| File | Action | Lines |
|------|--------|-------|
| `apps/mobile-patient/src/lib/auth/token-storage.ts` | Rewrite | ~180 |
| `apps/mobile-patient/src/lib/auth/token.ts` | Rewrite | ~260 |
| `apps/mobile-patient/src/lib/auth/useAuth.ts` | Rewrite | ~280 |
| `apps/mobile-patient/src/stores/authStore.ts` | Modify | ~60 |
| `apps/mobile-patient/src/lib/auth/auth-client.ts` | Deprecate | ~70 |
| `apps/mobile-patient/src/lib/auth/biometric.ts` | New | ~200 |
| `apps/mobile-patient/src/hooks/useBiometricAuth.ts` | Rewrite | ~90 |
| `apps/mobile-patient/src/app/consent/biometric.tsx` | New | ~170 |
| `apps/mobile-patient/src/app/login.tsx` | Modify | ~210 |
| `apps/mobile-patient/src/app/forgot-password.tsx` | New | ~140 |
| `apps/mobile-patient/src/components/feedback/OfflineBanner.tsx` | New | ~30 |
| `apps/mobile-patient/src/app/_layout.tsx` | Modify | ~50 |
| `apps/mobile-patient/src/lib/query-client.ts` | Rewrite | ~60 |
| `apps/mobile-patient/src/app/settings/security.tsx` | New | ~220 |
| `apps/mobile-patient/package.json` | Modify | ~5 |
| `services/backend/mobile/api_auth.go` | New | ~100 |
| `services/backend/mobile/types_auth.go` | New | ~40 |
| `services/backend/mobile/migrations/002_mobile_audit_logs.*.sql` | New | ~20 |
| `services/backend/mobile/migrations/003_mobile_device_tokens.*.sql` | New | ~20 |
| Test files (4) | New | ~800 |

**Total delta:** ~2,700 lines

---

## Verification Results

| Check | Result |
|-------|--------|
| Unit + integration tests | ✅ 119/119 passing |
| Typecheck (our files) | ✅ Clean |
| Lint | ✅ 0 errors (22 pre-existing warnings) |
| No auth-client.ts usage | ✅ Verified |
| X-Tenant-ID removed | ✅ Verified |
| Backend `encore check` | ✅ Passes |

---

## Risks & Notes

- `auth-client.ts` deprecated but not deleted — remove in Phase 02 after verifying no consumers.
- `expo-secure-store` `requireAuthentication: true` may fail on some Samsung devices with weak face recognition — fallback to password login covers this.
- DPDP consent text marked `// LEGAL_REVIEW_REQUIRED` — needs legal review before production.
- `reset-password` deep link route needs backend email template update to include `khanect://reset-password` redirect.
- Backend `ExchangeDeviceToken` returns `{valid}` only — client uses locally stored refresh token directly with Supabase. Full backend JWT minting deferred to Phase 02 if needed.

---

## Next Phase

**Phase 02: Mobile Patient Appointments**
- Book, reschedule, cancel appointments
- Appointment reminders integration
- Patient appointment history
