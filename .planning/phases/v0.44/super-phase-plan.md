# Super-Phase: v0.44 Waste Management & CSSD

## Context
Bio-waste tracking, CSSD workflow, sterilization tracking, instrument traceability, autoclave monitoring, sterility indicators.

## Wave 1 — Backend (Parallel)
- Migration 043: 12 tables with RLS, FKs, triggers, indexes
- Types: types_waste_cssd.go
- API: api_waste_cssd.go

## Wave 2 — Frontend (Parallel)
- 12 lazy route shells under /waste-cssd/*
- Auth types: waste_cssd.read, waste_cssd.write + tuples

## Wave 3 — Verify + Complete
- go build, encore check, tsc, vp lint
- SUMMARY.md, commit, STATE.md, tag