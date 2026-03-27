# Phase 22: Nurse Clinical Tools - Context

**Gathered:** 2026-03-26
**Status:** Ready for planning

<domain>
## Phase Boundary

Nurses can document vitals, MAR events, and shift handoffs across web and mobile flows.

This phase delivers:
1. **Vitals entry** — Temperature, BP, pulse, SpO2, respiratory rate, pain score, glucose, weight, height
2. **MAR (Medication Administration Record)** — Document medication given/refused/missed with timestamps
3. **Shift handoffs** — Agent-generated summaries of patient status for nurse handovers with SBAR format

**Out of scope:**
- Provider prescribing flows
- Pharmacy inventory management
- Full EMR charting (nursing-specific workflows only)

</domain>

<decisions>
## Implementation Decisions

### A. Vitals Data Model

- **D-A1:** All vital signs are optional — nurses record whichever are relevant to the clinical situation
- **D-A2:** Both scheduled vitals (q4h, q6h, q8h, q12h, daily) AND ad-hoc spot-checks supported
- **D-A3:** Historical display includes BOTH sparkline trend charts AND tabular history view

### B. MAR Workflow

- **D-B1:** Barcode scanning is optional — use if available, manual verification if barcode unreadable/unavailable
- **D-B2:** All MAR statuses supported: Given, Refused, Unavailable, Held per protocol, Missed, Partial dose
- **D-B3:** Full PRN workflow: Nurse must document reason (why PRN needed) AND rate effectiveness (did it work)

### C. Shift Handoff Content

- **D-C1:** AI generates draft handoff from patient data, nurse can edit OR compose from scratch
- **D-C2:** Hybrid SBAR format — structured Situation/Background/Assessment/Recommendation sections with free-text fields
- **D-C3:** Formal acknowledgment required — receiving nurse taps "Reviewed" with timestamp and signature capture

### D. Offline Support

- **D-D1:** Hybrid vitals sync — Queue routine vitals for later sync, critical values (>104°F, <90% SpO2, etc.) require immediate sync
- **D-D2:** Strict MAR policy — Must be online to document MAR (prevents double-dosing and maintains safety)
- **D-D3:** Field-level merge for conflicts — Merge non-conflicting fields, flag conflicts for manual charge nurse review

### E. Notifications & Alerts

- **D-E1:** All alert thresholds configurable by hospital/unit admin (temp, BP, HR, SpO2, pain ranges)
- **D-E2:** Both push notifications AND in-app badges — Push for urgent/overdue, badge for upcoming
- **D-E3:** Escalation path for missed meds — First remind assigned nurse, escalate to charge nurse after X minutes if still missed

### Claude's Discretion

- UI/UX for vitals entry form layout and input controls
- Specific chart library for sparkline visualization
- Exact timing for missed medication escalation (X minutes)
- Push notification wording and urgency levels

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Project Context
- `.planning/PROJECT.md` — Project vision, constraints, key decisions
- `.planning/REQUIREMENTS.md` — Acceptance criteria and constraints
- `.planning/ROADMAP.md` §Phase 22 — Phase goal and success criteria

### Existing Code
- `services/backend/agent/tools.go` — Nurse tools: `record_vitals`, `record_care_note`, `update_care_plan`
- `services/backend/agent/types.go` — Nurse role definition and access patterns
- `apps/mobile-staff/src/app/patient/[id].tsx` — Patient chart screen with tab pattern
- `packages/data-layer/` — Shared tenant-safe data access patterns

### Authorization
- `services/backend/rbac/roles.go` — Nurse role under `RoleProvider`
- `config/openfga/authorization-model.fga` — ReBAC model for nurse permissions

### Mobile Patterns
- `apps/mobile-staff/src/lib/data-layer/runtime.ts` — Mobile data layer runtime
- `apps/mobile-staff/src/lib/trpc/client.ts` — tRPC client for mobile

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- **Patient chart screen** (`apps/mobile-staff/src/app/patient/[id].tsx`): Tab pattern (overview, appointments, tasks) — add Vitals and MAR tabs
- **Agent tools**: `record_vitals`, `record_care_note` already defined in `tools.go` — extend with MAR tools
- **Data layer runtime**: `createMobileRuntime` factory in mobile apps for tenant-safe API calls
- **Barcode scanning**: No existing implementation — needs new integration

### Established Patterns
- **Tenant isolation**: All queries must use `tenant_id` filter via data layer
- **Audit logging**: All mutations logged via `auditlog` service (DPDP compliance)
- **Offline sync**: Existing sync queue pattern in `apps/mobile-staff/src/lib/sync/`
- **Role-based UI**: Staff app uses role checks for feature visibility

### Integration Points
- **Backend**: New Go APIs in `services/backend/` for vitals/MAR CRUD
- **Database**: New tables needed in Supabase (vitals, mar_entries, mar_schedules, shift_handoffs)
- **Mobile**: New screens in `apps/mobile-staff/src/app/patient/` for vitals entry, MAR documentation
- **Web**: New routes in migrated web app for charge nurse oversight views

</code_context>

<specifics>
## Specific Ideas

- Critical vitals requiring immediate sync: Temperature >104°F or <95°F, SpO2 <90%, Systolic BP >180 or <90, HR >120 or <50, Pain 8-10
- MAR barcode scanning: Patient wristband (contains patient ID) + medication label (contains order ID)
- SBAR handoff sections: Situation (current status), Background (admission reason, relevant history), Assessment (nurse clinical assessment), Recommendation (pending orders, watch-fors)
- Handoff acknowledgment: Digital signature capture with timestamp, stored for audit trail
- Configurable alert thresholds: Per-hospital and per-unit settings (ICU vs general ward may have different ranges)

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

### Reviewed Todos (not folded)
None — no pending todos matched this phase.

</deferred>

---

*Phase: 22-nurse-clinical-tools*
*Context gathered: 2026-03-26*
