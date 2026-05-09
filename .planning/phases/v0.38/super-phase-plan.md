# Super-Phase: v0.38 Mental Health & Psychiatry

## Context
Psychiatric assessment, mood tracking, therapy notes, crisis intervention, ECT scheduling, group therapy, rehab psychiatry.

## Wave 1 — Backend (Parallel)
- Migration 037: 12 tables with RLS, FKs, triggers, indexes
- Types: types_mental_health.go
- API: api_mental_health.go

## Wave 2 — Frontend (Parallel)
- 12 lazy route shells under /mental-health/*
- Auth types: mental_health.read, mental_health.write + tuples

## Wave 3 — Verify + Complete
- go build, encore check, tsc, vp lint
- SUMMARY.md, commit, STATE.md, tag
