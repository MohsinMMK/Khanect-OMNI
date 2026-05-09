# Super-Phase: v0.43 Housekeeping & Facilities

## Context
Housekeeping roster, room cleaning, infection control cleaning, linen management, HVAC monitoring, fire safety, visitor management.

## Wave 1 — Backend (Parallel)
- Migration 042: 12 tables with RLS, FKs, triggers, indexes
- Types: types_facilities.go
- API: api_facilities.go

## Wave 2 — Frontend (Parallel)
- 12 lazy route shells under /facilities/*
- Auth types: facilities.read, facilities.write + tuples

## Wave 3 — Verify + Complete
- go build, encore check, tsc, vp lint
- SUMMARY.md, commit, STATE.md, tag