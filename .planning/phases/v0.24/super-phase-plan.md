# Super-Phase: v0.24 Ambulance & EMS

## Context
Ambulance fleet, GPS tracking, dispatch, patient handoff, maintenance, fuel tracking, response analytics, staff, equipment, routes, incidents, schedules.

## Wave 1 — Backend (Parallel)
- Migration 023: 12 tables with RLS, FKs, triggers, indexes
- Types: types_ambulance.go
- API: api_ambulance.go

## Wave 2 — Frontend (Parallel)
- 12 lazy route shells under /ambulance/*
- Auth types: ambulance.read, ambulance.write + tuples

## Wave 3 — Verify + Complete
- go build, encore check, tsc, vp lint
- SUMMARY.md, commit, STATE.md, tag
