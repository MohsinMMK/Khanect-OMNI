# Super-Phase: v0.28 Marketing & Patient Acquisition

## Context
Campaign manager, lead tracking, referral programs, health packages, online widgets, patient CRM, analytics, landing pages, appointment booking widgets, social media integration, email campaigns, performance tracking.

## Wave 1 — Backend (Parallel)
- Migration 027: 12 tables with RLS, FKs, triggers, indexes
- Types: types_marketing.go
- API: api_marketing.go

## Wave 2 — Frontend (Parallel)
- 12 lazy route shells under /marketing/*
- Auth types: marketing.read, marketing.write + tuples

## Wave 3 — Verify + Complete
- go build, encore check, tsc, vp lint
- SUMMARY.md, commit, STATE.md, tag
