# Master Cleanup Audit

**Generated:** 2026-03-30  
**Updated:** 2026-03-30 (Phase 41 complete)  
**Source tool:** `node scripts/audit-cleanup-candidates.mjs`  
**Milestone:** `v3.1 Codebase Simplification`

## Phase 41 Summary

Phase 41 (Backend & Agent Cleanup) completed on 2026-03-30 with the following changes:

### CGO Audio Fallback Cleanup (Wave 1, Plan 41-01)

- `services/backend/agent/audio_publish_stub.go` - Hardened to explicit CGO errors
- `services/backend/agent/audio/encoder.go` - Documented as compilation safeguards
- `services/backend/agent/audio_publish.go` - Updated interface documentation
- No more silent audio drop behavior; explicit errors now returned

### Patient Adapter Placeholder Documentation (Wave 1, Plan 41-02)

- `services/backend/patients/agent_adapter.go` - Marked as intentional scaffolding for Phase 22
- Added `TODO(Phase 22)` marker with detailed integration documentation

### Billing and Reports Stub Documentation (Wave 1, Plan 41-03)

- `services/backend/billing/invoice.go` - GetInvoicePDF returns explicit error with `TODO(Billing-v2)`
- `services/backend/billing/claim.go` - UploadClaimDocument returns explicit error with `TODO(Billing-v2)`
- `services/backend/reports/service.go` - Scheduled reports TODO updated to Phase 22

### Phase Closeout (Wave 2, Plan 41-04)

- Updated [backend-agent.md](./sections/backend-agent.md) with Phase 41 completion status
- All verification commands pass
- Protected surfaces (ABDM, LiveKit) remain protected

See [41-SUMMARY.md](../phases/41-backend-agent-cleanup/41-SUMMARY.md) for full details.

---

## Phase 40 Summary

Phase 40 (Mobile Surface Cleanup) completed on 2026-03-30 with the following changes:

### Icon Standardization (Wave 1)
- Migrated 12 files from `lucide-react-native` to `phosphor-react-native`
- Removed `lucide-react-native` dependency from mobile-patient
- 30+ icon imports updated across tab screens, app screens, and voice components

### Placeholder Removal (Wave 2)
- Deleted `apps/mobile-patient/src/app/voice-history.tsx` (placeholder with no backend)
- Removed voice-history route registration from `_layout.tsx`
- Cleaned up `useCareTabBadge` placeholder from `(tabs)/_layout.tsx`

### Legacy API Cleanup (Wave 3)
- Removed `EXPO_PUBLIC_API_URL` fallback from both tRPC clients
- Established clean separation: tRPC uses `TRPC_URL`, REST uses `API_URL`
- Both mobile apps now have consistent API client initialization

See [40-SUMMARY.md](../phases/40-mobile-surface-cleanup/40-SUMMARY.md) for full details.

---

## Phase 39 Summary

Phase 39 (Web Surface Cleanup) completed on 2026-03-30 with the following removals:

### Removed Applications
- `apps/web` - Legacy Next.js 16.2.0 application (~22,133 files, ~4.2 GB)
- `@khanect/web` package - Removed with apps/web

### Removed Scripts and Commands
- `build:web`, `build:web:deploy` - Blocked commands targeting removed apps/web
- `preflight:web-runtime`, `preflight:web-runtime:deploy` - Next.js validators
- `verify:runtime`, `dev` - Blocked root commands
- `scripts/run-web-command.mjs` - Wrapper for removed apps/web
- `scripts/lib/load-web-env.mjs` - Path resolver for removed apps/web
- `scripts/verify-migration.sh`, `scripts/verify-migration.ps1` - Phase 33 scripts
- `scripts/check-migrated-stack-validators.mjs` - Migrated-stack validator
- `scripts/build-hostinger.mjs`, `scripts/hostinger-entry.js` - Hostinger scripts

### Current Web Surface
- `apps/web-vite` is the **sole supported web surface**
- All web commands now route through web-vite variants
- See [39-SUMMARY.md](../phases/39-web-surface-cleanup/39-SUMMARY.md) for full details

## Root Findings (Phase 39 Post-Cleanup)

1. `apps/web-vite` is the sole shipped and operationally relevant web surface for v3.1.
2. The web surface ambiguity (`apps/web` vs `apps/web-vite`) has been resolved.
3. Mobile apps, shared packages, and backend services all show active evidence and are preserved as keep surfaces.

## Phase 38 Summary

Phase 38 (Shared Packages & Tooling Cleanup) completed on 2026-03-30 with the following removals:

### Removed Scripts
- `dev:web` - exact duplicate of `dev` (SIMP-02)

### Removed Shared Package Exports
**@khanect/shared:**
- `validators` root export (no consumers)
- `supabase/client` root export (consumers use subpath)
- `constants` root export (no consumers)

**@khanect/data-layer:**
- `documents` exports (contracts, query-options, hooks)
- `statistics` exports (contracts, query-options, hooks)

**@khanect/ui:**
- `./lib/utils` subpath export (normalized to root export)
- `./components/*` subpath exports (no consumers)

## Root Script Entry Points

