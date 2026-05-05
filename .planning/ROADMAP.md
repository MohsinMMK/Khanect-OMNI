# Roadmap: v0.7 — Feature Velocity Sprint

**Milestone:** v0.7  
**Goal:** Deliver ~20+ production-ready web features across 6 phases.  
**Execution:** Built via iterative agent development (subagents + direct commits), NOT Taskplane batch execution. See `.planning/STATE.md` for pilot retrospective.  
**Created:** 2026-05-05  
**Depends on:** v0.6-op Phase 04 completion (or pause)

---

## Phase Overview

| # | Phase | Goal | Task Count | Features | Status |
|---|-------|------|------------|----------|--------|
| 01 | Shell & Navigation Foundation | Global UX surfaces: command palette, notifications, shortcuts, AI panel | 5 | WF-001–WF-005 | ✅ Delivered |
| 02 | Settings Hardening | Replace placeholder settings with backend-persistent, validated forms | 5 | WS-001–WS-005 | ✅ Delivered |
| 03 | Patient Management Enhancements | Advanced filtering, bulk actions, clinical widgets | 5 | WP-001–WP-005 | ⚠️ Partial |
| 04 | Clinical & Operations | Bed board, vitals, tasks, shifts, inventory | 5 | WC-001–WC-005 | ⚠️ Partial |
| 05 | Billing & Compliance | Export, claims workflow, wire orphaned compliance components | 5 | WB-001–WB-005 | ⚠️ Partial |
| 06 | AI & Engagement | Real AI chat, smart alerts, health content, reminders, timeline | 5 | WE-001–WE-005 | ⚠️ Partial |

---

## Phase 01: Shell & Navigation Foundation

**Goal:** Complete the shell UX with keyboard-driven navigation, notifications, activity feeds, and AI panel.

**Requirements:**
- **WF-001:** Global Command Palette (Cmd+K) with fuzzy search, route navigation, action triggers
- **WF-002:** Notification Center dropdown in TopNav with unread badges, type filtering, mock data
- **WF-003:** Recent Activity dashboard widget with chronological feed, event types, semantic badges
- **WF-004:** Keyboard Shortcuts help overlay (triggered by `?` or Cmd+Shift+?) showing all shortcuts
- **WF-005:** Right Sidebar AI Assistant panel replacing placeholder with real chat interface

**Success Criteria:**
1. All shell features work without page reload
2. Keyboard shortcuts are discoverable and functional
3. Notification center shows realistic mock data with proper filtering
4. AI assistant panel renders in right drawer with message history
5. All features follow shadcn compliance and design system rules

**Depends on:** None

---

## Phase 02: Settings Hardening

**Goal:** Replace "Coming Soon" placeholders with production-ready, backend-integrated settings.

**Requirements:**
- **WS-001:** General Settings persistence — language and timezone saved to backend profile
- **WS-002:** Notification Preferences backend — read/write email/push preferences to Supabase
- **WS-003:** Reminder Settings backend — appointment/medication/task reminder hours persisted
- **WS-004:** Integration Settings validation — webhook URL validation, API key masking, test ping
- **WS-005:** Profile Settings backend — full name, email, avatar upload via server functions

**Success Criteria:**
1. All settings sections read from and write to backend
2. Form validation uses existing `useAppForm` + Zod schemas
3. Toast notifications confirm saves
4. No "Coming Soon" placeholders remain in settings
5. Settings changes persist across sessions

**Depends on:** Phase 01 (settings navigation pattern established)

---

## Phase 03: Patient Management Enhancements

**Goal:** Make patient list and detail views production-ready with filtering, bulk actions, and clinical data.

