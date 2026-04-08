# Codebase Concerns

**Analysis Date:** 2026-04-08 (v0.1 Fresh Start)

## Tech Debt

**OpenFGA Authorization (Allow-All Fallback):**
- Issue: OpenFGA server not deployed; `authorizeAccess()` falls back to allow-all when `OPENFGA_*` env vars are missing
- Files: `apps/web-vite/app/lib/auth/openfga-client.ts`, `config/openfga/authorization-model.fga`
- Impact: Authorization checks pass without validation — every authenticated user can access every route/action regardless of role
- Fix approach: Deploy OpenFGA on DOKS, publish model, write tenant membership tuples, set `OPENFGA_API_URL/STORE_ID/MODEL_ID`, shadow mode with observability, then enforce. Follow `.planning/phases/02-openfga-enforce-rollout/02-ENFORCE-ROLLBACK-CHECKLIST.md`

**LiveKit Runtime Not Deployed:**
- Issue: Voice gateway code and configuration are complete, but LiveKit Cloud is not provisioned and secrets are not set
- Files: `services/backend/agent/livekit_config.go`, `services/backend/agent/livekit_token.go`, `services/backend/agent/livekit_agent.go`
- Impact: Voice features return "not yet available" error to users. Token generation, room creation, and agent dispatch all depend on `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`
- Fix approach: Set up LiveKit Cloud account, add secrets to GitHub Secrets + K8s, verify with physical device

**CGO-Dependent Audio Publishing:**
- Issue: Opus audio encoding requires CGO; stub returns explicit errors when CGO disabled
- Files: `services/backend/agent/audio_publish_stub.go`, `services/backend/agent/audio_publish_cgo.go`
- Impact: Voice features fail without CGO-enabled builds
- Fix approach: Ensure `CGO_ENABLED=1` in production Docker builds; document build requirements

**Go Version Mismatch in CI:**
- Issue: `services/backend/go.mod` declares `go 1.25.0` but `.github/workflows/ci.yaml` installs Go 1.24
- Files: `services/backend/go.mod` (line 3), `.github/workflows/ci.yaml` (line 143)
- Impact: CI may miss Go 1.25 language features or behave differently than local dev
- Fix approach: Update CI workflow `go-version` to `"1.25"` to match `go.mod`

**ScrollArea is a Lightweight Wrapper:**
- Issue: `packages/ui/src/components/scroll-area.tsx` is a simple div wrapper, not a full Radix-style scroll primitive with custom scrollbar rendering
- Files: `packages/ui/src/components/scroll-area.tsx`
- Impact: No custom scrollbar styling, no virtualized scroll track — uses native browser scrollbars. Acceptable trade-off since Base UI lacks a scroll primitive
- Fix approach: Low priority. Replace if Base UI adds a scroll primitive or if custom scrollbar design becomes a requirement

**Sonner/Toast Not Available:**
- Issue: Sonner toast component skipped from `packages/ui` due to `next-themes` dependency conflict (Sonner imports `next-themes` which is Next.js-specific; this project uses TanStack Start)
- Files: `packages/ui/` (component absent)
- Impact: No shared toast/notification component in the UI package. Toast usage must be handled ad-hoc per app
- Fix approach: Either fork Sonner to remove `next-themes` peer dep, use a standalone toast implementation, or wait for Sonner to make `next-themes` optional

**Billing and Reports Stubs:**
- Issue: `GetInvoicePDF` and `UploadClaimDocument` return "not yet implemented" errors
- Files: `services/backend/billing/invoice.go:358-363`, `services/backend/billing/claim.go:231-236`
- Impact: Invoice PDF download and claim document upload are non-functional
- Fix approach: Implement PDF generation (gotenberg or similar) and document upload (S3/MinIO) as part of Billing-v2

**Scheduled Reports Stub:**
- Issue: Scheduled report infrastructure exists but is not fully implemented
- Files: `services/backend/reports/service.go:605`
- Impact: No automated report generation
- Fix approach: Implement as part of Phase 22 (Nurse Clinical Tools)

