# Super-Phase: v0.32 Ophthalmology & Vision Care

## Context
Eye exams, visual acuity, IOP monitoring, cataract surgery, retinal imaging, optical dispensing, contact lens tracking, glaucoma management, cornea clinic, pediatric ophthalmology, ocular oncology, vision therapy.

## Wave 1 — Backend (Parallel)
- Migration 031: 12 tables with RLS, FKs, triggers, indexes
- Types: types_ophthalmology.go
- API: api_ophthalmology.go

## Wave 2 — Frontend (Parallel)
- 12 lazy route shells under /ophthalmology/*
- Auth types: ophthalmology.read, ophthalmology.write + tuples

## Wave 3 — Verify + Complete
- go build, encore check, tsc, vp lint
- SUMMARY.md, commit, STATE.md, tag
