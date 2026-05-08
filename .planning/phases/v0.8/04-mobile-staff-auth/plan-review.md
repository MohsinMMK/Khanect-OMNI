# Plan Review: Phase 04 — Mobile Staff Auth

**Reviewer:** Subagent review  
**Date:** 2026-05-08  
**Scope:** `plan.md` vs `CONTEXT.md`, codebase reality, feasibility, edge cases  

---

## Review

### Correct

- **All REQ-IDs covered.** Every backend, mobile infra, role-based UI, and test requirement from `CONTEXT.md` maps to at least one task in the plan. Traceability table is complete.
- **P0 risks mostly in Wave 1.** Shared-device security (atomic storage + biometric gate) lands in Wave 1. DPDP consent and offline banner are Wave 1. Role re-validation on refresh is Wave 1. End Shift (session overlap + data exposure) is correctly deferred to Wave 2 because it depends on atomic storage, biometric, and DPDP infrastructure.
- **Atomic token storage pattern is sound.** Ports the proven patient-app pattern (`SESSION_BUNDLE_KEY` + `migrateLegacyTokens` + legacy key purge). One-way migration is acknowledged in rollback plan.
- **Backend permission fixes are correct.** `PermPatientView` → `PermUserView` for `LogBiometricAttempt` and `ExchangeDeviceToken` matches the RBAC model at `services/backend/rbac/permissions.go` lines 10, 76.
- **Offline banner approach is correct.** Uses existing `@react-native-community/netinfo` dep (already in `package.json`). Suppressing hard sign-out on `NETWORK_ERROR` in `useAuth.ts` is the right graceful-degradation pattern.
- **Role-based tab filtering approach is reasonable.** Reading `authStore.role` and conditionally rendering `<NativeTabs.Trigger>` is the simplest pattern given `expo-router/unstable-native-tabs`. Fallback to all tabs when `role` is null prevents flash-of-empty-tabs during hydration.
- **Test strategy is comprehensive.** Mocking targets (`expo-secure-store`, `expo-local-authentication`, WatermelonDB, NetInfo) are all mockable. Vitest is already configured in `apps/mobile-staff`.

---

### Fixed (none applied — review-only)

*(No edits made; this is a read-only review.)*

---

### Blocker

#### B1. `GetProfile` endpoint does NOT re-validate role against database
**Location:** Task 1.1, Task 1.4  
**Issue:** The plan describes `GET /mobile/auth/profile` returning `{ role, staff_id, tenant_id }` from `UserContext`. `UserContext.Role` is populated from JWT claims in `JWTMiddleware` / `EncoreAuthHandler`. Since `GetProfile` only echoes the JWT claim, comparing its response with the JWT `role` claim on the client will **always match**. The "role re-validation on refresh" (REQ-BE04) is therefore a no-op. An attacker who tampers with the JWT `role` claim would already fail backend signature validation. An admin who changes a staff role in Supabase metadata would see the change reflected in both the refreshed JWT and `UserContext`.

**Required fix:** Either  
(a) Make `GetProfile` query the staff/user record from the database and return the canonical role, or  
(b) Reframe REQ-BE04 as "server-side role confirmation" and drop the mismatch-sign-out logic, relying on backend RBAC enforcement (which already exists on every endpoint).

If choosing (a), add a DB query to the endpoint (e.g., `SELECT role FROM staff WHERE user_id = $1`) and handle the case where the row is missing (fallback to JWT claim).

---

### Note

#### N1. End Shift plan must stop sync worker BEFORE truncating tables
**Location:** Task 2.3  
**Risk:** `endShift()` calls `supabase.auth.signOut()` → `clearTokens()` → WatermelonDB truncation. But `_layout.tsx` only stops `startStaffSyncWorker()` when `isAuthenticated` becomes false, which happens after `signOut()`. During the truncation window, the sync worker could read/write WatermelonDB, causing race conditions or crashes.

**Required addition:** In `end-shift.ts`, call `stopStaffSyncWorker()` (imported from `../lib/sync/worker`) as step 0, before any DB mutation.