| Script | Current Target | Status |
|--------|----------------|--------|
| ~~`dev`~~ | ~~`scripts/run-web-command.mjs dev`~~ | **Removed in Phase 39** |
| ~~`dev:web`~~ | ~~`scripts/run-web-command.mjs dev`~~ | **Removed in Phase 38** |
| ~~`build:web`~~ | ~~`scripts/run-web-command.mjs build`~~ | **Removed in Phase 39** |
| ~~`build:web:deploy`~~ | ~~`scripts/run-web-command.mjs build`~~ | **Removed in Phase 39** |
| `dev:web-vite:vp` | `apps/web-vite` Vite+ dev | Supported |
| `build:web-vite:vp` | `apps/web-vite` Vite+ build | Supported |
| `check:web-vite:vp` | `@khanect/web-vite` check | Supported |
| `test:web-vite:vp` | `apps/web-vite` Vite+ test | Supported |
| `dev:mobile-patient` | `mobile-patient:dev` | Supported |
| `dev:mobile-staff` | `mobile-staff:dev` | Supported |
| `verify:encore-infra` | backend Encore verification | Supported |

## Top-Level Inventory

| Section | Current Role | Evidence Tier | Status | Reason / Dependency | Verification |
|---------|--------------|---------------|--------|---------------------|--------------|
| ~~`apps/web`~~ | ~~Legacy Next.js surface~~ | ~~`runtime-backed`~~ | **removed** | Removed in Phase 39 - superseded by web-vite | N/A |
| `apps/web-vite` | Migrated web surface | `build-backed` | `supported` | Sole supported web surface post-Phase 39 | `pnpm --filter @khanect/web-vite run typecheck` |
| `apps/mobile-patient` | Patient mobile app | `build-backed` | `supported` | Dedicated root dev script and active Expo package manifest | `pnpm --filter @khanect/mobile-patient run typecheck` |
| `apps/mobile-staff` | Staff mobile app | `build-backed` | `supported` | Dedicated root dev script and active Expo package manifest | `pnpm --filter @khanect/mobile-staff run typecheck` |
| `packages/shared` | Shared cross-surface foundation | `build-backed` | `keep` | Consumed by web and mobile apps; trimmed stale exports in Phase 38 | `pnpm --filter @khanect/shared run typecheck` |
| `packages/data-layer` | Shared migrated-stack data foundation | `build-backed` | `keep` | Consumed by `web-vite` and both mobile apps; trimmed documents/statistics exports in Phase 38 | `pnpm --filter @khanect/data-layer run typecheck` |
| `packages/api-client` | Shared API client contracts | `build-backed` | `keep` | Consumed by web and mobile apps; schemas preserved for legacy compatibility | `pnpm --filter @khanect/api-client run typecheck` |
| `packages/ui` | Migrated web UI package | `build-backed` | `keep` | Consumed by `web-vite`; normalized to root export contract in Phase 38 | `rg -n "@khanect/ui" apps packages` |
| `services/backend` | Backend and AI service root | `build-backed` | `protected` | Go module exists and Encore verification remains active; also overlaps with carryover obligations | `cd services/backend && go test ./...` |

## Next Section Reports

- `sections/shared-tooling.md` — updated for Phase 38 completion
- `sections/web.md` — updated for Phase 39 completion
- `sections/mobile.md` — created
- `sections/backend-agent.md` — created

## Shared and Tooling Highlights

- ✅ `package.json:scripts.dev:web` removed in Phase 38 (was duplicate of `dev`)
- ✅ `package.json:scripts.build:web` removed in Phase 39
- ✅ `packages/ui` exports normalized to root contract in Phase 38
- ✅ `packages/shared` stale root exports removed in Phase 38
- ✅ `packages/data-layer` documents/statistics exports removed in Phase 38

## Web Highlights

- ✅ [sections/web.md](./sections/web.md) updated: `apps/web` removed, `apps/web-vite` is sole supported surface.
- ✅ Phase 39 resolved the `apps/web` vs `apps/web-vite` ambiguity.
- ✅ All blocked web commands removed.
- ✅ Hostinger build and start scripts removed (web-vite deployment active).

## Mobile Highlights

- ✅ [sections/mobile.md](./sections/mobile.md) updated: Phase 40 completed - lucide-react-native removed, placeholder screens cleaned, legacy API fallback removed.
- ✅ Both Expo apps remain supported surfaces with clean dependency trees.
- ✅ Icon library now consistent: phosphor-react-native across both mobile-patient and mobile-staff.

## Backend and Agent Highlights

- ✅ [sections/backend-agent.md](./sections/backend-agent.md) updated: Phase 41 completed - CGO audio fallback hardened, patient adapter documented, billing/reports stubs marked with TODOs.
- ✅ CGO audio fallback now returns explicit errors instead of silent drops.
- ✅ Placeholder business logic explicitly marked as intentional scaffolding for Phase 22.
- [sections/backend-agent.md](./sections/backend-agent.md) preserves `services/backend`, ABDM, and LiveKit voice surfaces as protected carryover-sensitive code.
- The AI compatibility layer is the highest-signal backend cleanup review area because it explicitly advertises compatibility-mode behavior.
- Stubbed backend service paths are recorded as review candidates, not deletion approvals.
