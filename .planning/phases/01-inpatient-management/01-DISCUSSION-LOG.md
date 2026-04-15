# Phase 01: Inpatient Management - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-04-15
**Phase:** 01-inpatient-management
**Areas discussed:** Bed status model, Admission entry point, Bed board visualization, Discharge handoff

---

## Bed Status Model

| Option | Description | Selected |
|--------|-------------|----------|
| 4-state model (available, occupied, maintenance, cleaning) | Simple, covers operational reality for a small hospital | ✓ |
| 2-state model (available, occupied) | Too simplistic — doesn't account for turnover/maintenance | |
| 6+ state model (add reserved, blocked, etc.) | Over-engineered for pilot scope | |

**User's choice:** Auto-selected 4-state model (recommended default for pilot scope)
**Notes:** Discharge explicitly moves bed to `cleaning` rather than directly to `available`, giving housekeeping staff a control point.

---

## Admission Entry Point

| Option | Description | Selected |
|--------|-------------|----------|
| Both patient workspace and bed board | Most flexible for different staff workflows | ✓ |
| Patient workspace only | Requires finding patient first, then assigning bed | |
| Bed board only | Less convenient for providers reviewing a specific patient | |

**User's choice:** Auto-selected "Both" (recommended default)
**Notes:** Admission form requires ward, bed, admission diagnosis, and expected stay duration.

---

## Bed Board Visualization

| Option | Description | Selected |
|--------|-------------|----------|
| Keep dashboard chart + add new dedicated bed board page | Dashboard stays useful for analytics; bed board is operational | ✓ |
| Replace dashboard chart with bed board | Loses monthly trend analytics | |
| Embed bed board inside dashboard | Too cramped for a scannable grid | |

**User's choice:** Auto-selected "Keep dashboard chart + add new dedicated bed board page" (recommended default)
**Notes:** New page at `/facilities/beds` using grid grouped by ward.

---

## Discharge Handoff

| Option | Description | Selected |
|--------|-------------|----------|
| Discharge summary required, then bed release to cleaning, billing flagged | Balances clinical completeness with operational handoff | ✓ |
| Immediate discharge with no summary | Too risky for pilot | |
| Auto-generate invoice on discharge | Out of scope for this phase | |

**User's choice:** Auto-selected "Discharge summary required, then bed release to cleaning, billing flagged" (recommended default)
**Notes:** Auto-invoice generation explicitly deferred to billing phase.

---

## Claude's Discretion

- Bed board card sizing and exact color palette
- Confirmation dialog behavior for manual bed status changes
- Admission form layout (single vs two-column)

## Deferred Ideas

- Mobile app bed board view
- Automated billing invoice generation on discharge
- Pharmacy requisition triggered at admission
- Cross-hospital bed referrals
