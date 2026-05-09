# Super-Phase: v0.40 Diagnostics & Imaging Deep

## Context
Radiology scheduling, CT/MRI/ultrasound workflows, DICOM viewer, radiologist worklist, TAT monitoring, imaging analytics.

## Wave 1 — Backend (Parallel)
- Migration 039: 12 tables with RLS, FKs, triggers, indexes
- Types: types_diagnostics.go
- API: api_diagnostics.go

## Wave 2 — Frontend (Parallel)
- 12 lazy route shells under /diagnostics/*
- Auth types: diagnostics.read, diagnostics.write + tuples

## Wave 3 — Verify + Complete
- go build, encore check, tsc, vp lint
- SUMMARY.md, commit, STATE.md, tag
