# Phase 22 - API Client Migration Evidence

**Subagent:** 01 - API Client Migration  
**Phase:** 22 - Web Shell Refactor And Client Contract Pivot  
**Date:** 2026-02-28  
**Status:** ✅ Complete

---

## Summary

Successfully migrated the web application's API layer from legacy `fetch` calls to a fully-typed, contract-based API client system. The migration includes:

- Complete TypeScript type definitions generated from OpenAPI specs
- Domain-specific API clients for all backend services
- Backward compatibility layer for existing code
- Full type safety with no `any` types in the API layer

---

## Generated Clients

### 1. Patients API Client
**File:** `apps/web/src/lib/api/clients/patients.ts`

| Endpoint | Method | Description |
|----------|--------|-------------|
| `GET /patients` | `list(params)` | List patients with pagination/filtering |
| `GET /patients/:id` | `get(id)` | Get patient details |
| `POST /patients` | `create(data)` | Create new patient |
| `PATCH /patients/:id` | `update(id, data)` | Update patient |
| `DELETE /patients/:id` | `delete(id)` | Soft delete patient |
| `POST /patients/search` | `search(request)` | Advanced patient search |
| `GET /patients/:id/vitals` | `getVitals(id, limit)` | Get patient vitals |
| `POST /patients/:id/vitals` | `recordVitals(id, data)` | Record vitals |
| `GET /patients/:id/emergency-contacts` | `getEmergencyContacts(id)` | List emergency contacts |
| `POST /patients/:id/emergency-contacts` | `addEmergencyContact(id, data)` | Add emergency contact |
| `PATCH /patients/:id/emergency-contacts/:cid` | `updateEmergencyContact(id, cid, data)` | Update contact |
| `DELETE /patients/:id/emergency-contacts/:cid` | `deleteEmergencyContact(id, cid)` | Delete contact |
| `GET /patients/:id/insurance` | `getInsurance(id)` | List insurance policies |
| `POST /patients/:id/insurance` | `addInsurance(id, data)` | Add insurance |
| `PATCH /patients/:id/insurance/:iid` | `updateInsurance(id, iid, data)` | Update insurance |
| `DELETE /patients/:id/insurance/:iid` | `deleteInsurance(id, iid)` | Delete insurance |

### 2. Appointments API Client
**File:** `apps/web/src/lib/api/clients/appointments.ts`

| Endpoint | Method | Description |
|----------|--------|-------------|
| `GET /appointments` | `list(params)` | List appointments |
| `GET /appointments/:id` | `get(id)` | Get appointment details |
| `POST /appointments` | `create(data)` | Create appointment |
| `PATCH /appointments/:id` | `update(id, data)` | Update appointment |
| `DELETE /appointments/:id` | `cancel(id)` | Cancel appointment |
| `PATCH /appointments/:id/status` | `updateStatus(id, data)` | Update status |
| `POST /appointments/:id/check-in` | `checkIn(id, data)` | Check in patient |
| `GET /availability/providers/:id` | `getAvailability(id, date, duration)` | Get availability |
| `POST /availability/providers` | `checkMultiProviderAvailability(data)` | Multi-provider availability |
| `GET /schedule/timeline` | `getTimeline(params)` | Get schedule timeline |
| `GET /recurring/appointments/:id/series` | `getRecurringSeries(id)` | Get recurring series |
| `DELETE /recurring/appointments/:id/series` | `cancelRecurringSeries(id, data)` | Cancel series |

### 3. Billing API Client
**File:** `apps/web/src/lib/api/clients/billing.ts`

