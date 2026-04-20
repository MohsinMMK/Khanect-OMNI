# Access Control

## Three layers of control

Omni Health combines identity, relationship authorization, and application RBAC.

1. **Supabase Auth**: issues JWTs with claims such as `x-tenant-id`, `x-role`, and `x-user-id`.
2. **OpenFGA**: defines who can invoke which agent capabilities inside a tenant.
3. **Application RBAC**: role-capability guards in the app and API determine visible actions and allowed operations.

## Enforcement modes

OpenFGA enforcement is controlled by `OPENFGA_ENFORCEMENT_MODE`:
- `disabled`: checks are bypassed
- `shadow`: checks run and log without blocking
- `enforce`: checks are authoritative

## Agent relations in OpenFGA

| Type | Relation | Meaning |
|------|----------|---------|
| `agent` | `can_invoke` | Base permission to call an agent endpoint |
| `agent` | `can_invoke_clinical` | Permission to use clinical agent capabilities |
| `agent` | `can_invoke_compliance` | Permission to use compliance capabilities |
| `agent` | `can_read_billing` | Read-only billing access |
| `agent` | `can_write_billing` | State-changing billing access |
| `voice_session` | `can_initiate` | Permission to start a voice session |
| `voice_session` | `belongs_to` | Tenant ownership of the session |
| `tenant` | `member` | User belongs to a tenant |
| `tenant` | `admin` | User has tenant-level admin rights |

## Permission semantics

- `FULL`: can invoke the agent and perform the state-changing actions allowed for that role inside the tenant boundary.
- `READ`: can query information but cannot trigger state-changing operations.
- `NONE`: cannot access the capability.

## Role-to-agent matrix

| Role (Display → Code) | Triage | Booking | Clinical | Billing | Compliance |
|-----------------------|--------|---------|----------|---------|------------|
| **Patient** → `CompatRolePatient` | `FULL` | `FULL` | `NONE` | `NONE` | `NONE` |
| **Doctor** → `CompatRoleProvider` | `FULL` | `FULL` | `FULL` | `READ` | `READ` |
| **Nurse** → `CompatRoleNurse` | `FULL` | `FULL` | `READ` | `READ` | `NONE` |
| **Receptionist** → `CompatRoleStaff` | `FULL` | `FULL` | `NONE` | `FULL` | `NONE` |
| **Admin** → `CompatRoleAdmin` | `FULL` | `FULL` | `FULL` | `FULL` | `FULL` |
| **Super Admin** → `CompatRoleAdmin` | `FULL` | `FULL` | `FULL` | `FULL` | `FULL` |

### Code role mapping

The `NormalizeCompatRole` function in `services/backend/agent/types.go` maps incoming role strings to `CompatRole` constants:

| Input Role(s) | CompatRole | Permission Set |
|---------------|------------|----------------|
| `super_admin`, `admin` | `CompatRoleAdmin` | `read:ai`, `write:ai`, `admin:ai`, `read:patients`, `write:appointments` |
| `provider` | `CompatRoleProvider` | `read:ai`, `write:ai`, `read:patients`, `write:notes` |
| `nurse` | `CompatRoleNurse` | `read:ai`, `read:patients`, `write:notes` |
| `fulfillment`, `facilities`, `staff` | `CompatRoleStaff` | `read:ai`, `write:appointments` |
| `patient` (default) | `CompatRolePatient` | `read:ai`, `write:self` |

### Tool access by role

Tools in `services/backend/agent/tools.go` define `RequiredRole`:

| Tool | RequiredRole | Available To |
|------|--------------|--------------|
| `assess_symptoms`, `search_slots`, `create_booking`, `cancel_booking`, `get_patient_bookings` | `CompatRolePatient` | Patient, Nurse, Provider, Staff, Admin |
| `get_patient_count`, `calculate_gst` | `CompatRoleStaff` | Staff, Provider, Admin |
| `lookup_icd11_code`, `check_drug_interactions` | `CompatRoleProvider` | Provider, Admin |

## Role-specific intent

- **Patients** can use triage and booking for themselves. No clinical or billing tools are available to patients.
- **Doctors** (`CompatRoleProvider`) have full clinical access including medication checks and ICD-11 lookups, plus read access to billing.
- **Nurses** (`CompatRoleNurse`) can read patient data and write notes, but clinical decision tools require provider role. They have read access to billing.
- **Receptionists** map to `CompatRoleStaff` and handle logistics: triage, booking, and billing operations. No clinical data access.
- **Admins** have full coverage across all agents, with compliance access reserved for administrative roles.

## Enforcement points

- Backend: JWT middleware, tenant middleware, RBAC middleware, and OpenFGA checks before dispatch.
- Web: `apps/web-vite/app/lib/auth/openfga.ts` and `apps/web-vite/app/lib/auth/role-capabilities.ts`.
- Agent boundary: the orchestrator blocks restricted agent dispatch before any model call or adapter access.
