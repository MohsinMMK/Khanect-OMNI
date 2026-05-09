# Super-Phase: v0.41 Pharmacy Automation Deep

## Context
Automated dispensing, robot integration, compounding, IV admixture, antimicrobial stewardship, narcotics control, 24/7 ops.

## Wave 1 — Backend (Parallel)
- Migration 040: 12 tables with RLS, FKs, triggers, indexes
- Types: types_pharmacy_auto.go
- API: api_pharmacy_auto.go

## Wave 2 — Frontend (Parallel)
- 12 lazy route shells under /pharmacy-auto/*
- Auth types: pharmacy_auto.read, pharmacy_auto.write + tuples

## Wave 3 — Verify + Complete
- go build, encore check, tsc, vp lint
- SUMMARY.md, commit, STATE.md, tag
