# Phase 21: ABDM Clinical Agent Integration - Research

**Researched:** 2026-03-22
**Domain:** ABDM HIP/HIU interoperability, ABHA linking, consent workflows, FHIR R4 packaging, encrypted health data exchange, clinical-agent integration
**Confidence:** MEDIUM

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
## Implementation Decisions

### ABHA Linking Experience
- ABHA linking starts during patient intake, not only from a later profile screen.
- The ABHA portion of intake uses a dedicated step, not an inline subsection or optional post-intake prompt.
- The dedicated step must have enough space for OTP verification, retry guidance, and fallback messaging.

### Consent Workflow
- Staff initiates ABDM consent requests in Phase 21.
- Patient-initiated consent creation is out of scope for this phase.
- Patients should see consent state plus an action link to continue/approve the ABDM flow, not a full inbox experience.
- Staff flows must support create, poll, list, and revoke actions with clear auditability.

### Clinical Agent Experience
- ABDM record retrieval should use an async job plus visible status instead of blocking the provider on a synchronous exchange.
- When ABDM data is still being fetched, the Clinical Agent returns a structured pending summary rather than a silent retry loop or hard error.
- The pending summary should include current status, consent state, and expected next update context.

### UI/UX Surface
- After intake, ABDM and consent state should be surfaced in the patient header and in a dedicated patient detail card.
- The patient detail card should be the main place for actions, state explanation, and audit/status detail.
- ABDM progress should use named step-based states such as linking, consent pending, records syncing, and ready.

### Environment Verification
- Callback reachability should be verified in staging first and then production within this phase.
- Public callback verification is part of the phase evidence and should not be deferred to a later milestone step.

### Claude's Discretion
- Exact copy for step labels, helper text, and retry guidance.
- Visual treatment of the patient header indicators and the ABDM detail card.
- Exact status vocabulary for intermediate ABDM exchange states, as long as the state model remains step-based and explicit.

### Deferred Ideas (OUT OF SCOPE)
## Deferred Ideas

- Patient-initiated consent creation workflow.
- Full patient consent inbox experience.
- Additional standalone ABDM self-service surfaces beyond intake and patient detail status.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| ABDM-01 | ABHA ID linking UI with OTP verification flow | Use a dedicated intake step backed by ABDM-prescribed auth mode discovery plus OTP confirmation flow; do not reuse the current immediate-link backend path. |
| ABDM-02 | Consent artifact management (create, poll, list, revoke) via tRPC endpoints | Normalize tRPC around backend ABDM consent artifacts and callback-updated status, not the existing local-only `consent_artifacts` grant flow. |
| ABDM-03 | ABDM gateway callback handler verified publicly reachable | Reuse Encore raw public endpoints, but add secure tenant resolution, signature verification, idempotency, and staging/production out-of-cluster verification evidence. |
| ABDM-04 | FHIR R4 bundle construction for HIP data push | Replace the current search-style bundle with ABDM document packaging that starts with `Composition`, uses resolvable relative references, and includes required context resources. |
| ABDM-05 | ECDH Curve25519 encryption for ABDM health data transmission | Replace current P-256/RSA helper logic with X25519 shared-secret derivation, HKDF session-key derivation, and AES-GCM payload encryption per ABDM guidance. |
| ABDM-06 | ABDM tools integrated in Clinical Agent ToolCatalog | Add explicit ABDM clinical read tools plus async job/status surfaces; current agent runtime does not execute tools, so planning must include the integration path. |
</phase_requirements>

## Summary

Phase 21 should be planned as a backend-led interoperability phase with thin web orchestration, not as a web-only consent/UI phase. The codebase already has useful pieces: Encore raw callback endpoints, ABDM repository tables, a tRPC router, local consent audit tables, FHIR mapping helpers, and provider compliance UI. But those pieces currently describe two different models. The Go service persists ABDM-specific state in `abdm_abha_records` and `abdm_consent_artifacts`, while the web and compliance layers read from `patient_abdm_links`, `patient_consents`, and a separate `consent_artifacts` table. Planning has to choose a canonical source of truth and define a sync/read-model strategy up front.

