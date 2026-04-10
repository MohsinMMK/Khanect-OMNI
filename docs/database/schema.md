# Database Schema Documentation

Comprehensive reference for Khanect OMNI's PostgreSQL database schema, RLS policies, and multi-tenant data isolation.

Verified against `supabase/migrations/`, `services/backend/*/migrations/`, and `docs/security/tenant-isolation.md`.

---

## Use This When

- Understanding the data model for new features
- Writing database queries or migrations
- Debugging multi-tenant data isolation issues
- Setting up RLS policies for new tables
- Reviewing schema changes in migrations

---

## Schema Overview

Khanect OMNI uses a **multi-tenant PostgreSQL database** with:

- **Row Level Security (RLS)** policies for tenant isolation
- **Encore.go service-per-database** pattern for backend services
- **Supabase Auth** integration for user management
- **Audit logging** for DPDP Act 2023 compliance

```text
┌─────────────────────────────────────────────────────────────┐
│                      PostgreSQL Database                     │
├─────────────────────────────────────────────────────────────┤
│  Supabase Auth Schema          │  Public Schema (App Data)   │
│  ─────────────────────────     │  ─────────────────────────  │
│  • auth.users                  │  • tenants                  │
│  • auth.sessions               │  • profiles                 │
│  • auth.refresh_tokens         │  • patients                 │
│                                │  • appointments             │
│                                │  • inventory                │
│                                │  • billing tables           │
│                                │  • audit logs               │
└─────────────────────────────────────────────────────────────┘
```

---

## Core Tables

### 1. Tenants (Multi-tenant Root)

Every data row belongs to a tenant (hospital/clinic).

```sql
CREATE TABLE public.tenants (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    brand_color TEXT DEFAULT '#F5B8DB',
    logo_url TEXT,
    features_enabled JSONB DEFAULT '{}',
    subscription_status TEXT DEFAULT 'active',
    created_at TIMESTAMPTZ DEFAULT now()
);
```

| Column | Description |
|--------|-------------|
| `id` | Primary key, referenced by all tenant-scoped tables |
| `slug` | URL-friendly identifier (e.g., "khanect-hospital") |
| `features_enabled` | JSONB feature flags per tenant |
| `subscription_status` | active, suspended, cancelled |

**Migration**: `supabase/migrations/20260201042542_001_tenants.sql`

---

### 2. Profiles (User-Tenant Bridge)

Links Supabase Auth users to tenants and roles.

```sql
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    tenant_id UUID REFERENCES public.tenants(id) NOT NULL,
    full_name TEXT,
    role TEXT DEFAULT 'staff',
    is_super_admin BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT now()
);
```

| Column | Description |
|--------|-------------|
| `id` | References `auth.users(id)` - same as Supabase UID |
| `tenant_id` | The user's primary tenant |
| `role` | staff, provider, admin, nurse |
| `is_super_admin` | Platform-level admin access (cross-tenant) |

**Migration**: `supabase/migrations/20260201042552_002_profiles.sql`

---

### 3. Patients

Core patient demographics and medical information.

```sql
CREATE TABLE public.patients (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    abha_number TEXT,
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    date_of_birth DATE,
    gender TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT,
    address JSONB,
    emergency_contact JSONB,
    blood_group TEXT,
    allergies TEXT[],
    medical_history JSONB,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by UUID,
    updated_by UUID,
    idempotency_key VARCHAR(100),
    
    UNIQUE(tenant_id, phone),
    UNIQUE(tenant_id, abha_number),
    UNIQUE(tenant_id, idempotency_key)
);
```

| Column | Description |
|--------|-------------|
| `abha_number` | Ayushman Bharat Health Account (ABDM integration) |
| `address` | JSONB: `{street, city, state, pincode}` |
| `emergency_contact` | JSONB: `{name, phone, relationship}` |
| `allergies` | PostgreSQL array of allergy strings |
| `medical_history` | JSONB for flexible medical record structure |

**Backend Service**: `services/backend/patients/`  
**Migration**: `supabase/migrations/006_core_schema_patients.sql`

---

### 4. Appointments

Scheduling and appointment management.

