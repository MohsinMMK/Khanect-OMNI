# Super-Phase: v0.36 Maternity & NICU

## Context
Antenatal registration, ANC visits, high-risk pregnancy, labor & delivery, NICU admission, neonatal vitals, lactation support.

## Wave 1 — Backend (Parallel)
- Migration 035: 12 tables with RLS, FKs, triggers, indexes
- Types: types_maternity.go
- API: api_maternity.go

## Wave 2 — Frontend (Parallel)
- 12 lazy route shells under /maternity/*
- Auth types: maternity.read, maternity.write + tuples

## Wave 3 — Verify + Complete
- go build, encore check, tsc, vp lint
- SUMMARY.md, commit, STATE.md, tag