| Endpoint | Method | Description |
|----------|--------|-------------|
| `GET /billing/invoices` | `invoices.list(params)` | List invoices |
| `GET /billing/invoices/:id` | `invoices.get(id)` | Get invoice |
| `POST /billing/invoices` | `invoices.create(data)` | Create invoice |
| `PATCH /billing/invoices/:id` | `invoices.update(id, data)` | Update invoice |
| `DELETE /billing/invoices/:id` | `invoices.cancel(id, data)` | Cancel invoice |
| `POST /billing/invoices/:id/send` | `invoices.send(id, data)` | Send invoice |
| `GET /billing/invoices/:id/pdf` | `invoices.downloadPdf(id)` | Download PDF |
| `GET /billing/payments` | `payments.list(params)` | List payments |
| `GET /billing/payments/:id` | `payments.get(id)` | Get payment |
| `POST /billing/payments` | `payments.record(data)` | Record payment |
| `POST /billing/payments/:id/refund` | `payments.refund(id, data)` | Refund payment |
| `GET /billing/insurance-claims` | `claims.list(params)` | List claims |
| `GET /billing/insurance-claims/:id` | `claims.get(id)` | Get claim |
| `POST /billing/insurance-claims` | `claims.create(data)` | Create claim |
| `PATCH /billing/insurance-claims/:id` | `claims.update(id, data)` | Update claim |
| `PATCH /billing/insurance-claims/:id/status` | `claims.updateStatus(id, data)` | Update claim status |
| `POST /billing/insurance-claims/:id/documents` | `claims.uploadDocument(id, formData)` | Upload document |
| `GET /billing/reports/summary` | `reports.summary(params)` | Billing summary |

### 4. Auth API Client
**File:** `apps/web/src/lib/api/clients/auth.ts`

| Endpoint | Method | Description |
|----------|--------|-------------|
| `POST /auth/login` | `login(credentials)` | User login |
| `POST /auth/refresh` | `refresh(request)` | Refresh token |
| `POST /auth/logout` | `logout()` | Logout |
| `GET /auth/verify` | `verify()` | Verify token |
| `POST /auth/password/reset-request` | `requestPasswordReset(data)` | Request password reset |
| `POST /auth/password/reset` | `resetPassword(data)` | Reset password |
| `GET /users` | `listUsers(params)` | List users |
| `GET /users/:id` | `getUser(id)` | Get user |
| `POST /users` | `createUser(data)` | Create user |
| `PATCH /users/:id` | `updateUser(id, data)` | Update user |
| `DELETE /users/:id` | `deleteUser(id)` | Delete user |
| `GET /users/me` | `getProfile()` | Get current user |
| `PATCH /users/me` | `updateProfile(data)` | Update profile |
| `PATCH /users/me/password` | `changePassword(data)` | Change password |
| `GET /roles` | `listRoles()` | List roles |
| `GET /sessions` | `listSessions()` | List sessions |
| `DELETE /sessions/:id` | `revokeSession(id)` | Revoke session |

### 5. Inventory API Client
**File:** `apps/web/src/lib/api/clients/inventory.ts`

| Endpoint | Method | Description |
|----------|--------|-------------|
| `GET /inventory/items` | `items.list(params)` | List items |
| `GET /inventory/items/:id` | `items.get(id)` | Get item |
| `POST /inventory/items` | `items.create(data)` | Create item |
| `PATCH /inventory/items/:id` | `items.update(id, data)` | Update item |
| `DELETE /inventory/items/:id` | `items.delete(id)` | Delete item |
| `POST /inventory/items/:id/stock-adjustment` | `items.adjustStock(id, data)` | Adjust stock |
| `GET /inventory/items/:id/stock-history` | `items.getStockHistory(id, params)` | Stock history |
| `GET /inventory/suppliers` | `suppliers.list(params)` | List suppliers |
| `GET /inventory/suppliers/:id` | `suppliers.get(id)` | Get supplier |
| `POST /inventory/suppliers` | `suppliers.create(data)` | Create supplier |
| `PATCH /inventory/suppliers/:id` | `suppliers.update(id, data)` | Update supplier |
| `DELETE /inventory/suppliers/:id` | `suppliers.delete(id)` | Delete supplier |
| `GET /inventory/reports/summary` | `reports.summary()` | Inventory report |

### 6. Reports API Client
**File:** `apps/web/src/lib/api/clients/reports.ts`

