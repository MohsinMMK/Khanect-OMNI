# Super-Phase: v0.33 Cardiology & Cath Lab

## Context
ECG management, echocardiography, stress tests, cath lab scheduling, angiography, pacemaker registry, cardiac rehab.

## Wave 1 — Backend (Parallel)
- Migration 032: 12 tables with RLS, FKs, triggers, indexes
- Types: types_cardiology.go
- API: api_cardiology.go

## Wave 2 — Frontend (Parallel)
- 12 lazy route shells under /cardiology/*
- Auth types: cardiology.read, cardiology.write + tuples

## Wave 3 — Verify + Complete
- go build, encore check, tsc, vp lint
- SUMMARY.md, commit, STATE.md, tag
