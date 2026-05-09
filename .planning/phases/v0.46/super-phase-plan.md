# Super-Phase: v0.46 Medical Tourism

## Context
International patient desk, visa assistance, interpreter services, package tours, airport transfers, international billing.

## Wave 1 — Backend (Parallel)
- Migration 045: 12 tables with RLS, FKs, triggers, indexes
- Types: types_medical_tourism.go
- API: api_medical_tourism.go

## Wave 2 — Frontend (Parallel)
- 12 lazy route shells under /medical-tourism/*
- Auth types: medical_tourism.read, medical_tourism.write + tuples

## Wave 3 — Verify + Complete
- go build, encore check, tsc, vp lint
- SUMMARY.md, commit, STATE.md, tag
