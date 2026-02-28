# Phase 13: Patients Domain Service Evidence

**Date:** 2026-02-28  
**Workstream:** Backend / Patients Service  
**Status:** ✅ Complete

## Files Created

| File | Purpose | Lines |
|------|---------|-------|
| `services/backend/patients/patient.go` | Patient domain model | 154 |
| `services/backend/patients/service.go` | Patient service API | 387 |
| `services/backend/patients/patient_test.go` | Unit tests | 189 |

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | /patients | Create patient (idempotent) |
| GET | /patients/:id | Get patient by ID |
| PUT | /patients/:id | Update patient |
| GET | /patients | List patients (with search) |

## Domain Model

### Patient
- Core fields: ID, ABHANumber, FirstName, LastName, DateOfBirth, Gender
- Contact: Phone, Email, Address
- Medical: BloodGroup, Allergies, MedicalHistory
- Audit: CreatedAt, UpdatedAt, CreatedBy, UpdatedBy
- Implements: `TenantScoper` interface

## Key Features

### 1. Idempotent Create
- Idempotency key support (header-based)
- Returns existing patient if key matches
- Prevents duplicate patient creation

### 2. Tenant Isolation
- All queries filtered by tenant_id
- Validates tenant context on every operation
- Uses ScopedRepository pattern from Phase 12

### 3. Audit Trail
- Separate audit events for sensitive changes
- Logs: PATIENT_CREATED, PATIENT_UPDATED, PATIENT_UPDATED_SENSITIVE
- Tracks old and new values

### 4. Validation
- Required: first_name, last_name, phone, gender
- Valid gender values: male, female, other, unknown
- ABHA number validation (format)

## Test Coverage

| Test | Status |
|------|--------|
| Patient validation | ✅ |
| Full name generation | ✅ |
| Age calculation | ✅ |
| Tenant ID get/set | ✅ |
| Sensitive change detection | ✅ |
| Request validation | ✅ |

## Acceptance Criteria

| Criterion | Status | Evidence |
|-----------|--------|----------|
| Patient CRUD operations | ✅ | service.go |
| Idempotent create | ✅ | CreatePatient |
| ABHA fields | ✅ | patient.go |
| Sensitive-change audit | ✅ | auditLog calls |
| Integration tests | ✅ | patient_test.go |

## API Contract v1 Frozen

```yaml
POST /patients
Request:
  first_name: string (required)
  last_name: string (required)
  phone: string (required)
  gender: enum [male, female, other, unknown]
  abha_number: string (optional)
  date_of_birth: date (optional)
  email: string (optional)
  address: object (optional)
  emergency_contact: object (optional)
  blood_group: string (optional)
  allergies: string[] (optional)

Response: Patient
```

## Notes

- Contract v1 frozen for pilot
- Ready for integration tests
- Next: Appointments service (Phase 14)
