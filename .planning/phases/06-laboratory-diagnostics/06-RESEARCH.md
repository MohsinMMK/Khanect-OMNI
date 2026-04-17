# Phase 06: Laboratory & Diagnostics Integration - Research

**Researched:** 2026-04-17
**Domain:** Hospital lab orders, results entry, digital report delivery
**Confidence:** HIGH

## Summary

Phase 06 connects clinical workflows to diagnostic orders, results, and digital report delivery. The foundation is partially in place: the fulfillment queue system (Phase 05) has UI specs mentioning `lab` and `diagnostic` queue item types, and the Valibot contracts already include these types in `FulfillmentQueueItemSchema`. However, the Go backend only supports `prescription` and `requisition` fulfillment types. The database schema, backend service, data layer mutations, and UI for lab-specific workflows (ordering panels, entering results, approval workflows, patient viewing) all need to be built.

**Primary recommendation:** Extend the existing fulfillment infrastructure rather than creating a separate service. Lab orders are fundamentally fulfillment queue items with additional result metadata. Create a new `lab_results` table linked to fulfillment queue items, extend the backend with result CRUD endpoints, build provider ordering UI and lab technician result entry UI, and add patient mobile report viewing.

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Lab order creation | Browser / Client (Web) | — | Provider-facing form in patient workspace |
| Order persistence | API / Backend (Go Encore) | Database / Storage (Supabase PG) | Authoritative write with audit logging |
| Result entry | Browser / Client (Web) | — | Lab technician grid form |
| Result persistence | API / Backend (Go Encore) | Database / Storage (Supabase PG) | Authoritative with approval workflow |
| Report generation | API / Backend (Go Encore) | PDF Storage (Supabase Storage) | Reuse existing Gotenberg/fpdf from BILL-01 |
| Patient report view | Browser / Client (Mobile RN) | — | Patient mobile app reads approved results |
| RBAC enforcement | API / Backend (Go Encore) | — | Re-validates every mutation |

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Go 1.26 | — | Backend API | Project standard |
| Encore.go | latest | Go framework | Project standard |
| PostgreSQL 16 | — | Database | Project standard |
| TanStack Start | latest | Web framework | Project standard |
| React 19 | latest | UI library | Project standard |
| `@khanect/ui` | workspace | Shared UI primitives | Project standard |
| `@khanect/data-layer` | workspace | Shared data hooks | Project standard |
| Valibot | latest | Schema validation | Replaces Zod per guardrail |
| tRPC | 11.x | Type-safe RPC | Mobile transport layer |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| Gotenberg 8 | — | PDF generation | Reuse from BILL-01 for lab reports |
| Supabase Storage | — | PDF storage | Reuse `patient-documents` pattern |
| `@phosphor-icons/react` | 3.x | Iconography | Consistent with web Phosphor-only rule |

## Existing Patterns to Reuse

### Backend (Go Encore)
- **Fulfillment service:** `services/backend/fulfillment/service.go` — model for queue item CRUD
- **Audit logging:** `backend/auditlog` — every mutation calls `auditlog.Logger`
- **Tenant isolation:** `requireTenant(ctx)` + RLS policies
- **RBAC:** `rbac` service with role validation

### Database
- **Migration pattern:** `services/backend/*/migrations/*.sql`
- **RLS pattern:** `ENABLE ROW LEVEL SECURITY` + tenant isolation policy
- **Index pattern:** Composite indexes on `(tenant_id, status)` and `(tenant_id, type)`

### Web Data Layer
- **Server functions:** `apps/web-vite/src/lib/server-fns/*.ts` — `createServerFn` with middleware
- **Middleware:** `jwtInterceptorMiddleware` + `tenantFunctionMiddleware`
- **Data fetchers:** `apps/web-vite/src/lib/server/fulfillment-data.ts`
- **Query hooks:** `packages/data-layer/src/fulfillment/hooks.ts`
- **Contracts:** `packages/data-layer/src/contracts/fulfillment.ts` (Valibot schemas)

### Web UI
- **Quick actions:** `apps/web-vite/src/components/patient/workspace/PatientQuickActions.tsx`
- **Patient tabs:** `apps/web-vite/src/components/patient/tabs/*.tsx`
- **Dialogs:** Reuse existing dialog patterns (e.g., `VideoCallDialog`)
- **Route files:** `apps/web-vite/src/routes/_authenticated.*.tsx`

### Mobile
- **Expo 55 / React Native 0.85** — staff and patient apps
- **WatermelonDB** — offline sync for staff app
- **tRPC client** — type-safe API calls

## Gaps Identified

1. **Backend type mismatch:** `FulfillmentType` only has `prescription`/`requisition`. Need to add `lab`/`diagnostic`.
2. **No result schema:** Need `lab_results` table with value, unit, reference_range, flag, approved_by, approved_at.
3. **No test panel schema:** Need `lab_panels` and `lab_panel_tests` tables for pre-configured panels.
4. **No result endpoints:** Need CRUD for results, approval workflow, patient-facing list.
5. **No ordering UI:** Provider workspace needs "Order Lab Tests" quick action and dialog.
6. **No result entry UI:** Fulfillment persona needs result entry form with abnormal value flagging.
7. **No patient report view:** Patient mobile needs lab report list and detail view.
8. **No PDF generation:** Need lab report PDF template using existing Gotenberg/fpdf.

## Alternatives Considered

| Approach | Pros | Cons | Decision |
|----------|------|------|----------|
| Extend fulfillment service | Reuses queue, alerts, audit | May conflate pharmacy and lab domains | **Selected** — minimal duplication |
| Separate lab service | Clean separation | Duplicates queue, tenant, audit patterns | Rejected |
| Embed results in fulfillment_queue | Simpler schema | Violates normalization; results have many rows | Rejected |

## Installation

No new runtime dependencies required. Reuses existing stack.

## Version Verification

- Go: 1.26 (project pinned)
- PostgreSQL: 16 (project pinned)
- React: 19 (project pinned)
- Encore.go: latest (project standard)
