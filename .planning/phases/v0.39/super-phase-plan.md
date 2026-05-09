# Super-Phase: v0.39 Rehabilitation & PT/OT

## Context
Rehab assessment, PT/OT sessions, speech therapy, neuro-rehab, cardiac rehab, functional outcomes, home exercise programs.

## Wave 1 — Backend (Parallel)
- Migration 038: 12 tables with RLS, FKs, triggers, indexes
- Types: types_rehabilitation.go
- API: api_rehabilitation.go

## Wave 2 — Frontend (Parallel)
- 12 lazy route shells under /rehabilitation/*
- Auth types: rehabilitation.read, rehabilitation.write + tuples

## Wave 3 — Verify + Complete
- go build, encore check, tsc, vp lint
- SUMMARY.md, commit, STATE.md, tag