The most important technical gap is that the current "happy path" is not ABDM-complete. ABHA linking does not implement OTP verification, consent status never becomes granted through callbacks, HIP data requests return an `OK` acknowledgment without constructing or transmitting encrypted data, tenant extraction from callbacks returns `uuid.Nil`, and the clinical agent runtime currently returns plain generated text with no live tool execution. There is enough existing code to avoid a greenfield implementation, but not enough to safely plan Phase 21 as a set of UI tweaks.

The safest plan is: keep the Go `abdm` service as the network-facing boundary, create a small ABDM read model consumable by the web and agent layers, use async jobs for HIU fetch and HIP push lifecycle visibility, and treat callback reachability plus signed/encrypted transfer as first-class verification work rather than cleanup.

**Primary recommendation:** Plan Phase 21 around one canonical ABDM state machine in `services/backend/abdm`, then project that state into web tRPC and clinical-agent surfaces through a shared read model.

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Go | 1.25.0 | ABDM gateway integration, callbacks, crypto, async exchange | Existing backend runtime and strongest place for signed callback + crypto work |
| Encore.go | 1.52.1 | Public raw endpoints and backend service boundary | Raw callback handlers already exist here |
| Next.js | 16.2.0 | Intake and patient-detail UX | Existing dashboard surface for staff workflows |
| React | 19.2.4 | Intake step orchestration and status UI | Existing frontend stack |
| tRPC | 11.12.0 | Role-aware operational web API | Existing pattern for staff actions |
| Zod | 4.3.6 | Input contracts for tRPC | Already used in `packages/api-client` |
| Supabase JS | 2.99.0 | Web read-model queries and audit tables | Existing read-side data layer |
| FHIR R4 / R4B | current published spec | Clinical document packaging | ABDM guidance expects FHIR bundles/documents |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `crypto/ecdh` | stdlib, documented for Go 1.26.1 on pkg.go.dev | X25519 key exchange | Use for Curve25519 ECDH rather than custom elliptic math |
| `golang.org/x/crypto/hkdf` | v0.48.0 | Session key derivation | Use for ABDM HKDF derivation from shared secret plus nonce salt |
| `crypto/aes` + `crypto/cipher` | stdlib | AES-GCM encryption | Use for payload encryption after HKDF |
| Vitest | 4.0.18 | Web unit/integration tests | Existing frontend/unit framework |
| Playwright | 1.58.2 | Intake flow and patient-detail end-to-end coverage | Use for OTP/status workflow UI evidence |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| `crypto/ecdh` + HKDF + AES-GCM | NaCl/TweetNaCl wrappers | Good for experiments, but standard Go packages reduce custom crypto surface |
| Backend-owned ABDM canonical state | Web-owned `consent_artifacts` only | Faster locally, but breaks callback processing, tenant mapping, and certification-grade evidence |
| ABDM document bundle (`type=document`) | Current search bundle helper | Search bundles are convenient for local reads but wrong shape for ABDM document packaging |

**Installation:**
```bash
go get golang.org/x/crypto/hkdf
pnpm --filter @khanect/web add @tanstack/react-query
```

## Architecture Patterns

### Recommended Project Structure
```text
services/backend/abdm/
├── service.go            # Encore APIs and raw callback entrypoints
├── client.go             # ABDM gateway client
├── repository.go         # Canonical ABDM state persistence
├── linking.go            # ABHA auth mode discovery + OTP/link flow
├── consent.go            # Create/poll/list/revoke + callback transitions
├── exchange.go           # HIP push / HIU fetch state machine
├── crypto_x25519.go      # X25519 + HKDF + AES-GCM
├── fhir_document.go      # Composition-first FHIR document builder
└── read_model.go         # Patient/header/card projection for web + agent

apps/web/src/server/trpc/routers/
└── abdm.ts               # Staff-facing orchestration only

apps/web/src/features/patients/
├── pages/NewPatientPageContent.tsx
├── pages/PatientDetailsPageContent.tsx
└── components/PatientHeader.tsx

services/backend/agent/
├── tools.go              # ABDM tool definitions
├── query.go              # pending-summary behavior
└── abdm_access_test.go   # new ABDM clinical agent cases
```

