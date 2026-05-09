# Super-Phase: v0.47 Corporate Health & OHC

## Context
Corporate tie-ups, annual health checkups, pre-employment screening, occupational health, wellness programs, group billing.

## Wave 1 — Backend (Parallel)
- Migration 046: 12 tables with RLS, FKs, triggers, indexes
- Types: types_corporate_health.go
- API: api_corporate_health.go

## Wave 2 — Frontend (Parallel)
- 12 lazy route shells under /corporate-health/*
- Auth types: corporate_health.read, corporate_health.write + tuples

## Wave 3 — Verify + Complete
- go build, encore check, tsc, vp lint
- SUMMARY.md, commit, STATE.md, tag
