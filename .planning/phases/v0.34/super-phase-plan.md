# Super-Phase: v0.34 Orthopedics & Sports Medicine

## Context
Ortho exams, fracture registry, joint replacement, arthroscopy, sports injury clinic, physio integration, orthotics.

## Wave 1 — Backend (Parallel)
- Migration 033: 12 tables with RLS, FKs, triggers, indexes
- Types: types_orthopedics.go
- API: api_orthopedics.go

## Wave 2 — Frontend (Parallel)
- 12 lazy route shells under /orthopedics/*
- Auth types: orthopedics.read, orthopedics.write + tuples

## Wave 3 — Verify + Complete
- go build, encore check, tsc, vp lint
- SUMMARY.md, commit, STATE.md, tag
