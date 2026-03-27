# Phase 22: Nurse Clinical Tools - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-03-26
**Phase:** 22-nurse-clinical-tools
**Areas discussed:** A. Vitals Data Model, B. MAR Workflow, C. Shift Handoff Content, D. Offline Support, E. Notifications & Alerts

---

## A. Vitals Data Model

### A1. Required vs Optional Vital Signs

| Option | Description | Selected |
|--------|-------------|----------|
| Required subset | Only temp, BP, pulse mandatory | |
| All optional | Nurse records what's relevant | ✓ |
| Configurable required | Admin sets required fields per unit | |

**User's choice:** All vital signs optional — nurses record whichever are relevant
**Notes:** Supports flexible clinical workflows; no artificial constraints on data entry

### A2. Vital Signs Frequency

| Option | Description | Selected |
|--------|-------------|----------|
| Spot-checks only | Ad-hoc when nurse checks patient | |
| Scheduled only | Ordered frequencies only | |
| Both | Scheduled + ad-hoc spot-checks | ✓ |

**User's choice:** Both scheduled vitals + ad-hoc spot-checks
**Notes:** Supports both routine monitoring and emergent situations

### A3. Historical Display

| Option | Description | Selected |
|--------|-------------|----------|
| Table only | Date/time rows with values | |
| Charts only | Sparkline trend graphs | |
| Both | Charts for trends, table for exact values | ✓ |

**User's choice:** Both sparkline charts + tabular history
**Notes:** Visual trends for quick assessment, tables for exact documentation

---

## B. MAR (Medication Administration Record) Workflow

### B1. Medication Verification

| Option | Description | Selected |
|--------|-------------|----------|
| Barcode required | Must scan wristband + label | |
| Barcode optional | Use if available, manual if not | ✓ |
| Manual only | Checkboxes only | |

**User's choice:** Barcode scanning optional — use if available, manual verification if barcode unavailable
**Notes:** "Both anyone available will do the work" — pragmatic approach to barcode availability

### B2. Documentation Options

| Option | Description | Selected |
|--------|-------------|----------|
| Limited statuses | Given, Refused only | |
| Standard statuses | Given, Refused, Missed | |
| All statuses | Given, Refused, Unavailable, Held, Missed, Partial | ✓ |

**User's choice:** All statuses — Given, Refused, Unavailable, Held per protocol, Missed, Partial dose
**Notes:** Complete documentation for all real-world scenarios

### B3. PRN (As-Needed) Medications

| Option | Description | Selected |
|--------|-------------|----------|
| Simple | Record when given only | |
| Effectiveness tracking | Rate if PRN achieved effect | |
| Reason + Effectiveness | Document why + rate outcome | ✓ |

**User's choice:** Full PRN workflow — Reason capture + Effectiveness tracking
**Notes:** Complete PRN documentation for continuity of care

---

## C. Shift Handoff Content

### C1. Handoff Generation

| Option | Description | Selected |
|--------|-------------|----------|
| AI-generated only | Agent creates summary from data | |
| Nurse-composed only | Nurse writes, no AI | |
| Both options | AI draft + nurse can edit or write | ✓ |

**User's choice:** AI generates draft, nurse can edit OR compose from scratch
**Notes:** Flexibility for nurse preference and situation complexity

### C2. Handoff Format

| Option | Description | Selected |
|--------|-------------|----------|
| SBAR structured | Four fixed sections | |
| Free-text narrative | Paragraph style | |
| Hybrid | Structured sections + free-text | ✓ |

**User's choice:** Hybrid SBAR format — structured sections with free-text fields
**Notes:** Standardized SBAR with flexibility for complex cases

### C3. Handoff Acknowledgment

| Option | Description | Selected |
|--------|-------------|----------|
| No tracking | Just view and move on | |
| Optional acknowledgment | Can view without confirming | |
| Formal acknowledgment | Receiver confirms with timestamp | ✓ |

**User's choice:** Formal acknowledgment — receiver confirms review with timestamp
**Notes:** Audit trail for handoff accountability

---

## D. Offline Support

### D1. Vitals Offline Queue

| Option | Description | Selected |
|--------|-------------|----------|
| Queue for sync | Store locally, sync later | |
| Immediate sync required | Block if offline | |
| Hybrid | Queue routine, immediate for critical | ✓ |

**User's choice:** Hybrid — Queue for routine vitals, immediate sync required for critical values
**Notes:** Critical values defined as: >104°F, <95°F, SpO2 <90%, Systolic >180 or <90, HR >120 or <50, Pain 8-10

### D2. MAR Offline Behavior

| Option | Description | Selected |
|--------|-------------|----------|
| Lenient | Queue with warnings | |
| Smart | Limited offline capabilities | |
| Strict | No offline MAR allowed | ✓ |

**User's choice:** Strict — No offline MAR (must be online to document)
**Notes:** Prevents double-dosing and maintains medication safety

### D3. Conflict Resolution

| Option | Description | Selected |
|--------|-------------|----------|
| Last-write-wins | Timestamp-based | |
| Per-record locking | First edit wins | |
| Field-level merge | Merge non-conflicting, flag conflicts | ✓ |

**User's choice:** Field-level merge — Merge non-conflicting fields, flag conflicts for manual review
**Notes:** Charge nurse reviews and resolves flagged conflicts

---

## E. Notifications & Alerts

### E1. Abnormal Vital Alerts

| Option | Description | Selected |
|--------|-------------|----------|
| Fixed thresholds | Hard-coded ranges | |
| All configurable | Admin sets per hospital/unit | ✓ |

**User's choice:** All thresholds configurable by admin per hospital/unit
**Notes:** Supports different ranges for ICU vs general ward, pediatric vs adult, etc.

### E2. MAR Due/Overdue Reminders

| Option | Description | Selected |
|--------|-------------|----------|
| Push only | Alert on mobile | |
| Badge only | Red badge, no push | |
| Both | Push for urgent, badge for upcoming | ✓ |
| No reminders | Manual checking | |

**User's choice:** Both — Push notifications for urgent/overdue, badge for upcoming
**Notes:** Multi-modal reminders appropriate to urgency

### E3. Missed Medication Escalation

| Option | Description | Selected |
|--------|-------------|----------|
| Auto-escalate | Alert charge nurse immediately | |
| Reminder only | Keep with assigned nurse | |
| Escalation path | Remind nurse, then escalate | ✓ |

**User's choice:** Escalation path — Remind nurse first, escalate to charge nurse if still missed after X minutes
**Notes:** Balanced approach: gives nurse chance to catch up, ensures oversight if persistent

---

## Claude's Discretion

The following areas were deferred to Claude/planner discretion:
- UI/UX for vitals entry form layout and input controls
- Specific chart library for sparkline visualization
- Exact timing for missed medication escalation (X minutes)
- Push notification wording and urgency levels

## Deferred Ideas

No ideas were deferred to future phases — discussion remained within Phase 22 scope.
