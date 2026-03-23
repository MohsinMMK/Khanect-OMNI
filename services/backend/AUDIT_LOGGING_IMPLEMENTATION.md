# Backend Audit Logging Implementation

## Overview
This document summarizes the implementation of DPDP Act 2023 compliant audit logging across all 5 Go domain services in the Khanect OMNI backend.

## Changes Made

### 1. New Shared Audit Log Package (`services/backend/auditlog/`)

**Files Created:**
- `auditlog.go` - Core audit logging functionality
- `auditlog_unit_test.go` - Unit tests (can run without Encore runtime)
- `auditlog_test.go` - Integration tests (requires Encore runtime)

**Key Features:**
- `Entry` struct with all required fields (ID, TenantID, UserID, Action, ResourceType, ResourceID, OldValues, NewValues, Changes, IPAddress, UserAgent, CreatedAt)
- `Logger` struct with database integration
- Helper methods: `LogCreate()`, `LogUpdate()`, `LogDelete()`, `LogRead()`
- Change tracking for update operations
- Fallback to structured logging (`rlog`) when database is unavailable
- Query functionality for retrieving audit logs

### 2. Database Migrations

**Billing Service** (`services/backend/billing/migrations/`)
- `002_audit_logs.up.sql` - Creates audit_logs table with indexes
- `002_audit_logs.down.sql` - Drops audit_logs table

**Appointments Service** (`services/backend/appointments/migrations/`)
- `004_audit_logs.up.sql` - Creates audit_logs table with indexes
- `004_audit_logs.down.sql` - Drops audit_logs table

**Patients Service** (`services/backend/patients/migrations/`)
- `002_audit_logs.up.sql` - Creates audit_logs table with PHI-specific indexes
- `002_audit_logs.down.sql` - Drops audit_logs table
- Includes partial index for PHI access logging (`action LIKE '%_READ'`)

**Inventory Service** (`services/backend/inventory/migrations/`)
- `002_audit_logs.up.sql` - Creates audit_logs table with indexes
- `002_audit_logs.down.sql` - Drops audit_logs table

**Reports Service** (`services/backend/reports/migrations/`)
- `002_audit_logs.up.sql` - Creates audit_logs table with indexes
- `002_audit_logs.down.sql` - Drops audit_logs table

### 3. Service Updates

All 5 services were updated with the following pattern:

**Import Added:**
```go
"backend/auditlog"
```

**Service Struct Updated:**
```go
type Service struct {
    db     *sqldb.Database
    logger *auditlog.Logger
}
```

**initService Updated:**
```go
func initService() (*Service, error) {
    return &Service{
        db:     dbService,
        logger: auditlog.NewLogger(dbService),
    }, nil
}
```

**auditLog Methods Updated:**
```go
func (s *Service) auditLog(ctx context.Context, action string, resourceType string, entityID uuid.UUID, oldVal, newVal interface{}) {
    if s.logger == nil {
        return
    }
    
    if oldVal == nil && newVal != nil {
        s.logger.LogCreate(ctx, action, resourceType, entityID, newVal)
    } else if oldVal != nil && newVal == nil {
        s.logger.LogDelete(ctx, action, resourceType, entityID, oldVal)
    } else {
        s.logger.LogUpdate(ctx, action, resourceType, entityID, oldVal, newVal)
    }
}
```

### 4. Audit Log Actions by Service

**Billing Service:**
- `INVOICE_CREATED` - New invoice created
- `INVOICE_UPDATED` - Invoice modified
- `INVOICE_CANCELLED` - Invoice cancelled
- `INVOICE_SENT` - Invoice sent to patient
- `PAYMENT_RECORDED` - Payment received
- `PAYMENT_REFUNDED` - Payment refunded
- `INSURANCE_CLAIM_CREATED` - New insurance claim
- `INSURANCE_CLAIM_UPDATED` - Claim updated
- `INSURANCE_CLAIM_STATUS_CHANGED` - Claim status transition

**Appointments Service:**
- `APPOINTMENT_CREATED` - New appointment scheduled
- `APPOINTMENT_UPDATED` - Appointment rescheduled/modified
- `APPOINTMENT_CANCELLED` - Appointment cancelled
- `APPOINTMENT_STATUS_CHANGED` - Status transition (scheduled→confirmed→completed)
- `APPOINTMENT_CHECKED_IN` - Patient check-in recorded

**Patients Service:**
- `PATIENT_CREATED` - New patient registered
- `PATIENT_UPDATED` - Patient info modified
- `PATIENT_UPDATED_SENSITIVE` - PHI fields modified (name, DOB, gender, ABHA)

