# Super-Phase: v0.45 Mortuary & Forensics

## Context
Mortuary registration, body identification, post-mortem scheduling, forensic cases, organ donation, death certificates, coroner integration.

## Wave 1 — Backend (Parallel)
- Migration 044: 12 tables with RLS, FKs, triggers, indexes
- Types: types_mortuary.go
- API: api_mortuary.go

## Wave 2 — Frontend (Parallel)
- 12 lazy route shells under /mortuary/*
- Auth types: mortuary.read, mortuary.write + tuples

## Wave 3 — Verify + Complete
- go build, encore check, tsc, vp lint
- SUMMARY.md, commit, STATE.md, tag