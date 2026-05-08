# Phase 03: Discharge Summary — Plan

## Goal
Auto-generate discharge summary from episode data and provide PDF export.

## REQ-IDs

| REQ-ID | Requirement | Wave | Owner |
|--------|-------------|------|-------|
| DS-01 | Add discharge_summary_fields to discharge_summaries (structured JSON) | 1 | backend |
| DS-02 | Backend API: GetDischargeSummary (auto-populate from admission + vitals + meds + diagnoses) | 1 | backend |
| DS-03 | Backend API: GetDischargeSummaryHTML (formatted HTML for print/PDF) | 1 | backend |
| DS-04 | Web discharge summary view: episode timeline, medications, follow-up | 1 | web |
| DS-05 | Web PDF export: print-friendly HTML with print styles | 1 | web |
| DS-06 | Mobile patient view: discharge summary readable format | 1 | mobile-patient |
| DS-07 | Tests: discharge summary generation, HTML output | 2 | backend |
| DS-08 | Integration: wire routes, update schemas | 2 | all |

## Wave 1
- Backend: GetDischargeSummary, GetDischargeSummaryHTML endpoints
- Web: discharge summary page with print styles
- Mobile patient: discharge summary screen

## Wave 2
- Integration + tests + verification
