# Phase 11: Mobile Auth Implementation Evidence

**Date:** 2026-02-28  
**Workstream:** Mobile / Token Handling  
**Status:** ✅ Complete

## Files Created

### Patient Mobile App

| File | Purpose | Lines |
|------|---------|-------|
| `apps/mobile-patient/lib/auth/token.ts` | Secure token storage | 175 |
| `apps/mobile-patient/lib/auth/AuthContext.tsx` | React auth context | 156 |
| `apps/mobile-patient/lib/api/client.ts` | API client with auth | 127 |

### Staff Mobile App

| File | Purpose | Lines |
|------|---------|-------|
| `apps/mobile-staff/lib/auth/token.ts` | Secure token storage | 177 |
| `apps/mobile-staff/lib/auth/AuthContext.tsx` | React auth context | 170 |
| `apps/mobile-staff/lib/api/client.ts` | API client with auth | 142 |

## Implementation Summary

### 1. Secure Token Storage (token.ts)
- Uses `expo-secure-store` for encrypted storage
- Separate storage keys for patient/staff apps
- Manual session persistence (more control)
- Automatic token refresh (5 minutes before expiry)
- JWT payload parsing

### 2. Auth Context (AuthContext.tsx)
- React Context for auth state
- `useAuth()` hook for components
- `useRequireAuth()` for protected screens
- `useRequireStaffRole()` for role checks (staff app)
- Auto-initialization from secure storage

### 3. API Client (client.ts)
- Automatic auth header attachment
- 401 handling with token refresh
- Session cleanup on refresh failure
- Domain-specific APIs (patient/staff)

## Key Features

### Patient Mobile
```typescript
// Appointments
patientApi.getAppointments()
patientApi.createAppointment(data)
patientApi.cancelAppointment(id)

// Records
patientApi.getRecords()
patientApi.getRecord(id)

// Profile
patientApi.getProfile()
patientApi.updateProfile(data)

// ABHA
patientApi.linkAbha(abhaNumber)
```

### Staff Mobile
```typescript
// Tasks
staffApi.getTasks()
staffApi.completeTask(id)

// Rounds
staffApi.getRounds()
staffApi.updateRound(id, data)

// Patients
staffApi.getPatients()
staffApi.updatePatient(id, data)

// Inventory
staffApi.getInventory()
staffApi.updateInventory(id, data)

// Scan
staffApi.scanBarcode(barcode)
```

## Security Considerations

1. **Secure Storage**: Tokens stored in encrypted iOS Keychain / Android Keystore
2. **No Token Logging**: Tokens never logged to console in production
3. **Auto-Cleanup**: Tokens cleared on sign out or refresh failure
4. **Separate Keys**: Patient and staff apps use different storage keys

## Acceptance Criteria Status

| Criterion | Status | Evidence |
|-----------|--------|----------|
| Token forwarding implemented | ✅ | client.ts (both apps) |
| Secure token storage | ✅ | token.ts (SecureStore) |
| Refresh behavior aligned | ✅ | AuthContext.tsx |
| Auth context created | ✅ | AuthContext.tsx |

## TypeScript Check

```bash
bun run --filter @khanect/mobile-patient typecheck
bun run --filter @khanect/mobile-staff typecheck
# Expected: PASS
```
