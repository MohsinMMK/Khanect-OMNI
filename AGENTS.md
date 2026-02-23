# Khanect Omni Health

> Multi-tenant Hospital Management SaaS Platform
> Stack: Next.js + Supabase + Expo + TypeScript + Bun
> Positioning: India-first enterprise trust (DPDP + ABDM-aligned)

---

## Executive Architecture

### System Topology

Web (`apps/web`) + Patient Mobile (`apps/mobile-patient`) + Staff Mobile (`apps/mobile-staff`).
All clients use shared backend contracts (`packages/shared`) and one Supabase source of truth.

### Core Principles

1. Single Source of Truth: Supabase Postgres shared across web/mobile.
2. Universal Tenant Isolation: RLS on every tenant-scoped table.
3. Role + Policy Enforcement: RBAC checks at API and DB boundaries.
4. Consent-Aware Interop: ABDM-aligned integration layer for exchange flows.
5. Offline-First Mobile: Delta sync + conflict-safe local cache for critical workflows.
6. Audit by Default: Immutable mutation trails for sensitive records.

---

## Current Status

### Completed Phases

1. Phase 1: Foundation Setup - COMPLETE
2. Phase 2: Multi-Tenancy Core - COMPLETE
3. Phase 3: Authentication & Authorization - COMPLETE
4. Phase 4: Command Center (Admin Persona) - COMPLETE
5. Phase 5: Provider (Clinical Persona) - COMPLETE
6. Phase 6: UX Enhancements - COMPLETE
7. Phase 7: Fulfillment (Service Persona) - COMPLETE
8. Phase 8: Taskmaster (Facilities Persona) - COMPLETE
9. Phase 9: Analytics & Reporting - COMPLETE
10. Phase 10: Launch & Handoff - COMPLETE
11. Phase 11: Intelly Dashboard Redesign - COMPLETE
12. Phase 12: Settings & Documents - COMPLETE
13. Phase 13: Minimal Monochromatic Redesign - COMPLETE
14. Phase 14: Design Token Normalization - COMPLETE
15. Phase 15: Enterprise Security & Multi-Tenant Hardening - COMPLETE
16. Phase 16: Background Jobs & Observability - COMPLETE

### Completed Phases (Continued)

17. Phase 17: Mobile Monorepo + Shared Platform - COMPLETE (February 23, 2026)
18. Phase 18: Patient Mobile App (AI-native UX) - IN PROGRESS
19. Phase 19: Staff Mobile App (Clinical Bedside) - IN PROGRESS
20. Phase 20: Mobile API Hardening - COMPLETE (February 23, 2026)
21. Phase 21: India Compliance & ABDM Integration Layer - COMPLETE (February 23, 2026)

### Planned Phases

---

## Phase 15: Enterprise Security & Multi-Tenant Hardening

Status: COMPLETE (February 21, 2026).

Goal: Bulletproof tenant isolation and enterprise-grade access control.

Deliverables:
- `supabase/migrations/004_rls_policies.sql`
- `supabase/migrations/005_rbac_system.sql`
- `supabase/migrations/006_audit_logs.sql`
- `src/lib/auth/rbac.ts`
- `src/middleware/audit.ts`
- `src/app/api/v1/patients/route.ts`

Exit Criteria:
- RLS enabled on all tenant tables.
- Cross-tenant access denied in automated tests.
- RBAC permissions enforced at API entry points.
- Audit events generated for create/update/delete and sensitive reads.

---

## Phase 16: Background Jobs & Observability

Status: COMPLETE (February 21, 2026).

Goal: Reliable async execution with production monitoring.

Deliverables:
- `src/lib/jobs/trigger.ts`
- `src/jobs/appointment-reminders.ts`
- `src/jobs/pdf-generator.ts`
- Sentry config (`sentry.client.config.ts`, `next.config.ts` integration)

Exit Criteria:
- Reminder and document jobs run with retry handling.
- Errors captured with PHI masking.
- Job failure alerts and operational dashboards active.

---

## Phase 17: Mobile Monorepo + Shared Platform

Status: COMPLETE (February 23, 2026).

Goal: Unified web/mobile codebase with shared contracts.

Target Structure:
- `apps/web`
- `apps/mobile-patient`
- `apps/mobile-staff`
- `packages/shared`

Deliverables:
- Shared types and validators in `packages/shared`.
- Shared Supabase client contracts.
- Tailwind/NativeWind token parity.

Exit Criteria:
- Web and both mobile apps run from one workspace.
- Shared package consumed by all apps without type drift.

---

## Phase 18: Patient Mobile App (AI-native UX)

Goal: High-quality patient experience with secure access and fast booking.

Core Scope:
- Tab navigation and bento-style home dashboard.
- Appointment booking flow.
- Secure storage + biometric unlock.
- Notifications and document upload.

Exit Criteria:
- End-to-end booking works against production API contracts.
- Offline recovery for key screens validated.
- Sensitive data protected on-device.

---

## Phase 19: Staff Mobile App (Clinical Bedside)

Goal: Reduce bedside task time and scanning friction.