**Inventory Service:**
- `INVENTORY_ITEM_CREATED` - New inventory item added
- `INVENTORY_ITEM_UPDATED` - Item details modified
- `INVENTORY_ITEM_DELETED` - Item soft-deleted
- `STOCK_ADJUSTED` - Stock quantity adjusted

**Reports Service:**
- `REPORT_GENERATED` - Report generated (inventory, usage, valuation, movement, low-stock)
- `SCHEDULED_REPORT_CREATED` - Scheduled report created
- `SCHEDULED_REPORT_UPDATED` - Scheduled report modified
- `SCHEDULED_REPORT_DELETED` - Scheduled report removed

## Audit Log Format

Each audit log entry contains:

```json
{
  "id": "uuid",
  "tenant_id": "uuid",
  "user_id": "uuid",
  "action": "RESOURCE_ACTION",
  "resource_type": "resource_name",
  "resource_id": "uuid",
  "old_values": { /* previous state */ },
  "new_values": { /* new state */ },
  "changes": { /* only changed fields with from/to values */ },
  "ip_address": "xxx.xxx.xxx.xxx",
  "user_agent": "string",
  "created_at": "2026-03-24T00:00:00Z"
}
```

## DPDP Act 2023 Compliance

This implementation addresses the following DPDP Act 2023 requirements:

1. **Data Principal Rights** - Audit trail enables tracking of data access and modifications
2. **Security Safeguards** - Immutable audit logs for detecting unauthorized access
3. **Data Breach Notification** - Audit logs help identify breach scope and affected records
4. **Consent Management** - Track consent-related operations for data processing
5. **Purpose Limitation** - Monitor data access patterns to ensure data is used for intended purposes

## Testing

### Unit Tests
Run unit tests (without Encore runtime):
```bash
cd services/backend
go test ./auditlog/... -v -tags="!encore"
```

### Full Tests
Run full tests (requires Encore runtime):
```bash
cd services/backend
encore test ./...
```

### Build Verification
```bash
cd services/backend
go build ./...
```

## Database Schema

### audit_logs Table

| Column | Type | Description |
|--------|------|-------------|
| id | UUID PK | Unique audit log entry ID |
| tenant_id | UUID | Multi-tenant isolation |
| user_id | UUID | User who performed action |
| action | VARCHAR(64) | Action type (e.g., PATIENT_CREATED) |
| resource_type | VARCHAR(32) | Type of resource (patient, invoice, etc.) |
| resource_id | UUID | ID of affected resource |
| old_values | JSONB | Previous state (for updates/deletes) |
| new_values | JSONB | New state (for creates/updates) |
| changes | JSONB | Only changed fields (diff for updates) |
| ip_address | INET | Client IP address |
| user_agent | TEXT | Client user agent |
| created_at | TIMESTAMPTZ | Timestamp of action |

### Indexes

All services have indexes on:
- `tenant_id + created_at DESC` - For listing recent audit logs
- `tenant_id + resource_type + resource_id` - For resource history
- `tenant_id + action + created_at DESC` - For action-specific queries
- `tenant_id + user_id + created_at DESC` - For user activity tracking

Patients service has additional:
- Partial index for PHI access (`action LIKE '%_READ'`)

## Migration Notes

1. Run migrations in order using Encore's migration system:
   ```bash
   encore db migrate billing
   encore db migrate appointments
   encore db migrate patients
   encore db migrate inventory
   encore db migrate reports
   ```

2. Existing data is not affected - audit logging starts fresh from migration time

3. Fallback logging ensures audit events are captured even if database is unavailable

## Files Modified

- `services/backend/billing/service.go`
- `services/backend/appointments/service.go`
- `services/backend/patients/service.go`
- `services/backend/inventory/service.go`
- `services/backend/reports/service.go`

## Files Created

- `services/backend/auditlog/auditlog.go`
- `services/backend/auditlog/auditlog_unit_test.go`
- `services/backend/auditlog/auditlog_test.go`
- `services/backend/billing/migrations/002_audit_logs.up.sql`
- `services/backend/billing/migrations/002_audit_logs.down.sql`
- `services/backend/appointments/migrations/004_audit_logs.up.sql`
- `services/backend/appointments/migrations/004_audit_logs.down.sql`
- `services/backend/patients/migrations/002_audit_logs.up.sql`
- `services/backend/patients/migrations/002_audit_logs.down.sql`
- `services/backend/inventory/migrations/002_audit_logs.up.sql`
- `services/backend/inventory/migrations/002_audit_logs.down.sql`
- `services/backend/reports/migrations/002_audit_logs.up.sql`
- `services/backend/reports/migrations/002_audit_logs.down.sql`
- `services/backend/AUDIT_LOGGING_IMPLEMENTATION.md` (this file)