#### N2. WatermelonDB truncation API is underspecified
**Location:** Task 2.3  
**Issue:** The plan says "truncate WatermelonDB tables" but WatermelonDB has no `TRUNCATE`. The test mocks reference `destroyAllPermanently()`, but the implementation plan doesn't specify the exact batch pattern.

**Required addition:** The implementation should use:
```ts
const db = getStaffDatabase();
const collections = ['patients', 'vitals', 'clinical_notes', 'diagnoses', 'medications', 'tasks'];
for (const name of collections) {
  const collection = db.collections.get(name);
  const records = await collection.query().fetch();
  await db.batch(...records.map(r => r.prepareDestroyPermanently()));
}
```
And for `sync_queue` (no `user_id` column confirmed in schema), same pattern.

#### N3. Biometric credential is NOT user-bound — shared device risk
**Location:** Task 1.6, Task 2.3  
**Issue:** The ported biometric pattern stores `SHA256(refreshToken + deviceId)` with `requireAuthentication: true`. On a shared device, if Staff A doesn't End Shift, Staff B can tap "Sign in with biometrics" and restore Staff A's session. The device-bound hash doesn't include a user identifier.

**Mitigation:** The plan already includes End Shift wipe, which is the primary mitigation. However, the plan should explicitly state that biometric login on shared devices is only safe when paired with mandatory End Shift. A future enhancement (out of scope for this phase) could store a per-user biometric credential or require a fresh password login after a timeout.

#### N4. Tab mapping ambiguity — what happens to `index` (Rounds)?
**Location:** Task 2.2  
**Issue:** Current `(tabs)/_layout.tsx` has five triggers: `index` (Rounds), `tasks`, `schedule`, `alerts`, `profile`. The plan's role mappings list "Tasks, Schedule, Patients, Alerts, Profile" for provider, but never mentions `index` (Rounds). The placeholder screens are `patients.tsx`, `pharmacy.tsx`, `maintenance.tsx`.

**Question:** Is `index` being renamed, removed, or kept as a universal tab for all roles? The plan should clarify whether:
- `index` remains as "Rounds" for all roles, OR
- `index` is replaced by `tasks` as the default tab, OR
- Provider gets `index` → `patients` rename.

Without clarification, the `(tabs)/_layout.tsx` change will be ambiguous.

#### N5. Missing "Decline" path on DPDP consent screen
**Location:** Task 1.7  
**Issue:** The consent screen only has an "I Agree" button. If a staff member declines consent (or taps system back), they should be signed out or shown a blocking message. The plan says `login.tsx` checks `dpdp.consent_given`; if missing, `router.replace('/consent')`. But what if they never agree? They'd be trapped in a redirect loop.

**Required addition:** Add a "Decline" button that calls `signOut()` and returns to `/login` with an alert explaining that consent is required.

#### N6. DPDP screen is client-side only — no server audit trail
**Location:** Task 1.7  
**Note:** Storing `dpdp.consent_given` in SecureStore satisfies the immediate UX requirement but does not create a server-side consent log. The `CONTEXT.md` correctly lists "Full DPDP audit trail implementation" as a non-goal. This is acceptable for Phase 04 scope, but should be flagged for Phase 05+ compliance work.

#### N7. Test file paths are wrong in plan
**Location:** Section 3 New Files  
**Issue:** The plan lists:
- `apps/mobile-staff/src/lib/auth/__tests__/token-storage.test.ts` (new)
- `apps/mobile-staff/src/lib/auth/__tests__/biometric.test.ts` (new)
- `apps/mobile-staff/src/stores/__tests__/authStore.test.ts` (new)

**Reality:**
- `apps/mobile-staff/src/lib/__tests__/token-storage.test.ts` already exists.
- `apps/mobile-staff/src/stores/authStore.test.ts` already exists.
- The project test convention places tests either co-located (`*.test.ts` next to source) or under `src/lib/__tests__/` (not `src/lib/auth/__tests__/`).

**Fix:** Mark `token-storage.test.ts` and `authStore.test.ts` as **modified**, not new. Place new tests (`biometric.test.ts`, `end-shift.test.ts`, `decode-jwt.test.ts`) co-located next to source (`src/lib/auth/biometric.test.ts`) or follow the existing `src/lib/__tests__/` convention. The plan should be consistent.

