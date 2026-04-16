---
phase: "05"
name: pharmacy-inventory
discussed: "2026-04-16"
status: discussed
---

# Phase 05: Pharmacy & Inventory Management - Context

**Gathered:** 2026-04-16
**Status:** Ready for planning

<domain>
## Phase Boundary

This phase delivers end-to-end medication and supply tracking across wards and pharmacies. It includes:
1. **Inventory-to-web integration** — Connect the existing Go/Encore inventory service to the web fulfillment UI
2. **Ward medication requests** — Enable both provider prescription-driven pharmacy queues and nurse-initiated ward requisitions
3. **Stock alerts & expiry management** — Surface low-stock and expiring-soon warnings with configurable thresholds
4. **Pharmacy fulfillment queue** — Give pharmacy staff a working queue to view, prioritize, and action requests

Out of scope for this phase:
- Supplier/purchase-order management (end-to-end procurement)
- Barcode/QR scanning at the point of dispense
- Mobile app pharmacy workflows
- Advanced analytics dashboards with charts and forecasting
</domain>

<decisions>
## Implementation Decisions

### Data Integration Pattern
- **D-01:** The web fulfillment UI will call the existing Encore inventory service via TanStack Start server functions. The Encore `inventory` database remains the single source of truth.
- **D-02:** The current Supabase-only `fulfillment-data.ts` stubs will be replaced or bridged with server functions that proxy to Encore endpoints (`/inventory`, `/inventory-alerts/low-stock`, `/inventory/:id/adjust`, etc.).
- **D-03:** RLS tenant isolation is enforced by the Encore service (it already uses `requireTenant`). Web server functions must pass the tenant context through JWT middleware.

### Ward Medication Request Flow
- **D-04:** **Both paths into the pharmacy queue:**
  1. **Provider prescription → auto-queue:** When a provider prescribes medication via the patient workspace (`PrescribeMedicationDialog`), the system automatically creates a pharmacy fulfillment queue item.
  2. **Nurse ward requisition:** A new "Ward Requisitions" page under the fulfillment persona lets nurses request medications/supplies by selecting a ward/bed and needed items.
- **D-05:** Pharmacy sees all requests in a unified **Fulfillment Queue** with type badges (`prescription`, `requisition`).
- **D-06:** Queue items support statuses: `pending`, `in_progress`, `completed`, `cancelled`.

### Expiry Warnings & Safety Stock
- **D-07:** The inventory table shows inline badges for:
  - `Low stock` — when `quantity <= reorder_point`
  - `Expiring soon` — when `expiry_date` is within a configurable warning window (default 30 days)
  - `Expired` — when `expiry_date` has passed
- **D-08:** Pharmacy staff can edit `reorder_point` and `reorder_quantity` per item via an inline action or sheet dialog. Changes are persisted through the Encore API.
- **D-09:** The **Alerts** page lists actionable low-stock and expiring-soon items. Each alert card links directly to the item and offers a quick **"Adjust stock"** action.
- **D-10:** Alerts can be **acknowledged** so pharmacy staff can mark that they've seen a low-stock warning and are handling it.

### Claude's Discretion
- Exact badge color choices and alert card layout
- Whether to use a dialog or a side sheet for the "Adjust stock" flow
- Specific queue sorting defaults (recommended: priority `stat` first, then oldest first)
- Whether to show a compact toast or a banner when a new prescription is auto-queued
- Exact field set on the Ward Requisitions form (minimum: ward/bed, item selector, quantity, notes)
</decisions>

<canonical_refs>
## Canonical References

### Backend inventory service
- `services/backend/inventory/service.go` — Encore inventory CRUD, stock adjustments, reorder alerts
- `services/backend/inventory/migrations/001_inventory.up.sql` — Inventory schema
- `services/backend/inventory/migrations/002_audit_logs.up.sql` — Audit logging schema

### Web fulfillment UI (stubs / existing routes)
- `apps/web-vite/src/lib/server/fulfillment-data.ts` — Current Supabase-only fulfillment data helpers (to be replaced/bridged)
- `apps/web-vite/src/components/tables/fulfillment-inventory-table.tsx` — Existing inventory table UI
- `apps/web-vite/src/routes/_authenticated._fulfillment.inventory.lazy.tsx` — Inventory route
- `apps/web-vite/src/routes/_authenticated._fulfillment.queue.lazy.tsx` — Queue route
- `apps/web-vite/src/routes/_authenticated._fulfillment.alerts.lazy.tsx` — Alerts route
- `apps/web-vite/src/components/shell/fulfillment-sidebar-config.ts` — Fulfillment sidebar nav

### Patient workspace prescription flow
- `apps/web-vite/src/components/patient/modals/PrescribeMedicationDialog.tsx` — Existing prescription dialog

### Database migrations
- `supabase/migrations/20260228160000_inventory_and_reports_tables.sql` — Supabase-side inventory/reporting tables (note: Encore uses its own `inventory` table; integration path is via API, not shared DB)

### Project conventions
- `.planning/codebase/CONVENTIONS.md` — Server function patterns, component patterns
- `.planning/codebase/STACK.md` — Tech stack reference
</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `fulfillment-inventory-table` already implements search, sorting, pagination, virtualized rows, and mobile cards
- `Badge`, `Card`, `Sheet`, `Dialog`, `Table`, `Input`, `Button` from `@khanect/ui` are already imported and used
- `createServerFn` + middleware pattern (`jwtInterceptorMiddleware`, `tenantFunctionMiddleware`) for backend calls
- Existing `PrescribeMedicationDialog` can be extended to enqueue a pharmacy request after saving the prescription

### Established Patterns
- TanStack Query (`useSuspenseQuery`, `useMutation`) with query invalidation on mutations
- Server functions use Valibot contracts for input validation
- Audit logging uses `logAuditEvent` with actions like `"data_write"` and `"data_access"`
- Route-based persona layouts (`_authenticated._fulfillment`)

### Integration Points
- Add Encore API client calls inside new or updated TanStack Start server functions in `apps/web-vite/src/lib/server-fns/`
- Queue data likely needs a new backend endpoint or table (Encore does not yet have a `fulfillment_queue` domain)
- Ward requisitions UI connects to the same queue creation endpoint
</code_context>

<specifics>
## Specific Ideas

- Ward Requisitions page should let nurses scan or search inventory by name/SKU, then pick quantity and urgency (routine / urgent / stat)
- Pharmacy queue should visually distinguish `prescription` (patient-specific) from `requisition` (ward-level supply)
- Inventory badges: low stock = warning/amber tone, expiring soon = info/blue tone, expired = destructive/red tone
- Quick "Adjust stock" should open a small dialog with: current qty, new qty, reason dropdown (restock, damaged, expired, correction)
</specifics>

<deferred>
## Deferred Ideas

- Supplier/purchase-order management — belongs in a procurement phase
- Barcode/QR scanning at point of dispense — mobile hardware integration phase
- Predictive stock forecasting — AI operations phase (Phase 07)
- Multi-location inventory (central pharmacy vs ward cupboards) — belongs in multi-hospital networking phase (Phase 08)
</deferred>

---

*Phase: 05-pharmacy-inventory*  
*Context gathered: 2026-04-16*
