---
phase: "02-document-storage-provider-video"
plan: "01"
subsystem: api
tags: [supabase, storage, rls, typescript, encore]

requires:
  - phase: "01-inpatient-management"
    provides: tenant isolation patterns and audit middleware

provides:
  - patient-documents Supabase Storage bucket with tenant-isolated RLS policies
  - documents table schema extended with storage_path and file_url
  - server-side storage helpers for upload, signed URL generation, and deletion
  - admin documents list page with tenant-scoped listing

affects:
  - phase 02 plan 02 (frontend upload UI depends on these server functions)
  - phase 03 (enforcement testing will verify RLS policies)

tech-stack:
  added: []
  patterns:
    - "Supabase Storage bucket path convention: {tenantId}/{patientId}/{documentId}-{timestamp}.{ext}"
    - "RLS policies using storage.foldername(name) for tenant isolation"

key-files:
  created:
    - supabase/migrations/20260415020000_patient_documents_bucket.sql
    - supabase/migrations/20260415020100_documents_storage_path.sql
    - apps/web-vite/app/lib/server/documents-data.ts
    - apps/web-vite/app/routes/_authenticated._admin.documents.lazy.tsx
  modified:
    - apps/web-vite/app/lib/server/patients-data.ts
    - apps/web-vite/app/lib/server-fns/patients.ts
    - apps/web-vite/app/lib/data-layer/runtime.ts
    - packages/data-layer/src/contracts/documents.ts
    - packages/data-layer/src/runtime/types.ts

key-decisions:
  - "Placed uploadPatientDocumentToStorage in documents-data.ts rather than patients-data.ts for clearer separation of storage concerns"
  - "Reused existing billing service storage pattern (bucket path with tenant prefix) for consistency"

patterns-established:
  - "Storage helpers: explicit tenantId validation, service-role client, 10MB size guard"
  - "Admin list pages: queryOptions + server functions with tenant middleware + runtime adapter coercion"

requirements-completed:
  - DOC-01
  - DOC-02

duration: 45min
completed: 2026-04-15
---

# Phase 02 Plan 01: Backend + Supabase Storage Setup Summary

**Patient-document Supabase Storage bucket with tenant-isolated RLS, documents schema extension, and server-side upload/download helpers**

## Performance

- **Duration:** ~45 min
- **Started:** 2026-04-15T07:30:00Z
- **Completed:** 2026-04-15T08:15:00Z
- **Tasks:** 6
- **Files modified:** 9

## Accomplishments

- Created `patient-documents` bucket with RLS policies scoped to `storage.foldername(name)[1] = tenantId`
- Extended `documents` table with `storage_path` and `file_url` columns plus patient_id index
- Built `documents-data.ts` with `uploadPatientDocumentToStorage`, `getPatientDocumentSignedUrl`, and `deletePatientDocumentFromStorage`
- Wired upload into `insertTenantPatientDocument` so base64 file data is persisted to storage and metadata to the database
- Added `getPatientDocumentSignedUrlServerFn` with `data_access` audit logging
- Created admin documents list page (`_authenticated._admin.documents.lazy.tsx`) with tenant-scoped query options

## Task Commits

All tasks committed atomically in:

- **Task 1–6:** `32a8bac9b` (feat(phase-02): document storage and provider video call integration)

## Files Created/Modified

- `supabase/migrations/20260415020000_patient_documents_bucket.sql` — Bucket + RLS policies
- `supabase/migrations/20260415020100_documents_storage_path.sql` — Schema extensions
- `apps/web-vite/app/lib/server/documents-data.ts` — Storage helpers
- `apps/web-vite/app/routes/_authenticated._admin.documents.lazy.tsx` — Admin list UI
- `apps/web-vite/app/lib/server/patients-data.ts` — Integrated storage upload into document insertion
- `apps/web-vite/app/lib/server-fns/patients.ts` — Added signed URL server function
- `packages/data-layer/src/contracts/documents.ts` — Added fileBase64 and contentType to input schema
- `packages/data-layer/src/runtime/types.ts` — Added `getDocumentSignedUrl` to runtime interface
- `apps/web-vite/app/lib/data-layer/runtime.ts` — Wired new server functions

## Decisions Made

- Followed the billing service pattern for bucket path structure to maintain consistency across the codebase.
- Kept storage logic in `documents-data.ts` separate from patient-record logic to make future document-management features easier.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 2 - Missing Critical] Added `documents.ts` server functions and query options for admin list**
- **Found during:** Task 6 (wire into web runtime)
- **Issue:** Plan focused on upload/download helpers but the admin list page required list query options and a `documents.ts` server-functions module that wasn't explicitly planned.
- **Fix:** Created `apps/web-vite/app/lib/server-fns/documents.ts` with `listDocumentsServerFn` and `documentsListQueryOptions`, plus data-layer `documentsKeys`.
- **Files modified:** `apps/web-vite/app/lib/server-fns/documents.ts`, `packages/data-layer/src/query/keys.ts`
- **Verification:** Admin documents page renders without type errors; `typecheck` passes.
- **Committed in:** `32a8bac9b`

---

**Total deviations:** 1 auto-fixed (1 missing critical)
**Impact on plan:** Necessary scaffolding for the admin list page; no scope creep.

## Issues Encountered

- Type coercion needed in `runtime.ts` for document type union; resolved with explicit `as` casts in the runtime adapter.

## User Setup Required

None — no external service configuration required.

## Next Phase Readiness

- Backend storage layer is complete and ready for frontend upload integration.
- Signed URL flow is audited and tenant-isolated.