**ECDSA JWT Validation Not Implemented:**
- Issue: Auth validation returns error for ECDSA algorithm
- Files: `services/backend/auth/validation.go:281`
- Impact: Cannot validate ECDSA-signed JWTs (currently uses RS256 via Supabase, so no immediate impact)
- Fix approach: Implement if ECDSA support is ever required

## Known Issues

**Pre-Existing Test Failures (6 tests):**
- Issue: 6 tests fail due to route architecture changes — data-fetching moved from route loaders to lazy routes
- Files:
  - `apps/web-vite/app/routes/__tests__/phase-30-admin-provider-tables.test.ts` — asserts `ensureQueryData` in `_authenticated._admin.patients.tsx`, `_authenticated._admin.staff.tsx`, `_authenticated._admin.schedule.tsx`, but these route files no longer contain `ensureQueryData` (moved to `.lazy.tsx` counterparts)
  - `apps/web-vite/app/routes/__tests__/statistics-routes.test.ts` — fixture/heading mismatches with `StatisticsReportsDashboard` component
- Trigger: Running `vitest run` in `apps/web-vite/`
- Fix approach: Update phase-30 tests to assert `ensureQueryData` in `.lazy.tsx` files instead of base route files. Fix statistics test assertions to match current component output

**Voice Device Testing Gap:**
- Issue: Voice flow requires physical device; Expo Go does not support WebRTC
- Files: `apps/mobile-patient/src/app/voice/`, LiveKit integration
- Trigger: Any voice feature changes
- Workaround: TestFlight deployment for iOS device testing

**Mobile EAS Credentials Blocked:**
- Issue: Apple/Google developer accounts not available for EAS build/submit
- Impact: Cannot publish mobile apps to stores
- Workaround: Local development builds only

**K8s Namespace Mismatch:**
- Issue: Observability manifests target `monitoring` namespace but cluster defines `observability`
- Files: deployment manifests and runbooks split across `scripts/`, `docs/operations/`, and backend deploy config
- Impact: Monitoring may not deploy correctly

**ABDM Callback Verification Blocked:**
- Issue: ABDM callback implementation exists but verification blocked on sandbox credentials
- Files: `services/backend/abdm/callbacks.go`, `services/backend/abdm/security.go`
- Impact: Cannot verify production ABDM integration
- Fix approach: Obtain ABDM sandbox credentials, run smoke script per `docs/operations/abdm/phase-21-callback-smoke.md`

## Security Considerations

**OpenFGA Allow-All in Production:**
- Risk: All authenticated users can access all routes and perform all actions regardless of role
- Files: `apps/web-vite/app/lib/auth/openfga-client.ts`
- Current mitigation: Role-based UI hiding via `role-capabilities.ts`, but no server-side enforcement
- Recommendations: Deploy OpenFGA as highest-priority security fix; use shadow mode first with observability to catch false denials

**Rate Limiting:**
- Risk: Redis-based rate limiting with in-memory fallback
- Current mitigation: Rate limiting on all routes
- Recommendations: Monitor fallback usage; ensure Redis production-ready

**Secrets Management:**
- Risk: Secrets spread across K8s Secrets, `.env.local`, GitHub Secrets
- Current mitigation: `.env.local` gitignored, K8s RBAC, no secrets in code
- Recommendations: Regular secret rotation, avoid printing env in logs

**JWT Validation:**
- Risk: Token expiration, replay attacks
- Current mitigation: Supabase Auth handles validation, replay protection documented
- Files: `docs/security/replay-protection.md`

**ABDM Security:**
- Risk: Callback verification not validated against live sandbox
- Current mitigation: HMAC verification implemented
- Files: `services/backend/abdm/security.go`

## Performance Bottlenecks