### Pattern 1: Backend-Owned ABDM State Machine
**What:** Treat the Go `abdm` service as the only writer for ABDM network state: ABHA link state, consent state, callback logs, exchange jobs, encryption metadata.
**When to use:** For every transition caused by ABDM APIs, callbacks, or data push/pull lifecycle.
**Example:**
```go
// Source: local codebase + existing callback/idempotency pattern
artifact, err := repo.GetConsentArtifactByConsentID(ctx, tenantID, consentID)
if err != nil { return err }
if artifact == nil { return errConsentNotFound }

if processed, _ := repo.IsCallbackProcessed(ctx, tenantID, requestID); processed {
	return nil
}

if err := repo.UpdateConsentStatus(ctx, tenantID, artifact.ID, ConsentStatusGranted, rawResponse); err != nil {
	return err
}
return repo.LogCallback(ctx, callbackLog)
```

### Pattern 2: Web Uses a Read Model, Not Raw ABDM Tables
**What:** tRPC should return intake/header/detail DTOs that merge backend ABDM state into step-based UX states like `linking`, `consent_pending`, `records_syncing`, `ready`.
**When to use:** Intake step rendering, patient header badges, patient detail ABDM card, provider-side job status.
**Example:**
```ts
// Source: inference from locked UX decisions + existing tRPC patterns
type AbdmPatientStatus =
  | 'unlinked'
  | 'linking'
  | 'consent_pending'
  | 'records_syncing'
  | 'ready'
  | 'error'
```

### Pattern 3: Async Exchange Job for ABDM Record Retrieval
**What:** Clinical agent and provider UI should trigger an async fetch job, then render a structured pending summary until data lands.
**When to use:** Any HIU fetch that depends on consent status, callback completion, decryption, or external latency.
**Example:**
```ts
// Source: locked phase decision
return {
  state: 'records_syncing',
  consent_state: 'granted',
  job_id: jobId,
  message: 'ABDM records are being fetched. Expected next update after gateway callback.'
}
```

### Pattern 4: Composition-First FHIR Document Packaging
**What:** Build ABDM payloads as FHIR document bundles, not search results.
**When to use:** HIP push payload generation.
**Example:**
```json
// Source: https://docs.coronasafe.network/abdm-documentation/preparation-of-data-and-data-packaging/the-main-envelope
{
  "resourceType": "Bundle",
  "type": "document",
  "entry": [
    { "fullUrl": "Composition/1", "resource": { "resourceType": "Composition" } }
  ]
}
```

### Anti-Patterns to Avoid
- **Two canonical consent stores:** Do not let web `consent_artifacts` and backend `abdm_consent_artifacts` drift independently.
- **Synchronous provider wait on ABDM fetch:** The context explicitly rejects this.
- **Searchset bundle for data push:** Current `apps/web/src/lib/abdm/adapter.ts` shape is convenient for local reads but wrong for ABDM document transfer.
- **Deriving tenant from callback as `uuid.Nil`:** This makes idempotency and authorization meaningless.
- **Manual crypto composition over P-256/RSA helpers:** Existing `security.go` helpers are the wrong abstraction for Phase 21.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| ABHA OTP/linking | Custom OTP tables and unverifiable "verify_otp" flags | ABDM auth-mode discovery + confirm/link sequence | ABDM linking is a prescribed protocol, not a generic OTP form |
| Encryption | Custom elliptic math and ad hoc key derivation | X25519 + HKDF + AES-GCM using Go crypto packages | Existing P-256/RSA helpers do not match ABDM guidance |
| Callback dedupe | In-memory request tracking | Existing `abdm_callback_logs` table | Restarts and duplicate callbacks are expected |
| Consent validation | Duplicated ad hoc checks in web and Go | One canonical consent status machine plus shared read model | Prevents contradictory "active" vs "granted" states |
| FHIR document packaging | One-off JSON objects without Composition | ABDM document bundle structure | ABDM docs require a document bundle with resolvable entries |

**Key insight:** Most Phase 21 risk is protocol drift, not UI complexity. Reusing the wrong local abstractions is more dangerous than adding a small amount of new backend structure.

## Common Pitfalls

### Pitfall 1: Planning Around the Current Link API
**What goes wrong:** `LinkABHA` currently links immediately after a status lookup and never performs OTP verification.
**Why it happens:** `LinkABHARequest` has `verify_otp` and `txn_id` fields, but `services/backend/abdm/service.go` ignores them.
**How to avoid:** Plan ABHA linking as a multi-step flow with auth-mode discovery, OTP challenge, confirm, and final care-context/link persistence.
**Warning signs:** The intake design has an OTP step, but the backend plan only mentions `POST /abdm/abha/link`.

