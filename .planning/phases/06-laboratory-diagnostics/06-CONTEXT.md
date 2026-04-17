# Phase 06: Laboratory & Diagnostics Integration - Context

**Gathered:** 2026-04-17
**Status:** Ready for planning
**Source:** ROADMAP.md + Codebase pattern analysis

</domain>

## Phase Boundary

Connect clinical workflows to diagnostic orders, results, and digital report delivery.

**What this phase delivers:**
1. Provider can order a CBC + RFT panel for a patient in 3 clicks
2. Lab technician can enter results; abnormal values are visually flagged
3. Patient can view their latest lab report in the mobile app within 1 hour of approval

**Out of scope:**
- AI-powered diagnostic interpretation (Phase 07)
- External lab network integration (Phase 08)
- Patient-generated health data import (Phase 09)

</domain>

<decisions>
## Implementation Decisions

### Orders & Fulfillment
- Lab orders flow through the existing fulfillment queue system (Phase 05)
- Order types: `lab` (blood tests, urine tests) and `diagnostic` (X-ray, MRI, CT, ultrasound)
- Each order maps to a fulfillment queue item with status lifecycle: pending -> in_progress -> completed/cancelled
- Orders are tenant-scoped and patient-linked

### Schema
- Extend `fulfillment_items` table or create `lab_orders` + `lab_results` tables
- Need: order metadata (test panel, urgency, ordering provider), results (values, units, reference ranges, flags)
- RLS policies: providers can create orders; lab technicians can update results; patients can read approved results

### Backend (Go + Encore)
- Extend `services/backend/fulfillment/` or create `services/backend/lab/` service
- Endpoints: create order, list orders for patient, update results, approve results, list for technician
- Audit logging on all mutations (`data_write` for orders, `data_access` for result viewing)

### Web Dashboard
- Provider workspace: "Order Lab Tests" quick action + dialog
- Patient workspace: Lab results tab with visual flagging for abnormal values
- Fulfillment persona: Lab queue processing with result entry form
- Results entry: structured form with value, unit, reference range, flag (normal/low/high/critical)

### Mobile (Patient App)
- New "Lab Reports" section in patient records
- List of reports with status (pending / ready)
- PDF or structured view of approved results
- Push notification when results are ready

### Data Layer
- Extend `@khanect/data-layer` with lab order mutations and queries
- Valibot contracts for lab order create, result update, result list
- TanStack Query hooks for web; tRPC runtime bridge for mobile

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Architecture & Patterns
- `.planning/codebase/ARCHITECTURE.md` — System architecture
- `.planning/codebase/CONVENTIONS.md` — Coding conventions
- `.planning/codebase/STACK.md` — Tech stack
- `CLAUDE.md` — Project-specific guidelines
- `AGENTS.md` — Agent instructions and quick commands

### Phase 05 (Precedent)
- `.planning/phases/05-pharmacy-inventory/05-PLAN-01.md` — Backend fulfillment service
- `.planning/phases/05-pharmacy-inventory/05-PLAN-02.md` — Web data layer
- `.planning/phases/05-pharmacy-inventory/05-PLAN-03.md` — Frontend UI
- These establish the fulfillment queue pattern that lab orders will extend

### UI/Design
- `docs/reference/screen-specs/fulfillment/queue.md` — Fulfillment queue (already includes lab/diagnostic types)
- `docs/reference/screen-specs/fulfillment/fulfillment-board.md` — Fulfillment board
- `.gsd/templates/frontend-execution.md` — Frontend execution checklist
- `.gsd/templates/backend-execution.md` — Backend execution checklist
- `.gsd/templates/hipaa-checklist.md` — PHI compliance checklist

### Existing Code Patterns
- `services/backend/fulfillment/` — Existing fulfillment service (model for lab service)
- `apps/web-vite/app/lib/server-fns/` — Server functions pattern
- `apps/web-vite/app/routes/` — Route file patterns
- `packages/data-layer/src/` — Data layer hooks and contracts
- `supabase/migrations/` — Migration patterns

</canonical_refs>

<specifics>
## Specific Ideas

### Test Panels
- Pre-configured panels: CBC (Complete Blood Count), RFT (Renal Function Test), LFT (Liver Function Test), Lipid Profile, Thyroid Profile, HbA1c
- Each panel has a list of test parameters with reference ranges
- Providers can order full panels or individual tests

### Result Entry
- Lab technician enters results in a grid/table format
- Automatic flag calculation: compare value against reference range
- Visual indicators: green (normal), yellow (borderline), red (abnormal), purple (critical)
- Critical values trigger immediate alert to ordering provider

### Approval Workflow
- Results must be approved by senior lab technician or pathologist before patient-visible
- Unapproved results show as "pending review" to provider, invisible to patient
- Approval is a separate mutation with audit logging

### Digital Reports
- Approved results generate a PDF report (using existing Gotenberg/fpdf infrastructure from BILL-01)
- Report includes hospital header, patient info, test results, reference ranges, technician signature, approval signature
- Stored in Supabase Storage with tenant-isolated RLS (reuse `patient-documents` pattern from Phase 02)

### Mobile Notifications
- When results are approved, push notification sent to patient app
- Deep link opens the lab report detail view
- Uses existing notification infrastructure (if any) or extends it

</specifics>

<deferred>
## Deferred Ideas

- AI-powered diagnostic suggestions (Phase 07)
- Integration with external diagnostic centers (Phase 08)
- Historical trend charts for lab values (Phase 09)
- Patient comparison against population benchmarks (Phase 10)

</deferred>

---

*Phase: 06-laboratory-diagnostics*
*Context gathered: 2026-04-17*
