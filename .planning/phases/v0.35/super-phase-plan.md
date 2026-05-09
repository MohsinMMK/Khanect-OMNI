# Super-Phase: v0.35 Oncology & Chemo Unit

## Context
Cancer registry, chemo protocols, day care chemo, radiation therapy, tumor board, biopsy tracking, palliative care.

## Wave 1 — Backend (Parallel)
- Migration 034: 12 tables with RLS, FKs, triggers, indexes
- Types: types_oncology.go
- API: api_oncology.go

## Wave 2 — Frontend (Parallel)
- 12 lazy route shells under /oncology/*
- Auth types: oncology.read, oncology.write + tuples

## Wave 3 — Verify + Complete
- go build, encore check, tsc, vp lint
- SUMMARY.md, commit, STATE.md, tag