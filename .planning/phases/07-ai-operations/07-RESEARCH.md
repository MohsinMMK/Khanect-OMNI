# Phase 07 Research: Codebase Analysis

## Existing Analytics Infrastructure

### Reports Service (`services/backend/reports/`)
- Already has `InventorySummaryReport`, `LowStockReport`, `UsageReport`, `ValuationReport`
- `BillingSummary` report type exists but is stubbed
- Report scheduling via cron jobs already implemented
- Report metadata tracking with download URLs

### Statistics Contract (`packages/data-layer/src/contracts/statistics.ts`)
- Currently only has `DashboardStats`: patientCount, appointmentsTodayCount, staffCount, revenueThisMonth
- Very minimal — needs significant extension

### Data Available for Forecasting

#### Bed Occupancy
- `inpatient` service: admissions, discharges, bed assignments, ward occupancy
- Tables: `wards`, `beds`, `admissions`, `bed_assignments`
- Can calculate daily occupancy rates per ward

#### Revenue Data
- `billing` service: invoices, payments, billing records
- Tables: `billing_records`, `invoices`, `payments`
- Can identify unbilled services by comparing appointments → billing

#### Voice Agent Data
- `agent` service: voice sessions, escalations, triage assessments
- Tables: `voice_sessions`, `escalations`, `notification_queue`
- `escalation.go` has P0 escalation logic

#### Fulfillment Data (for inventory predictions)
- `fulfillment` service: queue items, inventory movements
- Can calculate consumption rates and predict stockouts

## Patterns to Follow

### Backend API Pattern
- Same as fulfillment: Encore service with `service.go` + `api.go` + `migrations/`
- Tenant-scoped queries with RLS
- Audit logging on all endpoints

### Frontend Pattern
- Extend existing statistics dashboard
- Use TanStack Query for data fetching
- Reuse chart components from statistics page

## Constraints

1. Go backend uses Encore — must follow Encore API patterns
2. No ML infrastructure deployed — use simple statistical models
3. Must not impact production query performance — use read replicas or caching
4. Must maintain tenant isolation

## File Inventory

| File | Purpose | Lines |
|------|---------|-------|
| `services/backend/reports/reports.go` | Report types and helpers | 350 |
| `services/backend/reports/service.go` | Report generation logic | ~200 |
| `services/backend/agent/escalation.go` | P0 escalation logic | ~150 |
| `packages/data-layer/src/contracts/statistics.ts` | Dashboard stats contract | 16 |
| `apps/web-vite/src/routes/_authenticated._admin.statistics.lazy.tsx` | Stats dashboard | ~400 |
