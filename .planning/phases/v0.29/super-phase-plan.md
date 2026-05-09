# Super-Phase: v0.29 Compliance & Accreditation

## Context
DPDP v2 compliance, data retention policies, consent audit trails, NABH/JCI/ISO documentation, breach response workflows, risk register, policy management, training compliance, audit scheduling, corrective actions, compliance dashboards, regulatory submissions.

## Wave 1 — Backend (Parallel)
- Migration 028: 12 tables with RLS, FKs, triggers, indexes
- Types: types_compliance.go
- API: api_compliance.go

## Wave 2 — Frontend (Parallel)
- 12 lazy route shells under /compliance/*
- Auth types: compliance.read, compliance.write + tuples

## Wave 3 — Verify + Complete
- go build, encore check, tsc, vp lint
- SUMMARY.md, commit, STATE.md, tag
