# Implementation Mapping: Phases 13-17 (2026-02-28)

## Scope
This mapping is based on source inspection of the root implementation paths:
- `D:\Khanect OMNI\services\backend\patients`
- `D:\Khanect OMNI\services\backend\appointments`
- `D:\Khanect OMNI\services\backend\billing`
- `D:\Khanect OMNI\services\backend\inventory`
- `D:\Khanect OMNI\services\backend\reports`
- `D:\Khanect OMNI\services\backend\abdm`

Counting method:
- File counts: `rg --files <path>` counts.
- Endpoint counts: `//encore:api` annotations in `service.go` for each mapped service.

## Phase Mapping Summary
| Phase | Implementation Paths | File Count | Endpoint Count | Notes |
|---|---|---:|---:|---|
| 13 | `services/backend/patients` | 3 | 4 | Patients domain service |
| 14 | `services/backend/appointments` | 3 | 10 | Appointments and availability/schedule |
| 15 | `services/backend/billing` | 3 | 18 | Invoices, payments, claims, billing summary |
| 16 | `services/backend/inventory`, `services/backend/reports` | 6 | 19 | Inventory operations plus reporting |
| 17 | `services/backend/abdm` | 9 | 12 | ABHA, consent, and callback adapter |

## Phase 13 Mapping (Patients)
Mapped files (3):
- `services/backend/patients/service.go`
- `services/backend/patients/patient.go`
- `services/backend/patients/patient_test.go`

Observed endpoints (4):
- `POST /patients`
- `GET /patients/:id`
- `PUT /patients/:id`
- `GET /patients`

Observed features:
- Tenant guard via `requireTenant`.
- Idempotent create path using idempotency key lookup.
- ABHA field handling in patient payload/model.
- List/search/pagination flow in `ListPatients`.
- Sensitive update audit action (`PATIENT_UPDATED_SENSITIVE`).

## Phase 14 Mapping (Appointments)
Mapped files (3):
- `services/backend/appointments/service.go`
- `services/backend/appointments/appointment.go`
- `services/backend/appointments/appointment_test.go`

Observed endpoints (10):
- `POST /appointments`
- `GET /appointments/:id`
- `PATCH /appointments/:id`
- `DELETE /appointments/:id`
- `PATCH /appointments/:id/status`
- `POST /appointments/:id/check-in`
- `GET /appointments`
- `GET /availability/providers/:id`
- `POST /availability/providers`
- `GET /schedule/timeline`

Observed features:
- Conflict checks with transactional `SELECT ... FOR UPDATE` to prevent double-booking.
- Appointment status transition validation.
- Check-in workflow.
- Provider availability APIs and schedule timeline API.
- Tenant guard via `requireTenant`.

## Phase 15 Mapping (Billing)
Mapped files (3):
- `services/backend/billing/service.go`
- `services/backend/billing/billing.go`
- `services/backend/billing/billing_test.go`

Observed endpoints (18):
- `POST /billing/invoices`
- `GET /billing/invoices/:id`
- `PATCH /billing/invoices/:id`
- `DELETE /billing/invoices/:id`
- `POST /billing/invoices/:id/send`
- `GET /billing/invoices/:id/pdf`
- `GET /billing/invoices`
- `POST /billing/payments`
- `GET /billing/payments/:id`
- `POST /billing/payments/:id/refund`
- `GET /billing/payments`
- `POST /billing/insurance-claims`
- `GET /billing/insurance-claims/:id`
- `PATCH /billing/insurance-claims/:id`
- `PATCH /billing/insurance-claims/:id/status`
- `POST /billing/insurance-claims/:id/documents`
- `GET /billing/insurance-claims`
- `GET /billing/reports/summary`

Observed features:
- Tenant guard via `requireTenant`.
- Integer paisa arithmetic and GST helpers in model layer.
- Invoice, payment, and insurance claim status/state transitions.
- Refund validation and refund posting flow.
- Audit event calls for invoice/payment/claim lifecycle actions.

## Phase 16 Mapping (Inventory + Reports)
Mapped files (6):
- `services/backend/inventory/service.go`
- `services/backend/inventory/inventory.go`
- `services/backend/inventory/inventory_test.go`
- `services/backend/reports/service.go`
- `services/backend/reports/reports.go`
- `services/backend/reports/reports_test.go`

Observed endpoints (19):
- Inventory (9):
`POST /inventory`, `GET /inventory/:id`, `PUT /inventory/:id`, `DELETE /inventory/:id`, `POST /inventory/:id/adjust`, `GET /inventory`, `GET /inventory/low-stock`, `GET /inventory/:id/adjustments`, `POST /inventory/check-reorder`
- Reports (10):
`GET /reports/inventory/summary`, `GET /reports/inventory/low-stock`, `GET /reports/inventory/usage`, `GET /reports/inventory/valuation`, `GET /reports/inventory/movement`, `GET /reports/history`, `POST /reports/scheduled`, `GET /reports/scheduled`, `PATCH /reports/scheduled/:id`, `DELETE /reports/scheduled/:id`

Observed features:
- Inventory idempotent create path and SKU uniqueness checks.
- Inventory soft delete via `is_active=false`.
- Low-stock/reorder detection and reorder alert insertion.
- Stock adjustment history endpoints.
- Reporting set includes summary, low-stock, usage, valuation, movement, history, and scheduled report lifecycle.
- Tenant guard via `requireTenant` across both services.

## Phase 17 Mapping (ABDM Adapter)
Mapped files (9):
- `services/backend/abdm/service.go`
- `services/backend/abdm/types.go`
- `services/backend/abdm/client.go`
- `services/backend/abdm/repository.go`
- `services/backend/abdm/security.go`
- `services/backend/abdm/service_test.go`
- `services/backend/abdm/README.md`
- `services/backend/abdm/migrations/001_abdm_tables.up.sql`
- `services/backend/abdm/migrations/001_abdm_tables.down.sql`

Observed endpoints (12):
- `POST /abdm/abha/create`
- `POST /abdm/abha/link`
- `POST /abdm/abha/search`
- `GET /abdm/abha/:id/status`
- `POST /abdm/consent/request`
- `GET /abdm/consent/:id/status`
- `POST /abdm/consent/:id/revoke`
- `GET /abdm/consent/patient/:id`
- `POST /abdm/callback/hip/consent`
- `POST /abdm/callback/hip/data`
- `POST /abdm/callback/hiu/notify`
- `POST /abdm/callback/gateway/error`

Observed features:
- Tenant guard on authenticated ABDM APIs via `requireTenant`.
- Consent artifact persistence and consent status update flows.
- Callback signature verification (`security.go`) with ECDSA/HMAC paths.
- Callback idempotency checks (`IsCallbackProcessed`) and callback logging (`LogCallback`).
- ABHA masking in logs (`MaskABHANumber`) and callback payload sanitization.
