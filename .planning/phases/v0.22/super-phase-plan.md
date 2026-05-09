# Super-Phase: v0.22 Home Care & Post-discharge

## Context
Home care booking, nurse visits, medicine delivery, device rental, recovery tracking, readmission alerts, caregivers, care plans, vitals, medication adherence, incidents, feedback.

## Wave 1 — Backend (Parallel)
- Migration 021: 12 tables with RLS, FKs, triggers, indexes
- Types: types_home_care.go
- API: api_home_care.go

## Wave 2 — Frontend (Parallel)
- 12 lazy route shells under /home-care/*
- Auth types: home_care.read, home_care.write + tuples

## Wave 3 — Verify + Complete
- go build, encore check, tsc, vp lint
- SUMMARY.md, commit, STATE.md, tag