### Pitfall 2: Double-Suffix ABHA Addressing
**What goes wrong:** Consent requests can send `patient.id` as `...@sbx@sbx`.
**Why it happens:** `RequestConsent` sets `req.PatientID = abhaRecord.ABHAAddress`, then `client.go` appends `c.config.CMSuffix` again.
**How to avoid:** Store canonical ABHA number and ABHA address separately, and only append a suffix when starting from a number.
**Warning signs:** Payload builders mix `ABHANumber`, `ABHAAddress`, and `CMSuffix` without an invariant.

### Pitfall 3: Wrong Push Target
**What goes wrong:** Data push code posts to a gateway path instead of the HIU-provided `dataPushUrl`.
**Why it happens:** `client.PushHIPData` is hardcoded to `/v0.5/health-information/notify`, while ABDM guidance says HIP forwards encrypted records to the HIU data push callback URL.
**How to avoid:** Treat `dataPushUrl` from the request as the transport target, and separately notify the CM as required.
**Warning signs:** The plan says "push to ABDM gateway" instead of "push to data push URL".

### Pitfall 4: Search Bundle Instead of Document Bundle
**What goes wrong:** The existing web adapter creates a `searchset` bundle with `entry.search`.
**Why it happens:** It was built for local record discovery/fetch, not ABDM transfer packaging.
**How to avoid:** Build a separate document-bundle path with `Composition` first and relative `fullUrl` values.
**Warning signs:** `Bundle.type = searchset`, `entry.search`, or absolute URLs appear in HIP push code.

### Pitfall 5: Tenant Resolution Left as a Stub
**What goes wrong:** Callback processing logs and consent lookups run against `uuid.Nil`.
**Why it happens:** `extractTenantFromConsent` is a placeholder.
**How to avoid:** Add a deterministic tenant lookup keyed by consent ID, ABHA linkage, and registered HIP/HIU identifiers before planning callback work.
**Warning signs:** Any callback test passes without asserting tenant-scoped rows.

### Pitfall 6: Agent Integration Assumed to Be Free
**What goes wrong:** Planner assumes adding entries to `ToolCatalog` makes the clinical agent execute ABDM lookups.
**Why it happens:** `ToolCatalog` exists, but `services/backend/agent/genkit.go` currently returns `ToolCalls: []` and the runtime does not execute backend tools.
**How to avoid:** Plan either a real tool-execution path or a prefetch-and-context strategy for the phase.
**Warning signs:** Success criteria depend on live agent retrieval, but the plan only edits `tools.go`.

### Pitfall 7: Hidden Env Defaulting
**What goes wrong:** Staging looks "configured" while `HIPID`, `HIUID`, and callback base URL are actually empty/defaulted.
**Why it happens:** `getEnv` in `services/backend/abdm/service.go` currently returns the default value instead of reading environment variables.
**How to avoid:** Fix env loading before planning callback verification or production evidence.
**Warning signs:** Plans mention env vars but do not include runtime contract hardening.

## Code Examples

Verified patterns from official sources and the local codebase:

### ABDM Document Bundle Shape
```json
// Source: https://docs.coronasafe.network/abdm-documentation/preparation-of-data-and-data-packaging/the-main-envelope
{
  "resourceType": "Bundle",
  "type": "document",
  "entry": [
    {
      "fullUrl": "Composition/1",
      "resource": { "resourceType": "Composition" }
    }
  ]
}
```

### FHIR Bundle Rules That Matter Here
```text
// Source: https://hl7.org/fhir/R4/bundle.html
Bundle.type must be one of document | message | transaction | ... | searchset | collection
entry.search is only valid when type = searchset
```

### X25519/HKDF/AES-GCM Direction
```go
// Source: https://pkg.go.dev/crypto/ecdh + https://pkg.go.dev/golang.org/x/crypto/hkdf + https://pkg.go.dev/crypto/cipher
curve := ecdh.X25519()
privateKey, _ := curve.GenerateKey(rand.Reader)
sharedSecret, _ := privateKey.ECDH(remotePublicKey)

salt := xorNonces(hiuNonce, hipNonce)[:20]
sessionKey := hkdf.Extract(sha256.New, sharedSecret, salt)

block, _ := aes.NewCipher(sessionKey[:32])
gcm, _ := cipher.NewGCM(block)
```