**Requirements:**
- **WP-001:** Advanced Patient Filters — multi-column filters (status, department, date range, priority) with saved filter presets
- **WP-002:** Bulk Patient Actions — select multiple patients, bulk export CSV, bulk status update
- **WP-003:** Patient Vitals Tracking Widget — widget showing latest vitals (BP, HR, temp, SpO2) with sparkline trends
- **WP-004:** Patient Clinical Notes Tab — rich text notes in patient detail with author, timestamp, audit trail
- **WP-005:** Patient Medication History Widget — medication list with dosage, frequency, prescribing doctor, status

**Success Criteria:**
1. Patient table supports advanced filtering without performance degradation
2. Bulk actions work on selections up to 100 rows
3. Vitals widget displays mock data with proper medical formatting
4. Clinical notes support creation, editing, and soft-delete
5. Medication history shows accurate mock data with status badges

**Depends on:** Phase 02 (patient data patterns from profile settings)

---

## Phase 04: Clinical & Operations

**Goal:** Add core hospital operations views: bed management, lab results, task board, shifts, inventory.

**Requirements:**
- **WC-001:** Bed Board View — grid view of wards/rooms/beds with occupancy status, patient assignment, cleaning status
- **WC-002:** Lab Results Dashboard Widget — widget showing pending/recent lab orders with status and priority
- **WC-003:** Task Management Board — Kanban board (todo/in-progress/done) for staff tasks with drag-and-drop
- **WC-004:** Staff Shift Calendar — calendar view showing staff shifts with coverage gaps highlighted
- **WC-005:** Inventory Alert Widget — widget showing low-stock items, expiring medications, reorder alerts

**Success Criteria:**
1. Bed board shows realistic ward layout with color-coded status
2. Lab results widget integrates with existing dashboard widget system
3. Task board supports create, move, assign, and complete operations
4. Shift calendar shows weekly/monthly views with conflict detection
5. Inventory widget alerts use semantic warning/destructive tokens

**Depends on:** Phase 03 (patient data model established)

---

## Phase 05: Billing & Compliance

**Goal:** Wire orphaned compliance components and add billing production features.

**Requirements:**
- **WB-001:** Invoice Export (PDF) — generate and download PDF invoices from billing table
- **WB-002:** Claims Processing Workflow — status-driven claims workflow (draft → submitted → approved → paid)
- **WB-003:** Audit Log Viewer — wire existing `AuditLogViewer` component to `/compliance/audit-logs` route
- **WB-004:** Consent Manager — wire existing `ConsentManager` component to `/compliance/consents` route
- **WB-005:** Anonymization Manager — wire existing `AnonymizationManager` component to `/compliance/anonymization` route

**Success Criteria:**
1. PDF export uses client-side generation (no backend dependency for pilot)
2. Claims workflow has proper status transitions with validation
3. All three compliance components are routed and accessible from sidebar
4. Audit logs show mock data with filtering by date range and user
5. Consent manager shows patient consent statuses with granular controls

**Depends on:** Phase 04 (operations data model supports billing linking)

---

## Phase 06: AI & Engagement

**Goal:** Replace AI placeholders with real integration and add patient engagement features.

**Requirements:**
- **WE-001:** Real AI Chat Integration — replace simulated responses with Genkit backend via server functions
- **WE-002:** Smart Alert Rules Engine — rule-based alert configuration (thresholds, conditions, actions)
- **WE-003:** Health Education Content Widget — widget showing curated health articles with search and categories
- **WE-004:** Appointment Reminders Manager — manage reminder templates, schedules, delivery status
- **WE-005:** Health Timeline Visualization — interactive timeline of patient events (visits, labs, meds, notes)

**Success Criteria:**
1. AI assistant calls backend `services/backend/agent/` via server functions
2. Smart alerts are configurable per tenant with mock rule engine
3. Health education widget displays mock articles with category filtering
4. Reminders manager shows templates and mock delivery logs
5. Health timeline renders chronologically with zoom and filter controls

**Depends on:** Phase 05 (compliance infrastructure supports audit logging for AI)

---

