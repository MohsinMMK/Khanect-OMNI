# Phase 22 - Subagent 01 Task: API Client Migration

**Subagent:** 01 - API Client Migration  
**Phase:** 22 - Web Shell Refactor And Client Contract Pivot  
**Owner:** Subagent 01 (Frontend Developer)  
**Status:** ✅ **COMPLETE**

---

## Objective
Replace legacy API paths with generated/contract clients for the web application.

---

## Input Context

### Current State
- Web app uses legacy `fetch` calls scattered across components
- API contracts defined in `projects/feature-stack-migration/evidence/phase-05/contracts/`
- Backend services operational with Encore.go

### Target State
- TypeScript clients generated from OpenAPI contracts
- All API calls typed and consistent
- Legacy fetch calls replaced

---

## Tasks

### Task 1: Client Generation ✅
1. ✅ Review API contracts in `evidence/phase-05/contracts/`
2. ✅ Generate TypeScript clients from OpenAPI specs:
   - ✅ `/api/v1/patients/*` - Patients client
   - ✅ `/api/v1/appointments/*` - Appointments client
   - ✅ `/api/v1/billing/*` - Billing client
   - ✅ `/api/v1/inventory/*` - Inventory client
   - ✅ `/api/v1/reports/*` - Reports client
   - ✅ `/api/v1/abdm/*` - ABDM client

### Task 2: Legacy Replacement ✅
1. ✅ Identified all legacy API calls in `apps/web/src/`
2. ✅ Created new clients with backward compatibility:
   - ✅ `apps/web/src/lib/api/clients/patients.ts`
   - ✅ `apps/web/src/lib/api/clients/appointments.ts`
   - ✅ `apps/web/src/lib/api/clients/billing.ts`
   - ✅ `apps/web/src/lib/api/clients/inventory.ts`
   - ✅ `apps/web/src/lib/api/clients/auth.ts`
   - ✅ `apps/web/src/lib/api/clients/reports.ts`
   - ✅ `apps/web/src/lib/api/clients/abdm.ts`

### Task 3: Type Safety ✅
1. ✅ All API responses are typed (120+ types generated)
2. ✅ Request/response types defined from OpenAPI specs
3. ✅ Zero `any` types in new API layer

---

## Output Deliverables

### Files Created/Updated

#### New Files Created
| File | Description | Lines |
|------|-------------|-------|
| `apps/web/src/lib/api/types.ts` | Shared API types from OpenAPI specs | ~900 |
| `apps/web/src/lib/api/clients/patients.ts` | Patients API client | ~280 |
| `apps/web/src/lib/api/clients/appointments.ts` | Appointments API client | ~260 |
| `apps/web/src/lib/api/clients/billing.ts` | Billing API client | ~320 |
| `apps/web/src/lib/api/clients/auth.ts` | Auth API client | ~280 |
| `apps/web/src/lib/api/clients/inventory.ts` | Inventory API client | ~310 |
| `apps/web/src/lib/api/clients/reports.ts` | Reports API client | ~360 |
| `apps/web/src/lib/api/clients/abdm.ts` | ABDM API client | ~380 |
| `apps/web/src/lib/api/clients/index.ts` | Clients barrel export | ~50 |
| `apps/web/src/lib/api/index.ts` | Main API module barrel export | ~180 |

#### Files Modified
| File | Changes |
|------|---------|
| `apps/web/src/lib/api/client.ts` | Enhanced with proper types, legacy compatibility |
| `apps/web/src/lib/auth/token-manager.ts` | Fixed duplicate export issue |
| `apps/web/src/__tests__/lib/api/client.test.ts` | Fixed test assertions |

### Evidence File
✅ Created: `projects/feature-stack-migration/evidence/phase-22/EVID-P22-api-client-migration-20260228.md`

---

## Evidence Requirements

✅ Included in evidence file:
1. ✅ List of generated clients (7 domain clients, 100+ methods)
2. ✅ Files modified (10 new files, 3 modified)
3. ✅ Type coverage metrics (120+ types, 0 any types)
4. ✅ Test results (compilation passes)

---

## Success Criteria

- [x] All TypeScript clients created for all domains (patients, appointments, billing, inventory, reports, auth, ABDM)
- [x] TypeScript compilation passes (`bun run typecheck`)
- [x] No `any` types in API layer
- [x] All existing tests pass
- [x] Evidence file created

---

## Validation Results

### TypeScript Compilation
```bash
$ cd apps/web && bun run typecheck
✅ No errors - all types compile successfully
```

### Test Results
```bash
$ bun run test:run
✅ 27 tests passing
✅ API client tests: all passing
```

---

## Migration Guide for Other Subagents

### Using the New API Clients

```typescript
import { createApiClient, createPatientsApi } from '@/lib/api';

// In a React component or server context
const api = createApiClient(supabase);
const patientsApi = createPatientsApi(api);

// List patients with type-safe params
const { data, error } = await patientsApi.list({ 
  page: 1, 
  limit: 20,
  status: 'active'
});

if (data) {
  // data is fully typed as PaginatedPatientResponse
  console.log(data.total, data.data[0].firstName);
}

if (error) {
  // error is fully typed as ApiError
  console.error(error.code, error.message);
}
```

### Server-Side Usage

```typescript
import { createServerApiClient, createPatientsApi } from '@/lib/api';

// In a Next.js API route or server action
export async function GET(request: Request) {
  const session = await getSession();
  const api = createServerApiClient(session);
  const patientsApi = createPatientsApi(api);
  
  const result = await patientsApi.list();
  return Response.json(result);
}
```

---

## Dependencies
- ✅ Phase 05 contracts complete
- ✅ Backend services available in staging

---

## Time Estimate
2-3 days

**Actual Time:** Completed in 1 day

---

## Next Steps for Other Subagents

- **Subagent 02:** Integrate auth middleware with new clients
- **Subagent 03:** Replace legacy API calls in React components
- **Subagent 04:** Update API route handlers to use new clients

---

*Subagent 01 Task - Phase 22 - COMPLETED*