**Voice Pipeline Latency:**
- Problem: STT -> LLM -> TTS chain adds latency
- Files: `services/backend/agent/genkit_voice_pipeline.go`
- Cause: Sequential API calls to Sarvam + Anthropic/Google
- Improvement path: Streaming responses, caching common queries

**Large Component Files:**
- Problem: Several components exceed 400 lines, increasing cognitive load and change risk
- Files:
  - `apps/web-vite/app/components/statistics/StatisticsReportsDashboard.tsx` (759 lines)
  - `apps/web-vite/app/components/tables/platform-users-table.tsx` (593 lines)
  - `apps/web-vite/app/components/tables/platform-hospitals-table.tsx` (545 lines)
  - `apps/web-vite/app/lib/server/statistics-data.ts` (535 lines)
  - `apps/web-vite/app/components/staff/StaffDetailSheet.tsx` (516 lines)
  - `apps/web-vite/app/lib/server-fns/platform.ts` (486 lines)
- Improvement path: Extract sub-components and helper functions; split data-heavy server files into focused modules

**Database Query Patterns:**
- Problem: Some queries may lack proper indexing
- Files: `services/backend/*/service.go` for query patterns
- Improvement path: Query analysis, index optimization

**Mobile Sync Performance:**
- Problem: WatermelonDB sync with large datasets
- Files: `apps/mobile-*/src/lib/sync/`
- Improvement path: Pagination, incremental sync optimization

## Fragile Areas

**Agent Compatibility Layer:**
- Files: `services/backend/agent/api.go`, `services/backend/agent/query.go`
- Why fragile: Bridges old and new agent patterns; explicit compatibility-mode behavior
- Safe modification: Add tests before changes; preserve API contracts
- Test coverage: 32 test files for 40 source files

**Data Layer Runtime Abstraction:**
- Files: `packages/data-layer/src/runtime/`, `apps/web-vite/app/lib/data-layer/runtime.ts`
- Why fragile: Adapts between tRPC (mobile) and server functions (web); several methods are TODO stubs (billing, compliance, tasks, wards, alerts)
- Safe modification: Maintain interface contracts; update both implementations when adding new methods

**Voice Gateway:**
- Files: `services/backend/agent/voice_gateway.go`, `services/backend/agent/livekit_*.go`
- Why fragile: Complex WebRTC + Genkit integration; untestable without physical device + deployed LiveKit
- Safe modification: Test with physical devices; verify circuit breakers

**Route-to-Lazy-Route Split:**
- Files: `apps/web-vite/app/routes/_authenticated._admin.*.tsx` and corresponding `.lazy.tsx` files
- Why fragile: Data-fetching logic lives in lazy routes, not base route loaders — existing tests assert the old pattern and are currently failing
- Safe modification: Keep `ensureQueryData` and component rendering co-located in the same file (either route or lazy route, not split)

## Scaling Limits

**LiveKit Cloud (If Used):**
- Current capacity: Depends on LiveKit Cloud plan
- Limit: Concurrent participants, egress bandwidth
- Scaling path: Upgrade LiveKit plan or self-host

**Encore Databases:**
- Current: 8 Encore service databases + 1 Supabase web database
- Limit: CloudNativePG pod resources
- Scaling path: Vertical scaling, read replicas

**Redis:**
- Current: Single Redis instance (DOKS BLR1, `data` namespace)
- Limit: Memory, connection count
- Scaling path: Redis Cluster, managed Redis (DigitalOcean)

## Dependencies at Risk

**Sarvam AI (Indian Language STT/TTS):**
- Risk: Early-stage API; rate limits, availability
- Impact: Voice features fail if Sarvam unavailable
- Migration plan: Fallback to Google Speech-to-Text (less accurate for Indian languages)

**Expo SDK:**
- Risk: Major version upgrades required periodically
- Impact: Breaking changes in native modules
- Migration plan: Follow upgrade guide in `.agents/skills/upgrading-expo/`

