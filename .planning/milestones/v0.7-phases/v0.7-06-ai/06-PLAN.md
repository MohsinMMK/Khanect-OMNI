# Phase 06 Plan: AI & Engagement

**Phase:** 06 — AI & Engagement  
**Milestone:** v0.7 — Feature Velocity Sprint  
**Created:** 2026-05-05  
**Status:** Ready for execution

---

## Requirements

| ID | Requirement | Priority | Review Level |
|----|-------------|----------|--------------|
| WE-001 | Real AI Chat Integration — replace placeholder with Genkit backend | High | L2 |
| WE-002 | Smart Alert Rules Engine — threshold-based alert configuration | Medium | L2 |
| WE-003 | Health Education Content Widget — articles with search/categories | Low | L0 |
| WE-004 | Appointment Reminders Manager — templates, schedules, delivery logs | Medium | L1 |
| WE-005 | Health Timeline Visualization — interactive chronological events | Medium | L3 |

---

## Task Breakdown

### WE-001: Real AI Chat Integration
**What:** Replace simulated AI responses with real Genkit backend calls.

**Steps:**
1. Check `services/backend/agent/` for available endpoints
2. Create/update server function to call Genkit
3. Update `AIChatPanel` to call server function
4. Add streaming response support (if Genkit supports it)
5. Fallback to mock on error
6. Add tests

### WE-002: Smart Alert Rules Engine
**What:** Configure alert thresholds and conditions.

**Steps:**
1. Create `SmartAlertRules.tsx` component
2. Rule form: metric (BP, temp, occupancy), condition (>, <, =), threshold, action
3. Mock rule engine that evaluates against mock data
4. Show triggered alerts
5. Add tests

### WE-003: Health Education Content Widget
**What:** Dashboard widget showing health articles.

**Steps:**
1. Create `HealthEducationWidget.tsx`
2. Mock articles with categories (diabetes, heart, nutrition, etc.)
3. Search and category filter
4. Register in widget registry
5. Add tests

### WE-004: Appointment Reminders Manager
**What:** Manage reminder templates and delivery schedules.

**Steps:**
1. Create `RemindersManager.tsx` page/component
2. Template list with edit/create
3. Schedule view (calendar of sent reminders)
4. Delivery status log (sent, failed, pending)
5. Mock data
6. Add tests

### WE-005: Health Timeline Visualization
**What:** Interactive timeline of patient events.

**Steps:**
1. Create `HealthTimeline.tsx`
2. Event types: visits, labs, medications, notes, vitals
3. Chronological rendering with zoom (day/week/month/year)
4. Filter by event type
5. Click event for detail popup
6. Mock data with 20+ events
7. Add tests

---

## Dependency Graph

```
WE-001 ──┐
WE-002 ──┤ (independent)
WE-003 ──┤
WE-004 ──┤
WE-005 ──┘
```

**All 5 tasks are independent** → can run in parallel.

---

## Verification Checklist

- [ ] WE-001: AI chat calls backend, falls back gracefully
- [ ] WE-002: Rules configure, evaluate, show triggered alerts
- [ ] WE-003: Widget shows articles, filters work
- [ ] WE-004: Templates editable, schedule visible, logs show status
- [ ] WE-005: Timeline renders, zoom works, filters work, detail popup works
- [ ] Lint, typecheck, tests, build all pass
