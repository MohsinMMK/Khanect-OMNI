# Super-Phase: v0.26 Medical Records Deep (EMR)

## Context
Problem lists, allergy alerts, medication history, immunization, clinical notes templates, digital signatures, encounter summaries, care transitions, document versioning, audit trails, data exports, patient portals.

## Wave 1 — Backend (Parallel)
- Migration 025: 12 tables with RLS, FKs, triggers, indexes
- Types: types_emr.go
- API: api_emr.go

## Wave 2 — Frontend (Parallel)
- 12 lazy route shells under /emr/*
- Auth types: emr.read, emr.write + tuples

## Wave 3 — Verify + Complete
- go build, encore check, tsc, vp lint
- SUMMARY.md, commit, STATE.md, tag
