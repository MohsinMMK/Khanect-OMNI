# Super-Phase: v0.31 Dental & Specialty Clinics

## Context
Dental charting, treatment plans, orthodontic tracking, oral surgery, endodontics, prosthodontics, dental imaging, periodontics, pediatric dentistry, implants, oral pathology, dental lab orders.

## Wave 1 — Backend (Parallel)
- Migration 030: 12 tables with RLS, FKs, triggers, indexes
- Types: types_dental.go
- API: api_dental.go

## Wave 2 — Frontend (Parallel)
- 12 lazy route shells under /dental/*
- Auth types: dental.read, dental.write + tuples

## Wave 3 — Verify + Complete
- go build, encore check, tsc, vp lint
- SUMMARY.md, commit, STATE.md, tag
