# Phase 04: Mobile Staff Auth — Context

> Synthesized from parallel research, local codebase audit, and risk assessment.  
> Date: 2026-05-08 | Milestone: v0.8

---

## Goal

Implement secure, role-aware staff authentication for `apps/mobile-staff` with:
- Atomic token storage and biometric login (port Phase 01 patterns)
- DPDP consent screen on first login
- Role extraction and role-based tab filtering
- "End Shift" sign-out with local cache wipe
- Auth endpoint permission fixes for staff access

**Out of scope for this phase:** multi-tenant session switching, emergency access mobile surface, WatermelonDB encryption, offline PIN, device enrollment flow, full OpenFGA enforce mode. These require deeper backend changes and are deferred to Phase 05+.

---

## Current State

### Mobile Staff App
| Component | Status | Gap |
|-----------|--------|-----|
| Login screen | ✅ Basic email/password | No biometric, no forgot password |
| Token storage | ⚠️ 4 parallel SecureStore keys | Race risk; needs atomic blob |
| Auth hook | ✅ Session lifecycle | No auto-lock, no offline banner |
| Route guard | ✅ Public paths | No role checking |
| Role awareness | ❌ Missing | No role stored client-side |
| Biometric | ❌ Missing | No expo-local-authentication integration |
| DPDP consent | ❌ Missing | No consent screen |
| End Shift | ❌ Missing | No explicit shift handoff UI |
| Auth tests | ❌ Zero | No test coverage |

### Backend
| Endpoint | Status | Gap |
|----------|--------|-----|
| `/mobile/auth/biometric-log` | ⚠️ Wrong perm | Uses `PermPatientView` instead of staff |
| `/mobile/auth/device-token` | ⚠️ Wrong perm | Uses `PermPatientView` instead of staff |
| `UserContext` | ✅ Has PatientID | No StaffID (uses UserID) — acceptable |
| Role extraction | ✅ Works | Trusts JWT claims; no DB re-validation on refresh |

---

## Requirements (REQ-IDs)

### Backend
- **REQ-BE01**: Fix `/mobile/auth/biometric-log` to use `PermUserView` (or no perm check beyond auth)
- **REQ-BE02**: Fix `/mobile/auth/device-token` to use `PermUserView` (or no perm check beyond auth)
- **REQ-BE03**: Add `staff_id` extraction to `UserContext` (from `user_metadata.staff_id` or `app_metadata.staff_id`, fallback to `user_id`)
- **REQ-BE04**: Role re-validation on token refresh: `refreshSession` must verify role claim matches server-side profile

### Mobile Auth Infra
- **REQ-M01**: Port atomic token storage from patient app (single JSON blob in SecureStore)
- **REQ-M02**: Add `decodeJwtRole(token)` helper in `token.ts`
- **REQ-M03**: Store `role` in `authStore` alongside `tenantId`
- **REQ-M04**: Biometric login integration (`expo-local-authentication` + `expo-secure-store` with `requireAuthentication: true`)
- **REQ-M05**: DPDP consent screen on first login ("You will access patient data for treatment purposes only. All access is logged.")
- **REQ-M06**: Offline banner + graceful degradation (no hard sign-out on network blip)
- **REQ-M07**: "End Shift" button in settings/profile that triggers full sign-out + local cache wipe

### Role-Based UI
- **REQ-R01**: Read role from auth store, filter tabs in `(tabs)/_layout.tsx`
- **REQ-R02**: Provider role: Tasks, Schedule, Patients, Alerts, Profile
- **REQ-R03**: Fulfillment role: Tasks, Pharmacy, Alerts, Profile
- **REQ-R04**: Facilities role: Tasks, Maintenance, Alerts, Profile
- **REQ-R05**: Admin role: all tabs

### Tests
- **REQ-T01**: Component tests for login flow (including DPDP consent)
- **REQ-T02**: Component tests for End Shift flow
- **REQ-T03**: Auth store tests (role extraction, token storage)

---

## Architecture Decisions

1. **Atomic token storage**: Port `token-storage.ts` from patient app pattern (single `auth.session_bundle` key). Migrate from legacy 4-key storage.
2. **Biometric binding**: Same pattern as Phase 01 — use `expo-secure-store` with `requireAuthentication: true` to cryptographically bind device token to biometric success.
3. **Role from JWT**: Decode `role` claim from JWT payload client-side (no extra API call). Store in `authStore`. Backend still enforces RBAC on every request.
4. **End Shift local wipe**: On "End Shift", call `supabase.auth.signOut()`, clear SecureStore, and truncate WatermelonDB tables (`patients`, `vitals`, `clinical_notes`, `medications`, `diagnoses`, `tasks`). Keep `sync_queue` only if items are stamped with `user_id`.
5. **Auth endpoint permissions**: Change `PermPatientView` to `PermUserView` (or remove permission check entirely since these are auth utility endpoints). Staff and patients both need device-token exchange.

---

## External Research Highlights

- Shared devices dominate hospital mobile use (infection control, cost)
- Session timeouts: 3-5 min for high-risk clinical, up to 15 min for admin
- Phone-based MFA often banned in clinical areas
- Badge tap / QR code are practical passwordless alternatives
- Offline-first required for ward basements and rural clinics
- NHS: role groups vs role sets separation simplifies administration
- DPDP Act 2023: consent, purpose limitation, storage limitation, breach notification

---

## Risks (Ranked)

| # | Risk | Severity | Mitigation in Plan |
|---|------|----------|-------------------|
| 1 | Shared device login security | HIGH | Atomic token storage + biometric gate + End Shift wipe |
| 2 | Session overlap between shifts | HIGH | End Shift flow truncates local DB |
| 3 | Patient data exposure on shared devices | HIGH | DPDP consent + auto-lock (Phase 10) + inactivity timeout (Phase 10) |
| 4 | Role escalation via JWT | HIGH | Short tokens + role re-validation on refresh |
| 5 | DPDP compliance gaps | HIGH | Consent screen + audit trail preparation |
| 6 | Tenant isolation for staff | MEDIUM | Single-tenant mode for now; multi-tenant deferred |
| 7 | Offline auth on shared devices | MEDIUM | Graceful degradation banner; offline PIN deferred |
| 8 | Emergency access on mobile | LOW | Deferred to Phase 10 |

---

## Non-Goals

- Multi-tenant session switching
- Emergency access mobile surface
- WatermelonDB encryption at rest
- Offline PIN / credential
- Device enrollment / binding flow
- OpenFGA enforce mode flip
- Sentry/crash reporting integration
- Full DPDP audit trail implementation

---

## Verification Gate

Before marking complete:
1. Staff can log in with biometric after initial password auth
2. DPDP consent screen shows on first login and stores consent flag
3. Role-based tabs filter correctly per staff role
4. End Shift wipes local cache and returns to login screen
5. Auth endpoint permissions allow staff access
6. Offline banner shows on network blip; no hard sign-out
7. Mobile typecheck passes
8. Mobile lint passes (0 errors)
9. New auth tests pass
10. `git diff --stat` shows planned files only

---

*Next step: PLAN — create implementation plan with DAG and wave breakdown*
