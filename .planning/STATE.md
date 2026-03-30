---
gsd_state_version: 1.0
milestone: v3.1
milestone_name: Codebase Simplification
status: active
stopped_at: Phase 41 in progress - 41-01 complete
last_updated: "2026-03-30T07:50:00+05:30"
progress:
  total_phases: 6
  completed_phases: 4
  total_plans: 19
  completed_plans: 14
---

# Project State

## Project Reference

See: `.planning/PROJECT.md` (updated 2026-03-30)

**Core value:** Unified, compliant hospital operations across multiple tenants with strict India data residency, ABDM interoperability, fine-grained authorization, and AI-assisted workflows.
**Current focus:** Phase 40 completed. Ready for Phase 41 discussion.

## Current Position

Phase: 40
Plan: 4 waves completed (40-01 through 40-04)
Status: Completed
Completed: 2026-03-30

**Next:** `/gsd:discuss-phase 41`

## Milestone Breakdown

| Phase | Name | Status |
|-------|------|--------|
| 37 | Dead Code Inventory & Safety Rails | Completed |
| 38 | Shared Packages & Tooling Cleanup | Completed (2026-03-30) |
| 39 | Web Surface Cleanup | Completed (2026-03-30) |
| 40 | Mobile Surface Cleanup | Completed (2026-03-30) |
| 41 | Backend & Agent Cleanup | Planned |
| 42 | Final Simplification Pass & Closeout | Not started |

## Phase 40 Completion Summary

Phase 40 completed successfully on 2026-03-30:

### What Was Removed/Cleaned
- `lucide-react-native` dependency from mobile-patient
- `apps/mobile-patient/src/app/voice-history.tsx` placeholder screen
- `useCareTabBadge` placeholder function from (tabs)/_layout.tsx
- Legacy `EXPO_PUBLIC_API_URL` fallback from both tRPC clients
- 30+ icon imports migrated from lucide to phosphor

### What Was Preserved
- Both mobile apps (mobile-patient, mobile-staff) - fully functional
- All authentication flows
- Core navigation and routing
- Voice call functionality (LiveKit integration)
- Care tab screens and all working API integrations

### Requirements Completed
- ✅ MOB-01: Simplify mobile apps while preserving shipped flows

### Phase 40 Context Summary (Historical)

Phase 40 discussion completed in AUTO mode. Key decisions captured:

### Decisions (D-01 through D-05)

| Decision | Description | Status |
|----------|-------------|--------|
| D-01 | Standardize icon library: migrate mobile-patient from lucide to phosphor | Approved |
| D-02 | Remove placeholder screens: voice-history.tsx candidate for removal | Approved |
| D-03 | Clean legacy API fallback: remove EXPO_PUBLIC_API_URL from tRPC clients | Approved |
| D-04 | Audit unused wrappers: verify voice component usage before removal | Approved |
| D-05 | Preserve all working patient/staff flows | Confirmed |

### Files to be Modified

**Icon Migration (12 files):**
- `apps/mobile-patient/src/app/(tabs)/index.tsx`
- `apps/mobile-patient/src/app/(tabs)/appointments.tsx`
- `apps/mobile-patient/src/app/(tabs)/records.tsx`
- `apps/mobile-patient/src/app/(tabs)/profile.tsx`
- `apps/mobile-patient/src/app/emergency.tsx`
- `apps/mobile-patient/src/app/compliance.tsx`
- Plus 6 voice-related files to verify

**Placeholder Removal:**
- `apps/mobile-patient/src/app/voice-history.tsx` (remove)

**Legacy API Cleanup:**
- `apps/mobile-patient/src/lib/trpc/client.ts`
- `apps/mobile-staff/src/lib/trpc/client.ts`

### Protected Surfaces

- `apps/mobile-patient` - Full app preserved
- `apps/mobile-staff` - Full app preserved
- Authentication flows
- Core navigation and routing
- All working API integrations
- Database and sync functionality

## Phase 39 Summary

Phase 39 completed successfully on 2026-03-30:

### What Was Removed
- `apps/web` directory - Legacy Next.js 16.2.0 application (~22,133 files, ~4.2 GB)
- `@khanect/web` package - Removed with apps/web
- 6 blocked commands from package.json: `dev`, `build:web`, `build:web:deploy`, `preflight:web-runtime`, `preflight:web-runtime:deploy`, `verify:runtime`
- 8 legacy scripts:
  - `scripts/run-web-command.mjs`
  - `scripts/lib/load-web-env.mjs`
  - `scripts/preflight-web-runtime.mjs`
  - `scripts/verify-migration.sh`
  - `scripts/verify-migration.ps1`
  - `scripts/check-migrated-stack-validators.mjs`
  - `scripts/build-hostinger.mjs`
  - `scripts/hostinger-entry.js`
- 705 packages pruned from pnpm-lock.yaml

