# Super-Phase: v0.23 Emergency & Trauma

## Context
ER triage, trauma workflow, mass casualty, ER bed allocation, blood emergency, medico-legal, ambulance handoff, patient tracking, staff roster, equipment, protocols, statistics.

## Wave 1 — Backend (Parallel)
- Migration 022: 12 tables with RLS, FKs, triggers, indexes
- Types: types_emergency.go
- API: api_emergency.go

## Wave 2 — Frontend (Parallel)
- 12 lazy route shells under /emergency/*
- Auth types: emergency.read, emergency.write + tuples

## Wave 3 — Verify + Complete
- go build, encore check, tsc, vp lint
- SUMMARY.md, commit, STATE.md, tag
