# Super-Phase: v0.48 Insurance TPA Deep

## Context
TPA master data, claim intake, adjudication, pre-auth automation, cashless workflow, denial management, settlement reconciliation.

## Wave 1 — Backend (Parallel)
- Migration 047: 12 tables with RLS, FKs, triggers, indexes
- Types: types_insurance_tpa.go
- API: api_insurance_tpa.go

## Wave 2 — Frontend (Parallel)
- 12 lazy route shells under /insurance-tpa/*
- Auth types: insurance_tpa.read, insurance_tpa.write + tuples

## Wave 3 — Verify + Complete
- go build, encore check, tsc, vp lint
- SUMMARY.md, commit, STATE.md, tag
