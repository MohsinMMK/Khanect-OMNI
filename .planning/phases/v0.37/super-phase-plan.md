# Super-Phase: v0.37 Pediatrics & Child Health

## Context
Growth charts, developmental milestones, vaccination management, well-child visits, pediatric dosing, school health.

## Wave 1 — Backend (Parallel)
- Migration 036: 12 tables with RLS, FKs, triggers, indexes
- Types: types_pediatrics.go
- API: api_pediatrics.go

## Wave 2 — Frontend (Parallel)
- 12 lazy route shells under /pediatrics/*
- Auth types: pediatrics.read, pediatrics.write + tuples

## Wave 3 — Verify + Complete
- go build, encore check, tsc, vp lint
- SUMMARY.md, commit, STATE.md, tag
