# Backend-Frontend Coverage Matrix

Last refreshed: 2026-07-16 (matrix kept; run audit script for live inventory)

This matrix maps repo-backed backend capability to the visible web app surface. It is intentionally conservative: backend-only modules are not product promises until there is a routed frontend workflow, data contract, and role-appropriate UX.

Run the source inventory with:

```bash
node scripts/audit/backend-frontend-coverage.mjs
```

## Status Legend

| Status | Meaning |
| --- | --- |
| `ready` | Backend, server function/data access, route, and visible workflow exist. |
| `partial` | Some workflow is visible, but depth or mutation coverage is incomplete. |
| `backend-only` | Encore endpoint exists, but no clear frontend workflow is wired. |
| `frontend-only` | Route or marketing/UI exists without confirmed backend coverage. |
| `defer` | Deliberately not exposed; needs product validation or credentials. |

## Matrix

| Workflow | Backend source | Frontend route/data surface | Owner role | Status | Notes |
| --- | --- | --- | --- | --- | --- |
| Patient administration | `patients`, patient server data | Admin patients list/detail/new/edit | Admin / operations lead | `ready` | Includes patient records, documents, vitals, diagnoses, medications, and tenant-scoped CRUD. |
| Appointments and schedule | `appointments`, schedule timeline | Admin schedule, provider schedule, mobile booking | Admin / doctor / patient | `ready` | Core schedule and appointment flows are visible. |
| Insurance / TPA claims pre-auth | `billing`, `inpatient/api_billing.go`, claims functions | Admin billing, claims server functions, provider TPA pre-auth/claims/settlements/reconciliation | Billing / admin | `partial` | Core TPA read worklists are wired; write flows beyond existing claim actions remain backend-only. |
| Bed and facilities turnover | `inpatient` beds/wards, facilities helpers | Admin bed turnover board, facilities beds/jobs/alerts/history, provider facilities worklists | Facilities manager / operations lead | `partial` | Bed turnover and key facilities read worklists are visible; deeper facilities automation remains backend-only. |
| Ward requisitions and inventory | `inventory`, `fulfillment`, supply-chain endpoints | Fulfillment board, queue, requisitions, inventory, alerts, provider supply-chain read worklists | Pharmacy / fulfillment team | `partial` | Ward requisitions, inventory, and selected supply-chain read views are user-visible; broad supply-chain mutations remain backend-only. |
| Audit, consent, and compliance | `compliance`, audit log helpers | Admin compliance, consents, audit logs, anonymization | Compliance / admin | `ready` | DPDP-facing compliance surfaces exist with tenant-scoped server functions. |
| Network oversight | `reports/network`, platform server functions, tenant platform operations endpoints | Network occupancy route, platform hospitals/users/settings, provider platform operations worklists | Group / platform operator | `partial` | Network dashboards and selected tenant platform read worklists are wired; broader configuration mutations remain backend-only. |
| Provider clinical workspace | Provider routes, patient context, schedule, clinical helpers | Provider workspace home, patients, patient detail, schedule, settings | Doctor / provider | `partial` | Specialty depth varies by module. |
| AI supervised operational support | `agent` service | Admin AI assistant, voice routes, LiveKit token flow | Admin / provider | `partial` | AI is support tooling, not autonomous clinical decision-making. |
| ABDM readiness | `abdm` service | Consent/security copy, selected patient context hooks | Compliance / admin | `partial` | ABDM readiness can be described; do not claim live/deployed ABDM integration until credentials and callbacks are verified. |
| Mobile patient self-service | `mobile`, `appointments`, patient self APIs | Patient mobile app routes | Patient | `partial` | Mobile app covers booking, records, vitals/labs/timeline, and voice entry points. |
| Staff mobile operations | `mobile`, shifts/tasks/clinical notes | Staff mobile app routes | Staff / nurse | `partial` | Mobile operational flows exist; parity with web varies. |
| Specialty inpatient modules | `inpatient/api_*` specialty modules | Many provider specialty placeholder routes | Specialist teams | `backend-only` | Ambulance, ophthalmology, oncology, maternity, mortuary, pediatrics, marketing, and similar modules need product review before public claims. |
| Launch/readiness modules | `inpatient/api_launch.go` | No buyer-facing operational workflow | Platform / ops | `defer` | E2E/load/security/readiness endpoints are internal operational evidence, not hospital product workflow. |
| Backend jobs queue | `jobs` service | Background worker and job API only | System | `defer` | Queue semantics should stay internal except job status surfaces explicitly designed for users. |
| Idempotency middleware | `idempotency` service | Middleware/infra only | System | `defer` | Infrastructure capability, not a standalone frontend page. |

## Public Claim Rule

Every public website claim must map to `ready` or `partial`. Do not expose every backend endpoint just because it exists.

Allowed public language today:
- Patient administration, appointments, bed turnover, billing, claims pre-auth, TPA follow-up, ward requisitions, inventory, compliance, audit logs, consents, anonymization, network occupancy, Provider workspace, supervised AI, and ABDM readiness.

Avoid until upgraded:
- Live ABDM integration, verified customer metrics, autonomous clinical AI, production specialty-module completeness, and unsupported hospital logos/testimonials.

## Next Priorities

1. Normalize every web-to-Encore call through `getEncoreApiBaseUrl()` and server-only fetch helpers.
2. Expand only hospital-critical `partial` rows before specialty breadth.
3. Add route and server-function tests whenever a row moves from `backend-only` or `partial` to `ready`.
