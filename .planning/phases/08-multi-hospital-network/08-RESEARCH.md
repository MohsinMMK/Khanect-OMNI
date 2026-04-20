# Phase 08 Research: Codebase Analysis

## Existing Infrastructure

### Multi-Tenant Architecture
- Platform service manages `PlatformHospital` entities with `Status` field
- Each hospital has its own `tenant_id` in all database tables
- All backend APIs are tenant-scoped (tenant ID from context/session)

### Relevant Services
- `services/backend/hospital/` - Hospital CRUD, wards, beds
- `services/backend/reports/` - Statistics and analytics (extensible)
- `services/backend/agent/` - GenKit AI with tool framework
- `services/backend/appointment/` - Appointment booking
- `services/backend/voice/` - Voice gateway for teleconsultation

### Frontend
- `apps/web-vite/app/routes/_authenticated._platform/` - Platform admin routes
- Admin sidebar has Statistics & Reports link
- Patient mobile app exists at `apps/patient-mobile/`

### Database
- `hospitals` table with status enum
- `wards`, `beds` tables with tenant scoping
- `patients` table with `hospital_id` (FK to hospitals)
- `appointments` table with `tenant_id`

### Key Gaps
1. No `referrals` table or service
2. No cross-tenant data access patterns
3. No network-level analytics aggregation
4. Patient mobile app may not have multi-hospital discovery
