# Codebase Concerns

**Analysis Date:** 2026-03-31

## Tech Debt

**OpenFGA Authorization (Shadow Mode):**
- Issue: OpenFGA server not deployed; `authorizeAccess()` falls back to allow-all when `OPENFGA_*` env vars are missing
- Files: `apps/web-vite/app/lib/auth/openfga-client.ts`, `config/openfga/authorization-model.fga`
- Impact: Authorization checks pass without validation (security gap)
- Fix approach: Deploy OpenFGA server, publish model, write tuples, set env vars, enable shadow mode with observability

**CGO-Dependent Audio Publishing:**
- Issue: Audio publishing requires CGO; stub returns explicit errors when CGO disabled
- Files: `services/backend/agent/audio_publish_stub.go`, `services/backend/agent/audio_publish_cgo.go`
- Impact: Voice features fail without CGO-enabled builds
- Fix approach: Ensure CGO_ENABLED=1 in production builds; document build requirements

**Platform Admin Feature - Partial Tests:**
- Issue: Targeted platform-admin route tests exist, but broader feature coverage is still incomplete
- Files: `apps/web-vite/app/routes/_platform*/**`, related server functions
- Impact: Regression risk for cross-tenant management
- Fix approach: Expand unit and integration tests for platform operations

**ABDM Callback Verification Blocked:**
- Issue: ABDM callback implementation exists but verification blocked on sandbox credentials
- Files: `services/backend/abdm/callbacks.go`, `services/backend/abdm/security.go`
- Impact: Cannot verify production ABDM integration
- Fix approach: Obtain ABDM sandbox credentials, complete verification

## Known Issues

**Voice Device Testing Gap:**
- Issue: Voice flow requires physical device; Expo Go unsupported for WebRTC
- Files: `apps/mobile-patient/src/app/voice/`, LiveKit integration
- Trigger: Any voice feature changes
- Workaround: TestFlight deployment for iOS device testing

**Mobile EAS Credentials Blocked:**
- Issue: Apple/Google developer accounts not available for EAS build/submit
- Impact: Cannot publish mobile apps to stores
- Workaround: Local development builds only

**K8s Namespace Mismatch:**
- Issue: Observability manifests target `monitoring` namespace but cluster defines `observability`
- Files: deployment manifests and runbooks are split across `scripts/`, `docs/operations/`, and backend deploy config
- Impact: Monitoring may not deploy correctly

**TODO Items in Codebase:**
```
services/backend/tenant/middleware.go:40    - TODO: Send to audit service
services/backend/billing/invoice.go:358     - TODO(Billing-v2): PDF generation
services/backend/billing/claim.go:231       - TODO(Billing-v2): Document upload
services/backend/patients/agent_adapter.go:99 - TODO(Phase 22): Cross-service integration
apps/web-vite/app/lib/data-layer/runtime.ts - TODO: billing/compliance/tasks/wards/alerts
apps/mobile-patient/src/app/emergency.tsx:8 - TODO: Get from tenant config
```

## Security Considerations

**Rate Limiting:**
- Risk: Redis-based rate limiting with in-memory fallback
- Current mitigation: tRPC rate limiting on all routes
- Recommendations: Monitor fallback usage; ensure Redis production-ready

**Secrets Management:**
- Risk: Secrets in K8s Secrets, .env.local
- Current mitigation: `.env.local` gitignored, K8s RBAC, no secrets in code
- Recommendations: Regular secret rotation, avoid printing env in logs

**JWT Validation:**
- Risk: Token expiration, replay attacks
- Current mitigation: Supabase Auth handles validation, replay protection documented
- Files: `docs/security/replay-protection.md`

**ABDM Security:**
- Risk: Callback verification, request signing
- Current mitigation: HMAC verification implemented
- Files: `services/backend/abdm/security.go`

## Performance Bottlenecks

**Voice Pipeline Latency:**
- Problem: STT → LLM → TTS chain adds latency
- Files: `services/backend/agent/genkit_voice_pipeline.go`
- Cause: Sequential API calls to Sarvam + Anthropic/Google
- Improvement path: Streaming responses, caching common queries

**Database Query Patterns:**
- Problem: Some queries may lack proper indexing
- Files: Review `services/backend/*/service.go` for query patterns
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
- Why fragile: Adapts between tRPC (mobile) and server functions (web)
- Safe modification: Maintain interface contracts; update both implementations

**Voice Gateway:**
- Files: `services/backend/agent/voice_gateway.go`, `services/backend/agent/livekit_*.go`
- Why fragile: Complex WebRTC + Genkit integration
- Safe modification: Test with physical devices; verify circuit breakers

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
- Current: Single Redis instance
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

## Missing Critical Features

**Billing PDF Generation:**
- Problem: `GetInvoicePDF` returns "not yet implemented" error
- Blocks: Invoice download, printing
- Priority: Medium (marked for Billing-v2)

**Scheduled Reports:**
- Problem: Infrastructure exists but not fully implemented
- Blocks: Automated report generation
- Priority: Low (marked for Phase 22)

**Emergency Flow:**
- Problem: Hardcoded config in mobile emergency screen
- Blocks: Dynamic emergency routing
- Priority: Medium

## Test Coverage Gaps

**Platform Admin:**
- What's not tested: Broader platform admin feature coverage is still incomplete
- Files: `apps/web-vite/app/routes/_platform*/**`
- Risk: Cross-tenant operations may break unnoticed
- Priority: High

**Data Layer Contracts:**
- What's not tested: Some valibot contract validations
- Files: `packages/data-layer/src/contracts/*.ts`
- Risk: Schema mismatches between frontend and backend
- Priority: Medium

**ABDM Integration:**
- What's not tested: Callback handlers, security verification
- Files: `services/backend/abdm/callbacks.go`
- Risk: Production ABDM failures
- Priority: High (blocked on credentials)

---

*Concerns audit: 2026-03-31*