```sql
CREATE TABLE public.appointments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    provider_id UUID NOT NULL,
    scheduled_at TIMESTAMPTZ NOT NULL,
    duration_minutes INTEGER NOT NULL DEFAULT 30,
    ends_at TIMESTAMPTZ NOT NULL,
    status appointment_status NOT NULL DEFAULT 'scheduled',
    reason TEXT,
    notes TEXT,
    is_recurring BOOLEAN DEFAULT false,
    series_id UUID,
    department_id UUID,
    checked_in_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID,
    updated_by UUID
);
```

**Status Values**: `scheduled`, `confirmed`, `checked_in`, `in_progress`, `completed`, `cancelled`, `no_show`

**Backend Service**: `services/backend/appointments/`  
**Migration**: `services/backend/appointments/migrations/`

---

### 5. Inventory

Hospital inventory and stock tracking.

```sql
CREATE TABLE public.inventory (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    sku VARCHAR(100) NOT NULL,
    category VARCHAR(100) NOT NULL,
    description TEXT,
    quantity INTEGER NOT NULL DEFAULT 0,
    unit VARCHAR(50) NOT NULL,
    reorder_point INTEGER NOT NULL DEFAULT 0,
    reorder_quantity INTEGER NOT NULL DEFAULT 0,
    location VARCHAR(100) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'active',
    unit_cost BIGINT, -- paisa for valuation
    supplier_id VARCHAR(100),
    supplier_name VARCHAR(255),
    expiry_date DATE,
    batch_number VARCHAR(100),
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by UUID,
    updated_by UUID,
    idempotency_key VARCHAR(100),
    
    UNIQUE(tenant_id, sku),
    UNIQUE(tenant_id, idempotency_key)
);
```

**Related Tables**:
- `stock_adjustments` - Audit trail for quantity changes
- `reorder_alerts` - Low stock alerts

**Backend Service**: `services/backend/inventory/`  
**Migration**: `supabase/migrations/20260228160000_inventory_and_reports_tables.sql`

---

### 6. Billing Tables

| Table | Purpose |
|-------|---------|
| `invoices` | Patient invoices and billing |
| `invoice_items` | Line items per invoice |
| `payments` | Payment transactions |
| `insurance_claims` | Insurance claim tracking |
| `insurance_policies` | Patient insurance details |

**Backend Service**: `services/backend/billing/`  
**Migration**: `services/backend/billing/migrations/`

---

### 7. Audit Logs

DPDP Act 2023 compliant audit logging.

```sql
CREATE TABLE public.audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    action VARCHAR(50) NOT NULL,
    resource_type VARCHAR(50) NOT NULL,
    resource_id UUID,
    user_id UUID,
    old_value JSONB,
    new_value JSONB,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

| Action | Description |
|--------|-------------|
| `PATIENT_CREATED` | New patient registration |
| `PATIENT_UPDATED` | Patient data modified |
| `PATIENT_UPDATED_SENSITIVE` | PHI changes (heightened logging) |
| `APPOINTMENT_CREATED` | New appointment booked |
| `APPOINTMENT_CANCELLED` | Appointment cancellation |
| `INVOICE_GENERATED` | Billing invoice created |

**Migration**: `supabase/migrations/006_audit_logs.sql`, `supabase/migrations/010_audit_logging.sql`

---

## RLS Policies

### How RLS Works

Row Level Security ensures users can only access data belonging to their tenant:

```sql
-- Enable RLS on a table
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;

-- Create tenant isolation policy
CREATE POLICY "tenant_isolation_patients" ON patients
    USING (tenant_id = current_setting('app.current_tenant')::uuid)
    WITH CHECK (tenant_id = current_setting('app.current_tenant')::uuid);