**NativeWind v4:**
- Risk: Still evolving; CSS interop issues
- Impact: Styling inconsistencies
- Migration plan: Monitor for v5; maintain Tailwind v3 compatibility

## TODO Items in Codebase

| Location | TODO |
|----------|------|
| `services/backend/tenant/middleware.go:40` | Send to audit service |
| `services/backend/billing/invoice.go:358` | Billing-v2: PDF generation |
| `services/backend/billing/claim.go:231` | Billing-v2: Document upload |
| `services/backend/patients/agent_adapter.go:99` | Phase 22: Cross-service integration |
| `services/backend/reports/service.go:605` | Phase 22: Scheduled reports |
| `apps/web-vite/app/lib/data-layer/runtime.ts:174` | Billing summary server function |
| `apps/web-vite/app/lib/data-layer/runtime.ts:198` | Compliance summary server function |
| `apps/web-vite/app/lib/data-layer/runtime.ts:262` | Tasks server function |
| `apps/web-vite/app/lib/data-layer/runtime.ts:273` | Wards server function |
| `apps/web-vite/app/lib/data-layer/runtime.ts:284` | Alerts server function |
| `apps/web-vite/app/routes/_authenticated._admin.patients.lazy.tsx:148` | Implement save API call |
| `apps/web-vite/app/routes/_authenticated._admin.patients.lazy.tsx:155` | Implement delete API call |
| `apps/web-vite/app/routes/_authenticated._admin.patients.$id.lazy.tsx:72` | Save to server |
| `apps/web-vite/app/routes/_authenticated._admin.staff.lazy.tsx:159` | Implement save API call |
| `apps/mobile-patient/src/app/emergency.tsx:8` | Get from tenant config |

## Resolved Concerns

**Dependency Cleanup (resolved 2026-04-08):**
- `lucide-react` and `@radix-ui/react-icons` fully removed from all packages
- TanStack versions pinned to prevent cross-version mismatches
- DevTools no longer bundled in production builds

**CI Backend Test Silence (partially resolved):**
- `continue-on-error: true` removed from CI backend test step
- Remaining issue: Go version mismatch (CI uses 1.24, `go.mod` requires 1.25.0)

## Test Coverage Gaps

**Platform Admin:**
- What's not tested: Broader platform admin feature coverage is still incomplete
- Files: `apps/web-vite/app/routes/_platform*/**`
- Risk: Cross-tenant operations may break unnoticed
- Priority: High

**Phase-30 Route Tests (Stale):**
- What's broken: 6 tests assert data-fetching patterns that moved from route loaders to lazy routes
- Files: `apps/web-vite/app/routes/__tests__/phase-30-admin-provider-tables.test.ts`, `apps/web-vite/app/routes/__tests__/statistics-routes.test.ts`
- Risk: Tests provide false negatives; actual regressions in these routes may go unnoticed since the tests are already known-failing
- Priority: High — fix or delete stale assertions

**Data Layer Contracts:**
- What's not tested: Several runtime methods are TODO stubs (billing, compliance, tasks, wards, alerts)
- Files: `apps/web-vite/app/lib/data-layer/runtime.ts`, `packages/data-layer/src/contracts/*.ts`
- Risk: Schema mismatches between frontend and backend when stubs are implemented
- Priority: Medium

**ABDM Integration:**
- What's not tested: Callback handlers, security verification against live sandbox
- Files: `services/backend/abdm/callbacks.go`
- Risk: Production ABDM failures
- Priority: High (blocked on credentials)

**Patient/Staff CRUD in Lazy Routes:**
- What's not tested: Save and delete operations are TODO stubs in lazy route files
- Files: `apps/web-vite/app/routes/_authenticated._admin.patients.lazy.tsx`, `apps/web-vite/app/routes/_authenticated._admin.staff.lazy.tsx`
- Risk: Users encounter non-functional save/delete buttons
- Priority: Medium (UI present but non-functional)

---

*Concerns audit: 2026-04-08*
