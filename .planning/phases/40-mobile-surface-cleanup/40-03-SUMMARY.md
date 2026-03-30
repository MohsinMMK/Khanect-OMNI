# Phase 40-03: Clean Legacy API Fallback Wiring - SUMMARY

## Task
Remove EXPO_PUBLIC_API_URL fallback from tRPC clients

## Changes Made

### 1. mobile-patient tRPC client
**File:** `apps/mobile-patient/src/lib/trpc/client.ts`

- Removed legacy fallback using `EXPO_PUBLIC_API_URL` 
- Simplified `resolveTrpcBaseUrl()` to only use `EXPO_PUBLIC_TRPC_URL`
- Clean separation of concerns: tRPC uses TRPC_URL, REST uses API_URL

### 2. mobile-staff tRPC client  
**File:** `apps/mobile-staff/src/lib/trpc/client.ts`

- Same changes as mobile-patient
- Removed legacy fallback using `EXPO_PUBLIC_API_URL`
- Consistent behavior across both mobile apps

### 3. Preserved EXPO_PUBLIC_API_URL in auth-clients
**Files:**
- `apps/mobile-patient/src/lib/auth/auth-client.ts`
- `apps/mobile-staff/src/lib/auth/auth-client.ts`

- Both auth clients continue to use `EXPO_PUBLIC_API_URL` for REST API calls
- This is correct and intentional separation of API endpoints

## Verification

```bash
✓ pnpm --filter @khanect/mobile-patient run typecheck
✓ pnpm --filter @khanect/mobile-staff run typecheck
```

## Result

Both mobile apps now have a clean separation:
- **tRPC clients:** Use only `EXPO_PUBLIC_TRPC_URL`
- **REST auth clients:** Use only `EXPO_PUBLIC_API_URL`

No legacy fallbacks remain in tRPC client initialization.