## Requirement Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| WF-001 | 01 | 📋 Planned |
| WF-002 | 01 | 📋 Planned |
| WF-003 | 01 | 📋 Planned |
| WF-004 | 01 | 📋 Planned |
| WF-005 | 01 | 📋 Planned |
| WS-001 | 02 | 📋 Planned |
| WS-002 | 02 | 📋 Planned |
| WS-003 | 02 | 📋 Planned |
| WS-004 | 02 | 📋 Planned |
| WS-005 | 02 | 📋 Planned |
| WP-001 | 03 | 📋 Planned |
| WP-002 | 03 | 📋 Planned |
| WP-003 | 03 | 📋 Planned |
| WP-004 | 03 | 📋 Planned |
| WP-005 | 03 | 📋 Planned |
| WC-001 | 04 | 📋 Planned |
| WC-002 | 04 | 📋 Planned |
| WC-003 | 04 | 📋 Planned |
| WC-004 | 04 | 📋 Planned |
| WC-005 | 04 | 📋 Planned |
| WB-001 | 05 | 📋 Planned |
| WB-002 | 05 | 📋 Planned |
| WB-003 | 05 | 📋 Planned |
| WB-004 | 05 | 📋 Planned |
| WB-005 | 05 | 📋 Planned |
| WE-001 | 06 | 📋 Planned |
| WE-002 | 06 | 📋 Planned |
| WE-003 | 06 | 📋 Planned |
| WE-004 | 06 | 📋 Planned |
| WE-005 | 06 | 📋 Planned |

---

## Execution Strategy

### Wave Scheduling (Per Phase)

| Wave | Tasks | Parallel? | Rationale |
|------|-------|-----------|-----------|
| 1 | Independent features with no shared files | ✅ Yes | Zero file overlap |
| 2 | Features touching shared files (e.g., registry.ts) | ❌ Serial | Lane affinity via file scope |
| 3 | Integration features requiring prior wave | ❌ Serial | Dependency enforcement |

### Batch Execution

- **Batch A (Pilot):** WF-001, WF-002, WF-003 (already created as DS-008/009/010)
- **Batch B:** WF-004, WF-005, WS-001, WS-002
- **Batch C:** WS-003, WS-004, WS-005, WP-001, WP-002
- **Batch D:** WP-003, WP-004, WP-005, WC-001, WC-002
- **Batch E:** WC-003, WC-004, WC-005, WB-001, WB-002
- **Batch F:** WB-003, WB-004, WB-005, WE-001, WE-002
- **Batch G:** WE-003, WE-004, WE-005

### Review Strategy

- L0 (None): WF-003, WC-002, WC-005, WE-003 (widget-only, pattern-follow)
- L1 (Plan): WF-001, WF-002, WF-004, WS-001–005, WP-001–002, WB-003–005
- L2 (Plan+Code): WF-005, WP-003–005, WC-001, WC-003–004, WB-001–002, WE-001–002
- L3 (Full): WE-005 (health timeline — complex visualization)

### Verification Gate (Per Phase)

```bash
# After each phase
cd apps/web-vite
pnpm exec vp lint
pnpm exec tsc --noEmit -p tsconfig.json --skipLibCheck
pnpm exec vp test --run
pnpm exec vp build
```

---

## Risks and Mitigations

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| Merge conflicts on shared files | Medium | High | File scope lane affinity, phase gating |
| Context overflow on complex tasks | Medium | Medium | M-sized tasks only, no XL |
| Review bottleneck (L2/L3) | High | Medium | Reserve L3 for 2 tasks only, default L1 |
| Backend dependency unavailable | Medium | High | Mock data fallback in all tasks |
| shadcn component missing | Low | Low | Add via `pnpm dlx shadcn@latest add` |
| Mobile parity gap | Low | Low | Web-first milestone; mobile in v0.8 |

---

> **Previous Milestone:** [v0.6-op — Production Hardening](#roadmap-v06-op--production-hardening)  
> **Next Milestone:** v0.8 — Mobile Parity & API Hardening (planned)