```

### Core Helper Functions

```sql
-- Get current user's tenant
CREATE OR REPLACE FUNCTION public.get_my_tenant_id()
RETURNS UUID AS $$
BEGIN
    RETURN (SELECT tenant_id FROM public.profiles WHERE id = auth.uid());
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Check if current user is super admin
CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN COALESCE(
        (SELECT is_super_admin FROM public.profiles WHERE id = auth.uid()),
        FALSE
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

**Migration**: `supabase/migrations/20260201042609_003_rls_helper_functions.sql`

---

### Policy Pattern by Table Type

#### Type 1: Standard Tenant Isolation

```sql
-- Used by: patients, appointments, inventory, etc.
CREATE POLICY "tenant_isolation_<table>" ON <table>
    USING (tenant_id = current_setting('app.current_tenant')::uuid)
    WITH CHECK (tenant_id = current_setting('app.current_tenant')::uuid);
```

#### Type 2: Read-Only Tenant Isolation

```sql
-- Used by: audit logs (users can read their tenant's logs, not modify)
CREATE POLICY "tenant_isolation_readonly" ON audit_logs
    USING (tenant_id = current_setting('app.current_tenant')::uuid);
```

#### Type 3: Super Admin Override

```sql
-- Allows super admins to access all tenants
CREATE POLICY "super_admin_access" ON tenants
    USING (
        is_super_admin() = true 
        OR id = current_setting('app.current_tenant')::uuid
    );
```

---

## Multi-Tenant Data Isolation

### Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         Request                              │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│  1. JWT Validation                                          │
│     - Verify token from Authorization header                │
│     - Extract user_id, tenant_id, role from claims          │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│  2. Tenant Context Injection                                │
│     - Set app.current_tenant = tenant_id                    │
│     - Backend: UserContext with tenantID                    │
│     - Database: RLS policy uses current_setting             │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│  3. Query Execution                                         │
│     - RLS automatically filters by tenant_id                │
│     - Application queries don't need WHERE tenant_id        │
└─────────────────────────────────────────────────────────────┘
```

### Backend Tenant Enforcement

All Go backend services enforce tenant isolation:

```go
// From services/backend/appointments/service.go
func (s *Service) GetAppointment(ctx context.Context, id string) (*Appointment, error) {
    tenantID, err := requireTenant(ctx)
    if err != nil {
        return nil, err
    }
    
    // Query automatically filtered by tenant_id
    query := `SELECT ... FROM appointments WHERE id = $1 AND tenant_id = $2`
    // ...
}
```

### Web Server Function Tenant Context

```typescript
// From apps/web-vite/app/lib/server-fns/middleware/tenant-context.ts
export const tenantFunctionMiddleware = createMiddleware().handler(
  async ({ request, next }) => {
    const tenantId = request.headers.get("x-tenant-id");
    // ... validate and set context
    return next({ context: { tenantId, userId, role } });
  }
);
```

---

## Service Database Mapping

| Service | Database | Tables |
|---------|----------|--------|
| **patients** | `patients` | patients, patient_records |
| **appointments** | `appointments` | appointments, availability |
| **billing** | `billing` | invoices, payments, insurance_claims |
| **inventory** | `inventory` | inventory, stock_adjustments, reorder_alerts |
| **reports** | `reports` | scheduled_reports, report_history |
| **agent** | (shared) | Uses other services via APIs |

**Note**: Backend services use Encore.go's database-per-service pattern. Supabase migrations create tables in the public schema for frontend direct access.

---

## Migration Reference

### Naming Convention

```
supabase/migrations/
├── 001_rls_policies.sql           -- Core RLS setup
├── 002_tenants.sql                -- Tenant table
├── 003_profiles.sql               -- User profiles
├── 006_core_schema_patients.sql   -- Patient tables
├── 20260228160000_inventory_and_reports_tables.sql  -- Timestamped migrations
└── ...
```

### Running Migrations

```bash
# Local development (if using Docker PostgreSQL)
psql -h localhost -U postgres -d khanect -f supabase/migrations/001_rls_policies.sql

# Supabase CLI (if using Supabase local)
supabase db reset

# Production migrations applied automatically via CI/CD
```

---

## Security Notes

1. **Never disable RLS** on production tables
2. **Always include tenant_id** in unique constraints: `UNIQUE(tenant_id, phone)`
3. **Audit sensitive changes** using the audit_log pattern
4. **Use SECURITY DEFINER** only when necessary for helper functions
5. **Validate tenant_id** in application code before database queries

---

## Related Documentation

| Topic | Location |
|-------|----------|
| Tenant isolation security | [`docs/security/tenant-isolation.md`](../security/tenant-isolation.md) |
| Auth architecture | [`docs/auth/architecture.md`](../auth/architecture.md) |
| Backend API | [`docs/api/README.md`](../api/README.md) |
| All migrations | `supabase/migrations/` |
| Backend migrations | `services/backend/*/migrations/` |

---

**Last Updated**: 2026-04-09  
**Verified Against**: supabase/migrations/*, services/backend/*/migrations/