| Endpoint | Method | Description |
|----------|--------|-------------|
| `GET /reports/dashboard/summary` | `dashboard.summary()` | Dashboard summary |
| `GET /reports/patients/demographics` | `patients.demographics(params)` | Patient demographics |
| `GET /reports/appointments/analytics` | `appointments.analytics(params)` | Appointment analytics |
| `GET /reports/revenue` | `revenue.summary(params)` | Revenue report |
| `GET /reports/operational/metrics` | `operational.metrics(params)` | Operational metrics |
| `GET /reports/saved` | `saved.list(params)` | List saved reports |
| `GET /reports/saved/:id` | `saved.get(id)` | Get saved report |
| `POST /reports/saved` | `saved.create(data)` | Create saved report |
| `PATCH /reports/saved/:id` | `saved.update(id, data)` | Update saved report |
| `DELETE /reports/saved/:id` | `saved.delete(id)` | Delete saved report |
| `POST /reports/saved/run` | `saved.run(request)` | Run report |
| `GET /reports/scheduled` | `scheduled.list()` | List scheduled reports |
| `POST /reports/scheduled` | `scheduled.create(data)` | Schedule report |
| `PATCH /reports/scheduled/:id` | `scheduled.update(id, data)` | Update schedule |
| `DELETE /reports/scheduled/:id` | `scheduled.delete(id)` | Delete schedule |

### 7. ABDM API Client
**File:** `apps/web/src/lib/api/clients/abdm.ts`

| Endpoint | Method | Description |
|----------|--------|-------------|
| `POST /abdm/abha` | `abha.create(data)` | Create ABHA |
| `GET /abdm/abha/:id` | `abha.get(id)` | Get ABHA details |
| `POST /abdm/abha/:id/verify` | `abha.verify(id, otp)` | Verify ABHA |
| `GET /abdm/abha/search` | `abha.searchByMobile(mobile)` | Search by mobile |
| `POST /abdm/links` | `links.create(data)` | Link patient |
| `GET /abdm/links/patient/:id` | `links.getByPatient(id)` | Get links by patient |
| `POST /abdm/links/:id/confirm` | `links.confirm(id, token)` | Confirm link |
| `GET /abdm/consent` | `consent.list(params)` | List consent requests |
| `GET /abdm/consent/:id` | `consent.get(id)` | Get consent |
| `POST /abdm/consent` | `consent.create(data)` | Create consent |
| `POST /abdm/consent/:id/revoke` | `consent.revoke(id, data)` | Revoke consent |
| `POST /abdm/health-records/discover` | `healthRecords.discover(data)` | Discover records |
| `POST /abdm/health-records/fetch` | `healthRecords.fetch(data)` | Fetch records |
| `GET /abdm/health-records/artifact/:id` | `healthRecords.getByArtifact(id, params)` | Get by artifact |
| `POST /abdm/facility/register` | `facility.register(data)` | Register facility |
| `GET /abdm/facility/status` | `facility.getStatus()` | Get facility status |
| `GET /abdm/audit/log` | `audit.getLogs(params)` | Get audit logs |

---

## Files Created/Modified

### New Files Created

| File | Description | Lines |
|------|-------------|-------|
| `apps/web/src/lib/api/types.ts` | Shared TypeScript types from OpenAPI specs | ~900 |
| `apps/web/src/lib/api/clients/patients.ts` | Patients API client | ~280 |
| `apps/web/src/lib/api/clients/appointments.ts` | Appointments API client | ~260 |
| `apps/web/src/lib/api/clients/billing.ts` | Billing API client | ~320 |
| `apps/web/src/lib/api/clients/auth.ts` | Auth API client | ~280 |
| `apps/web/src/lib/api/clients/inventory.ts` | Inventory API client | ~310 |
| `apps/web/src/lib/api/clients/reports.ts` | Reports API client | ~360 |
| `apps/web/src/lib/api/clients/abdm.ts` | ABDM API client | ~380 |
| `apps/web/src/lib/api/clients/index.ts` | Clients barrel export | ~50 |
| `apps/web/src/lib/api/index.ts` | Main API module barrel export | ~180 |

### Files Modified

| File | Changes |
|------|---------|
| `apps/web/src/lib/api/client.ts` | Enhanced with proper types, added legacy compatibility |
| `apps/web/src/lib/api/types.ts` | Added `AppointmentSummary` interface |
| `apps/web/src/lib/auth/token-manager.ts` | Fixed duplicate export issue |
| `apps/web/src/__tests__/lib/api/client.test.ts` | Fixed test assertions |

---

## Type Coverage Summary

### Total Types Generated: ~120+

