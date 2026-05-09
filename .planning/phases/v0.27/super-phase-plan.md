# Super-Phase: v0.27 Patient Feedback & Satisfaction

## Context
Surveys, NPS, department/doctor ratings, complaint management, sentiment analysis, improvement tracking, feedback forms, response management, escalation workflows, satisfaction reports, benchmarking, alerts.

## Wave 1 — Backend (Parallel)
- Migration 026: 12 tables with RLS, FKs, triggers, indexes
- Types: types_feedback.go
- API: api_feedback.go

## Wave 2 — Frontend (Parallel)
- 12 lazy route shells under /feedback/*
- Auth types: feedback.read, feedback.write + tuples

## Wave 3 — Verify + Complete
- go build, encore check, tsc, vp lint
- SUMMARY.md, commit, STATE.md, tag
