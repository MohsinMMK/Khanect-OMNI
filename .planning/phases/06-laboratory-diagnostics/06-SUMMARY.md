# Phase 06: Laboratory & Diagnostics Integration - Planning Summary

**Planned:** 2026-04-17
**Status:** Ready to execute
**Plans:** 3

## Plans

| Plan | Name | Wave | Files |
|------|------|------|-------|
| 06-01 | Backend - Lab Orders, Results Schema, and API Endpoints | 1 | 6 |
| 06-02 | Web Data Layer - Lab Order & Result Contracts, Hooks, and Server Functions | 2 | 10 |
| 06-03 | Frontend - Lab Ordering, Result Entry, and Patient Report View | 3 | 11 |

## Requirements Covered

- **LAB-01:** Provider can order a CBC + RFT panel for a patient in 3 clicks
- **LAB-02:** Lab technician can enter results; abnormal values are visually flagged
- **LAB-03:** Patient can view their latest lab report in the mobile app within 1 hour of approval

## Key Decisions

1. Extend existing fulfillment service rather than creating separate lab service
2. Lab orders are fulfillment queue items with `type: 'lab' | 'diagnostic'`
3. Results stored in `lab_results` table linked to fulfillment items
4. Pre-configured lab panels seeded: CBC, RFT, LFT, Lipid Profile, Thyroid Profile, HbA1c
5. Results require approval before patient-visible
6. PDF reports reuse existing Gotenberg/fpdf infrastructure

## Next Steps

Execute plans in wave order:
1. Run 06-01 (backend schema + API)
2. Run 06-02 (data layer contracts + hooks)
3. Run 06-03 (frontend UI + mobile)