#### N8. `storeSessionData` / `getSessionData` are not addressed by atomic rewrite
**Location:** Task 1.3  
**Issue:** `token-storage.ts` currently exports `storeSessionData` and `getSessionData`, which are re-exported from `token.ts`. The atomic blob already includes `tenantId` and will include `staffId`. Any code calling `storeSessionData` separately would create a second storage key that conflicts with the atomic bundle approach.

**Required addition:** Either (a) rewrite `storeSessionData`/`getSessionData` to read/write fields inside the atomic blob, or (b) deprecate them and migrate callers to use the blob directly. The plan should mention this.

#### N9. `expo-crypto` and `expo-device` versions not specified
**Location:** Task 1.6  
**Issue:** The patient app uses `expo-crypto ~14.1.0` and `expo-device ~7.1.0`. The staff app uses `expo ~55.0.15`. These versions are likely compatible, but the plan should specify exact versions to avoid resolution conflicts. `expo-local-authentication ~55.0.13` is already proven in the patient app with SDK 55.

**Recommendation:** Add exact versions to `package.json`:
```json
"expo-local-authentication": "~55.0.13",
"expo-crypto": "~15.0.0",
"expo-device": "~7.1.0"
```
(Run `pnpm add expo-crypto@~15.0.0 expo-device@~7.1.0 --filter @khanect/mobile-staff` to verify exact SDK 55 compatible versions.)

#### N10. Rollback plan should note that `auth.session_bundle` is NOT present after rollback
**Location:** Section 6 Rollback Plan  
**Issue:** Step 3 says "Restore old `token-storage.ts` (4-key parallel storage) from git history". But after the atomic migration runs, legacy keys are deleted. If you rollback the code without also migrating the blob back to legacy keys, the old code won't find any tokens and users will be forced to re-login. The rollback plan already says "staff must re-log in with password" in Step 6, but it should be explicit that this is **mandatory** (not just likely) because the legacy keys are gone.

**Clarification:** Add: "Rollback of token-storage.ts alone is insufficient; legacy keys were deleted by migration. All staff must re-authenticate with password after rollback."

#### N11. `refreshAccessToken` in `token.ts` calls `clearTokens()` on failure, but `authStore` may not reflect this
**Location:** Task 1.4, current `token.ts`  
**Issue:** Current `refreshAccessToken()` calls `await clearTokens()` on error, then returns `false`. But `useAuth.ts` and `authStore` might still think the user is authenticated until the next re-render or app state check. The plan's Task 1.5 says `refreshSession` in authStore should "compare returned role with JWT role claim — mismatch triggers `clearTokens()` + sign-out". It should also ensure the store state is updated (set `isAuthenticated: false`).

**Fix:** Ensure `authStore.refreshSession` calls `useAuthStore.setState({ isAuthenticated: false, ... })` after clearing tokens on mismatch or refresh failure.

#### N12. Backend `UserContext` field naming
**Location:** Task 1.2  
**Issue:** The plan says add `StaffID string` to `UserContext`. The current struct has `UserID string`, `PatientID string`. Adding `StaffID string` is consistent. However, the fallback logic (fallback to `user_id` if `staff_id` missing) means `StaffID` will often equal `UserID`. Downstream code that uses `StaffID` as a foreign key into the `staff` table could fail if `UserID` is a Supabase UUID but no matching `staff` row exists.

**Mitigation:** This is acceptable for Phase 04 because no downstream code uses `StaffID` yet. But the plan should note that future phases must ensure `staff_id` is populated in auth metadata for all staff users.

---

## Summary

| Category | Count |
|----------|-------|
| Correct | 7 |
| Blocker | 1 (B1: `GetProfile` no-op re-validation) |
| Note | 12 |

**Verdict:** Plan is structurally sound and covers all requirements, but **must resolve B1 before execution** or the "role re-validation on refresh" security control will be illusory. The remaining notes (N1–N12) are clarifications, path corrections, and edge-case handling that should be incorporated into the implementation instructions but do not block execution if B1 is fixed.