### What Was Preserved
- `apps/web-vite` - Sole supported web surface (TanStack Start)
- `dev:web-vite:vp`, `build:web-vite:vp`, `check:web-vite:vp`, `test:web-vite:vp` commands
- `@khanect/ui`, `@khanect/data-layer`, `@khanect/shared`, `@khanect/api-client` packages
- `apps/mobile-patient`, `apps/mobile-staff` mobile apps

### Requirements Completed
- ✅ WEB-01: Eliminate dead/duplicate web modules while preserving shipped web surface

## Phase 38 Summary

Phase 38 completed successfully on 2026-03-30:

### What Was Removed
- `dev:web` script (exact duplicate of `dev`)
- `@khanect/shared` stale root exports: validators, supabase/client, constants
- `@khanect/data-layer` exports: documents and statistics (contracts, query-options, hooks)
- `@khanect/ui` subpath exports: `./lib/utils` and `./components/*` (normalized to root export)
- 13 files in `apps/web-vite` normalized to use `import { cn } from '@khanect/ui'`

### Requirements Completed
- ✅ SIMP-01: Remove unused shared exports without breaking consumers
- ✅ SIMP-02: Remove stale scripts and duplicate task entrypoints

## Accumulated Context

- `v3.0` is archived, tagged, and no longer owns the live requirements file
- `v3.1` starts with audit-first cleanup rather than direct deletion
- Phase 37 provided a master audit, section inventories, and a verification matrix for later cleanup work
- Phase 38 completed aggressive shared/tooling cleanup with strict per-change verification
- Phase 39 resolved the `apps/web` versus `apps/web-vite` ambiguity and removed all legacy web code
- Phase 40 context captured: icon standardization, placeholder removal, legacy API cleanup
- Backend cleanup (Phase 41) must preserve ABDM, LiveKit voice, and other carryover-sensitive runtime paths until replacements are proven
- `v2.17` carryover remains separate so cleanup work does not get blocked on external/manual dependencies

## Plans Created

| Plan | Wave | Focus | Files | Status |
|------|------|-------|-------|--------|
| 40-01 | 1 | Icon standardization (lucide → phosphor) | 12 files in mobile-patient | ✅ Done |
| 40-02 | 2 | Placeholder screen removal | voice-history.tsx deleted | ✅ Done |
| 40-03 | 3 | Legacy API cleanup | trpc clients in both apps | ✅ Done |
| 40-04 | 4 | Closeout and audit update | All tracking documents | ✅ Done |
| 41-01 | 1 | CGO audio fallback cleanup | audio_publish_stub.go, encoder.go | ✅ Done |
| 41-02 | 1 | Patient adapter placeholder docs | agent_adapter.go | ✅ Done |
| 41-03 | 1 | Billing/reports stub TODOs | invoice.go, claim.go, service.go | ✅ Done |
| 41-04 | 2 | Phase closeout | Audit docs, STATE.md | ⏳ Planned |

## Plan 41-03 Execution Summary

**Status:** Completed 2026-03-30

### Commits
- `663dacbb4` - feat(billing): mark GetInvoicePDF with TODO(Billing-v2) marker
- `caf740e64` - feat(billing): harden UploadClaimDocument stub with explicit error
- `a2f523fd9` - feat(reports): update scheduled reports TODO to Phase 22

### Files Modified
- `services/backend/billing/invoice.go` - GetInvoicePDF now returns explicit error with TODO marker
- `services/backend/billing/claim.go` - UploadClaimDocument now returns explicit error with TODO marker
- `services/backend/reports/service.go` - Scheduled reports TODO updated from Phase 16 to Phase 22

### Verification
- Build: ✅ `go build ./billing/... ./reports/...` passes
- TODO markers: ✅ All present and correctly formatted
- No fake data: ✅ Stubs return explicit errors

## Plan 41-01 Execution Summary

**Status:** Completed 2026-03-30

### Commits
- `af21287ee` - refactor(agent): replace audio stub with explicit CGO error
- `12c4036ac` - docs(agent): document encoder stubs as compilation safeguards
- `447c66d1b` - docs(agent): update audio publisher interface comment

### Files Modified
- `services/backend/agent/audio_publish_stub.go` - Major refactor: explicit errors, standard `!cgo` tag
- `services/backend/agent/audio/encoder.go` - Documentation: compilation safeguard comments
- `services/backend/agent/audio_publish.go` - Documentation: updated interface comments

### Verification
- Build: ✅ `go build ./agent/...` passes (no CGO)
- Tests: ✅ `go test ./agent/audio/...` passes
- No silent drops: ✅ `rg "silently dropped" services/backend/agent/` returns no matches

## Next Strict GSD Step

`/gsd:execute-phase 41` (remaining plan 41-04)

Phase 41 (Backend & Agent Cleanup) in progress:
- Wave 1: Plans 41-01, 41-02, 41-03 complete
- Wave 2: Plan 41-04 phase closeout pending
