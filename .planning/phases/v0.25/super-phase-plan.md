# Super-Phase: v0.25 Research & Clinical Trials

## Context
Study management, patient recruitment, informed consent, adverse events, randomization, regulatory submissions, protocol deviations, site monitoring, data locks, safety boards, investigational products, trial budgets.

## Wave 1 — Backend (Parallel)
- Migration 024: 12 tables with RLS, FKs, triggers, indexes
- Types: types_research.go
- API: api_research.go

## Wave 2 — Frontend (Parallel)
- 12 lazy route shells under /research/*
- Auth types: research.read, research.write + tuples

## Wave 3 — Verify + Complete
- go build, encore check, tsc, vp lint
- SUMMARY.md, commit, STATE.md, tag