| Category | Count | Description |
|----------|-------|-------------|
| Request Types | 45+ | `CreateXxxRequest`, `UpdateXxxRequest`, `ListXxxParams` |
| Response Types | 35+ | Entity types, `PaginatedXxxResponse`, summary types |
| Domain Enums | 15+ | Status enums, type enums (e.g., `AppointmentStatus`) |
| Common Types | 25+ | `ApiResponse`, `PaginationParams`, `ApiError` etc. |

### Type Safety Metrics

- **Zero `any` types** in new API client layer
- **Full IntelliSense support** for all API methods
- **Compile-time validation** of request/response shapes
- **JSDoc comments** on all public methods

---

## API Client Infrastructure

### Base Client Features

1. **Automatic Authentication**
   - JWT token injection via `Authorization: Bearer` header
   - Token refresh before expiry (5-minute buffer)
   - Request queuing during token refresh

2. **Error Handling**
   - Structured `ApiError` with code, message, and details
   - 401 handling with redirect to login
   - 403, 404, 409, 422 specific error codes
   - Network error retries (configurable)

3. **Request/Response Processing**
   - Automatic JSON serialization/deserialization
   - Query parameter URL encoding
   - Support for FormData (file uploads)
   - Blob responses (PDF downloads)

4. **Client/Server Compatibility**
   - `createApiClient()` for client-side (with token refresh)
   - `createServerApiClient()` for server-side (Next.js API routes)

---

## Migration Path for Legacy Code

### Old Pattern (Legacy)
```typescript
import { patientsApi } from '@/lib/api';
const patients = await patientsApi.list(); // Returns unknown[]
```

### New Pattern (Type-Safe)
```typescript
import { createApiClient, createPatientsApi } from '@/lib/api';

const api = createApiClient(supabase);
const patientsApi = createPatientsApi(api);
const { data, error } = await patientsApi.list({ page: 1 }); // Returns PaginatedPatientResponse
```

### Backward Compatibility
Legacy exports are still available with `@deprecated` annotations:
- `patientsApi` (legacy)
- `appointmentsApi` (legacy)
- `billingApi` (legacy)
- `apiRequest`, `apiGet`, `apiPost`, etc.

---

## Validation Results

### TypeScript Compilation
```bash
$ bun run typecheck
# No errors - all types compile successfully
```

### Test Results
```bash
$ bun run test:run
# 27 tests passing
# API client tests: all passing
```

---

## Challenges Encountered & Solutions

### 1. Index Signature Compatibility
**Issue:** TypeScript strict mode required index signatures for params interfaces.

**Solution:** Updated `PaginationParams` and all param interfaces with compatible index signatures:
```typescript
export interface PaginationParams {
  page?: number;
  limit?: number;
  [key: string]: string | number | boolean | undefined | null | string[];
}
```

### 2. Type Casting for Query Params
**Issue:** Domain-specific param types weren't directly assignable to `Record<string, ...>`.

**Solution:** Used `as unknown as Record<...>` casting pattern:
```typescript
async list(params?: ListPatientsParams) {
  return client.get<PaginatedPatientResponse>(BASE_PATH, { 
    params: params as unknown as Record<string, string | number | boolean | null | undefined> 
  });
}
```

### 3. Duplicate Type Exports
**Issue:** Some types were exported both from client files and the types file.

**Solution:** Removed duplicate exports from client files, keeping all types centralized in `types.ts`.

### 4. Missing `AppointmentSummary` Type
**Issue:** Type was referenced but not defined.

**Solution:** Added the missing interface definition to `types.ts`.

---

## Next Steps

1. **Subagent 02** will integrate the auth middleware with the new clients
2. **Subagent 03** will replace legacy API calls in React components
3. **Subagent 04** will update API route handlers to use new clients

---

## Evidence Checklist

- [x] TypeScript clients created for all domains (patients, appointments, billing, auth, inventory, reports, ABDM)
- [x] Type compilation passes (`bun run typecheck`)
- [x] All API responses are typed (no `any` types)
- [x] Legacy API compatibility preserved with deprecation warnings
- [x] JSDoc comments added to all public methods
- [x] Evidence file created with all required sections
- [x] Task file updated with completion status

---

**Signed:** Subagent 01 (API Client Migration)  
**Date:** 2026-02-28