Core Scope:
- Clinical tabs (rounds/tasks/scan/alerts).
- Wristband barcode scanning.
- Patient chart optimized for touch and rapid updates.

Exit Criteria:
- Scan-to-chart flow works within target latency.
- Common bedside actions completed in minimal taps.
- Staff role restrictions enforced by API and RLS.

---

## Phase 20: Mobile API Hardening

Status: COMPLETE (February 23, 2026).

Goal: Mobile-safe APIs for bandwidth, battery, and offline sync constraints.

Deliverables:
- `apps/web/app/api/v1/mobile/sync/route.ts` - Delta sync with pagination
- `apps/web/app/api/v1/mobile/upload/route.ts` - Chunked upload with presigned URLs
- `apps/web/app/api/v1/mobile/upload/[id]/status/route.ts` - Upload progress tracking
- `apps/web/app/api/v1/mobile/push/register/route.ts` - Push token registration
- `apps/web/app/api/v1/mobile/push/unregister/route.ts` - Push token unregistration
- `apps/web/lib/mobile/sync/delta-sync.ts` - Delta sync logic
- `apps/web/lib/mobile/upload/chunked-upload.ts` - Upload session management
- `apps/web/lib/notifications/push.ts` - Push notification service
- `supabase/migrations/007_mobile_sync.sql` - Sync and upload tables
- `supabase/migrations/008_push_notifications.sql` - Push tokens and queue

Exit Criteria:
- ✅ Delta sync returns stable, paginated, tenant-scoped data.
- ✅ Upload route validates size/type and enforces auth + tenant checks.
- ✅ Push pipeline handles retries and invalid tokens safely.

---

## Phase 21: India Compliance & ABDM Integration Layer

Status: COMPLETE (February 23, 2026).

Goal: India enterprise readiness with DPDP controls and ABDM-aligned interoperability.

Deliverables:
- `apps/web/app/api/v1/abdm/consent/request/route.ts` - Request consent
- `apps/web/app/api/v1/abdm/consent/[id]/route.ts` - Get/grant consent
- `apps/web/app/api/v1/abdm/consent/[id]/revoke/route.ts` - Revoke consent
- `apps/web/app/api/v1/abdm/health-records/discover/route.ts` - Discover records
- `apps/web/app/api/v1/abdm/health-records/fetch/route.ts` - Fetch FHIR Bundle
- `apps/web/app/api/v1/abdm/audit/log/route.ts` - Query audit trail
- `apps/web/lib/compliance/consent/consent-manager.ts` - Consent lifecycle
- `apps/web/lib/compliance/consent/types.ts` - Consent type definitions
- `apps/web/lib/compliance/audit/audit-logger.ts` - Audit logging
- `apps/web/lib/abdm/adapter.ts` - ABDM adapter with FHIR mapping
- `apps/web/lib/abdm/fhir-mapper.ts` - FHIR R4 resource mapper
- `supabase/migrations/009_consent_management.sql` - Consent tables
- `supabase/migrations/010_audit_logging.sql` - Audit log tables

Core Scope:
- ✅ Consent artifact lifecycle (capture, verify, revoke).
- ✅ ABDM adapter endpoints under `/api/v1/abdm/*`.
- ✅ Data minimization and purpose-binding controls.
- ✅ Compliance evidence mapping for audits.

Exit Criteria:
- ✅ Consent checks are mandatory before exchange endpoints.
- ✅ Audit trails include actor, reason, and data category.
- ✅ Policy controls are testable and documented.

---

## Rollout Order

1. ~~Execute Phase 17 (platform structure).~~ DONE
2. Execute Phases 18 and 19 in parallel (mobile apps UI/UX) - IN PROGRESS.
3. ~~Execute Phase 20 to harden mobile APIs.~~ DONE
4. ~~Execute Phase 21 for India compliance/interoperability completion.~~ DONE

### Current Focus
- Phases 18 & 19: Mobile app UI/UX implementation by other models
- All backend APIs ready for mobile consumption

---

## Security Non-Negotiables

1. Never ship service-role keys in mobile apps.
2. Always enforce tenant and role checks server-side.
3. Always validate payloads with schema validation.
4. Always mask PHI/PII in logs and observability tools.
5. Prefer soft delete with auditable trail for sensitive entities.
6. Treat policy denials and unusual access as security events.

---

## Required Environment Variables

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

EXPO_PUBLIC_SUPABASE_URL=
EXPO_PUBLIC_SUPABASE_ANON_KEY=

SENTRY_DSN=
RESEND_API_KEY=
WHATSAPP_TOKEN=
WHATSAPP_PHONE_NUMBER_ID=
```

---

## Success Metrics (Enterprise Trust)

1. Zero confirmed cross-tenant data leaks.
2. 100% sensitive mutations logged with actor and timestamp.
3. 99.9% API uptime on core clinical workflows.
4. Reduced bedside workflow completion time (scan-to-chart and task closure).
5. Higher appointment conversion and patient retention on mobile.

---

All-in-one becomes best-in-class only if security, reliability, and clinical workflow speed stay strong together.
Feature count alone is not the differentiator; trust + execution quality is.
