# Super-Phase: v0.42 Cafeteria & Dietary Deep

## Context
Patient meal ordering, diet prescription kitchen, therapeutic diets, food allergy alerts, kitchen inventory, nutrition counseling.

## Wave 1 — Backend (Parallel)
- Migration 041: 12 tables with RLS, FKs, triggers, indexes
- Types: types_cafeteria.go
- API: api_cafeteria.go

## Wave 2 — Frontend (Parallel)
- 12 lazy route shells under /cafeteria/*
- Auth types: cafeteria.read, cafeteria.write + tuples

## Wave 3 — Verify + Complete
- go build, encore check, tsc, vp lint
- SUMMARY.md, commit, STATE.md, tag