### Existing Callback Idempotency Pattern Worth Reusing
```go
// Source: local codebase (`services/backend/abdm/service.go`)
processed, err := s.repo.IsCallbackProcessed(ctx, tenantID, requestID)
if processed {
	return nil
}
return s.repo.LogCallback(ctx, callbackLog)
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Immediate ABHA link after lookup | OTP-mediated auth mode + linking token + care-context linking | Documented in ABDM milestone-2 linking guide | Phase 21 cannot use the current one-step link flow |
| Local search/result FHIR bundle | Document bundle with `Composition` first for transfer | Stable FHIR + ABDM packaging guidance | Separate local read bundle logic from transfer bundle logic |
| P-256 helper + RSA utility mix | Curve25519/X25519 + HKDF + AES-GCM | ABDM encryption guidance | Existing `security.go` should not be extended as-is |
| Catalog-only agent exposure | Tool-execution or prefetched async context | Current codebase still lacks execution | Planner must schedule explicit agent integration work |

**Deprecated/outdated:**
- `apps/web/src/lib/abdm/adapter.ts` as a HIP push implementation: useful as local read-side bundle assembly, but not adequate for ABDM transfer packaging.
- `services/backend/abdm/security.go` key-generation path: `GenerateKeyPair` uses P-256, which conflicts with ABDM guidance to use Curve25519.

## Open Questions

1. **Which persistence model is canonical for Phase 21?**
   - What we know: Go ABDM service writes `abdm_abha_records` and `abdm_consent_artifacts`; web compliance surfaces read `patient_abdm_links`, `patient_consents`, and local `consent_artifacts`.
   - What's unclear: Whether Phase 21 should unify on backend tables or create a synchronized read projection.
   - Recommendation: Decide this in Wave 0. Do not plan feature work before the source-of-truth decision is locked.

2. **How will the clinical agent actually obtain ABDM-backed data?**
   - What we know: Tool catalog exists, but runtime tool execution is not wired.
   - What's unclear: Whether Phase 21 should add runtime tool execution or enrich the query context with async-job results.
   - Recommendation: Keep scope to read-only ABDM retrieval and pending-status summaries; avoid general tool-execution framework work unless strictly required.

3. **Where are pulled external records stored after HIU fetch?**
   - What we know: Phase goal requires clinical-agent access to ABDM-backed records.
   - What's unclear: Whether fetched records remain ephemeral, are cached in encrypted storage, or are materialized into local FHIR/summary tables.
   - Recommendation: Plan a minimal encrypted cache or normalized read table with retention rules; do not leave this implicit.

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Go stdlib tests + Encore raw endpoint tests + Vitest 4.0.18 + Playwright 1.58.2 |
| Config file | `services/backend/go.mod`, `apps/web/package.json`, root `package.json` |
| Quick run command | `cd services/backend && go test ./abdm/... ./agent/...` |
| Full suite command | `pnpm nx run-many -t lint,typecheck,test,build --all` |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| ABDM-01 | Intake includes dedicated ABHA OTP/link step with retry/fallback states | e2e + component | `pnpm --filter @khanect/web exec playwright test apps/web/e2e/abdm-intake.spec.ts` | ❌ Wave 0 |
| ABDM-02 | Staff can create, poll, list, and revoke ABDM consent via tRPC | web integration + backend integration | `pnpm --filter @khanect/web exec vitest run src/server/trpc/routers/abdm.test.ts src/lib/compliance/consent/consent-manager.test.ts` | ❌ Wave 0 |
| ABDM-03 | Public callback handlers verify signatures, resolve tenant, dedupe, and transition state | Go integration + external smoke | `cd services/backend && go test ./abdm/... -run 'TestHandleHIP|TestHandleHIU|TestCallback'` | ⚠️ Partial |
| ABDM-04 | HIP bundle builder emits valid ABDM-style document bundles | unit | `pnpm --filter @khanect/web exec vitest run src/lib/abdm/fhir-mapper.test.ts` | ✅ but incomplete |
| ABDM-05 | HIP transmission uses X25519 + HKDF + AES-GCM with deterministic test vectors | unit | `cd services/backend && go test ./abdm/... -run 'TestX25519|TestHKDF|TestAESGCM|TestPushHIPData'` | ❌ Wave 0 |
| ABDM-06 | Clinical agent exposes ABDM tools and returns pending vs ready summaries correctly | Go unit/integration | `cd services/backend && go test ./agent/... -run 'TestToolCatalog|TestABDM|TestQueryAgent'` | ⚠️ Partial |

### Sampling Rate
- **Per task commit:** `cd services/backend && go test ./abdm/... ./agent/...`
- **Per wave merge:** `pnpm --filter @khanect/web exec vitest run` and `cd services/backend && encore test ./abdm/... ./agent/...`
- **Phase gate:** Full suite green plus external staging and production callback reachability evidence before `/gsd:verify-work`

### Wave 0 Gaps
- [ ] `apps/web/e2e/abdm-intake.spec.ts` — covers ABDM-01 dedicated intake and OTP state machine
- [ ] `apps/web/src/server/trpc/routers/abdm.test.ts` — covers ABDM-02 tRPC contract and role access
- [ ] `services/backend/abdm/exchange_test.go` — covers ABDM-04 and ABDM-05 bundle + encryption + push path
- [ ] `services/backend/abdm/callback_integration_test.go` — covers ABDM-03 tenant resolution, idempotency, and status transitions
- [ ] `services/backend/agent/abdm_access_test.go` — covers ABDM-06 tool catalog and pending-summary behavior
- [ ] Public smoke checklist/script — external signed POST to staging and production callback URLs for ABDM-03

## Sources

### Primary (HIGH confidence)
- Local code inspection:
  - `services/backend/abdm/service.go`
  - `services/backend/abdm/client.go`
  - `services/backend/abdm/security.go`
  - `services/backend/abdm/repository.go`
  - `services/backend/agent/tools.go`
  - `services/backend/agent/genkit.go`
  - `apps/web/src/server/trpc/routers/abdm.ts`
  - `apps/web/src/lib/abdm/adapter.ts`
  - `apps/web/src/lib/abdm/fhir-mapper.ts`
  - `apps/web/src/lib/compliance/consent/consent-manager.ts`
  - `apps/web/src/lib/compliance/service.ts`
- HL7 Bundle spec: https://hl7.org/fhir/R4/bundle.html
- HL7 Encounter spec: https://hl7.org/fhir/R4/encounter.html
- HL7 Consent spec: https://www.hl7.org/fhir/R4B/consent.html
- Go `crypto/ecdh`: https://pkg.go.dev/crypto/ecdh
- Go `crypto/cipher`: https://pkg.go.dev/crypto/cipher
- Go `golang.org/x/crypto/hkdf`: https://pkg.go.dev/golang.org/x/crypto/hkdf

### Secondary (MEDIUM confidence)
- ABDM packaging guide: https://docs.coronasafe.network/abdm-documentation/preparation-of-data-and-data-packaging/the-main-envelope
- ABDM encryption guide: https://docs.coronasafe.network/abdm-documentation/preparation-of-data-and-data-packaging/data-encryption-and-decryption-as-requester-hiu
- ABDM milestone-2 linking guide: https://docs.coronasafe.network/abdm-documentation/abha-number-service-or-milestone-2/hip-initiated-linking
- ABDM prerequisite/security notes: https://docs.coronasafe.network/abdm-documentation/abha-number-service-or-milestone-1/prerequisites
- ABDM data request/transfer guide: https://docs.coronasafe.network/abdm-documentation/abha-number-service-or-milestone-2/data-request-and-transfer

### Tertiary (LOW confidence)
- None. Remaining uncertainty is from missing repo implementation choices, not from unverified external claims.

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - verified from `package.json`, `apps/web/package.json`, `services/backend/go.mod`, and existing code structure
- Architecture: MEDIUM - strong repo evidence, but canonical ABDM data model is unresolved
- Pitfalls: HIGH - directly evidenced by local code gaps and stable FHIR rules

**Research date:** 2026-03-22
**Valid until:** 2026-04-05
