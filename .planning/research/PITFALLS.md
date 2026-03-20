# Pitfalls Research

**Domain:** Hospital management platform — production authorization enforcement, voice WebRTC, ABDM health data exchange, nurse clinical tools
**Researched:** 2026-03-20
**Confidence:** HIGH (codebase-grounded, cross-referenced with phase docs, rollout checklists, and existing CONCERNS.md)

---

## Critical Pitfalls

### Pitfall 1: OpenFGA Enforce With Incomplete Tuple Data = Total User Lockout

**What goes wrong:**
`OPENFGA_ENFORCEMENT_MODE` is flipped to `enforce` before relationship tuples are fully written for all tenants. Every OpenFGA check for users who have no tuples returns `allowed: false`. The code in `openfga.ts:265-280` correctly fail-closes in enforce mode when unconfigured — but it also fail-closes when OpenFGA returns an explicit deny. A user with no tuples is denied, not fallback-allowed. With multiple hospitals (tenants), even a partial tuple migration (only 2 of 5 hospitals migrated) locks out the unmigrated hospitals entirely.

**Why it happens:**
The tuple migration is manual and per-tenant. There is no automated verification that tuple coverage is complete before the mode flip. Developers test on one tenant in staging, see it work, and flip production — where other tenants have no tuples yet.

**How to avoid:**
- Write a preflight script that queries OpenFGA for each known tenant and verifies that at least one admin-relation tuple exists per tenant before allowing the mode flip
- Run `pnpm run preflight:release -- --surface=openfga` and extend it to include tuple coverage assertions
- Stage the mode flip per-tenant if OpenFGA supports tenant-scoped store partitioning, or migrate all tuples in a single transaction before flipping
- The rollout checklist at `.planning/phases/02-openfga-enforce-rollout/02-ENFORCE-ROLLBACK-CHECKLIST.md` must be followed strictly — do not shortcut

**Warning signs:**
- Shadow mode logs showing `shadow_mode_denied` events for admin or provider roles (these users should always be allowed in correct tuple data)
- Any `openfga.denied` or `openfga.fallback` events in observability for routes that should allow admin-family roles
- Users reporting "access denied" immediately after config change with no code deploy

**Phase to address:** OpenFGA enforce rollout phase — specifically the tuple population step before mode change

---

### Pitfall 2: Shadow Mode Observability Gap Leads to False Confidence

**What goes wrong:**
The current callers (`mobile/patients/service.ts`, `mobile/schedule/service.ts`, `schedule` tRPC router) only branch on `decision.allowed` and discard `reason`, `source`, and `mode`. In shadow mode a deny can occur internally but the caller proceeds and no trace reaches the operator. The enforce cutover is approved based on "no user complaints in shadow mode" — but shadow denies were invisible.

This is specifically called out in `.planning/phases/02-openfga-enforce-rollout/02-RESEARCH.md` as the primary operational gap. The code at `openfga.ts:292-295` produces structured shadow deny decisions, but callers do not forward them.

**Why it happens:**
The adapter is well-tested for mode semantics. The callers were built when shadow mode was understood as "always allow" so they never needed to inspect the rich decision. Once shadow mode is actually pointed at a live OpenFGA server the distinction matters, but callers haven't been updated.

**How to avoid:**
- Before deploying the OpenFGA server, update all caller sites to emit structured observability for `reason === 'shadow_mode_denied'` — use existing `recordOpenFgaDecision` and the audit-logger already in `apps/web/src/lib/compliance/audit/audit-logger.ts`
- Maintain shadow mode against the real OpenFGA server for at least 24-48 hours before enforce, watching for any deny events
- Set up a Grafana alert on `openfga.shadow_deny` event count

**Warning signs:**
- No shadow deny events at all in the first hour after connecting to the real server (suspicious — some edge cases should produce denies)
- Observability dashboard showing `openfga.fallback` with reason `openfga_not_configured` even after server deploy (env vars not set on all instances)

**Phase to address:** OpenFGA enforce rollout phase, wave 1 — observability before server deploy

---

### Pitfall 3: New Nurse Role Actions Not in OpenFGA Model = Runtime Error on Patient Edit

**What goes wrong:**
The OpenFGA authorization model at `config/openfga/authorization-model.fga` was designed with `provider` as the relation covering nurse actions. If nurse-specific tools are introduced as new tRPC actions (e.g., `vitals.record`, `medication.administer`) that call `authorizeAccess()` with new action strings, those actions will hit the `default` branch in `actionToTuple()` at `openfga.ts:161` which maps to `{ relation: 'member', object: tenant }`. The `member` relation almost certainly does not grant clinical write access in the model, so nurses get denied even though RBAC should allow them.

**Why it happens:**
Adding nurse tools is treated as a backend feature change, not an authorization model change. The authorization model expansion is forgotten or deferred. The `default` case in `actionToTuple` silently produces a valid-looking tuple that the model will deny.

**How to avoid:**
- Before any new clinical action type is added, update `AuthorizationAction` type, `actionToTuple`, and the FGA model in `config/openfga/` as a single commit
- Add tests for every new action type against nurse role context
- The nurse role maps to `provider` relation via `ROLE_TO_RELATION` (line 102: `['nursing', 'provider']`) — verify this covers all nurse-specific actions, or add dedicated `nurse` relation if nurses need differentiated permissions from providers

**Warning signs:**
- Nurse users receiving 403 errors on vitals or medication actions that providers can perform
- TypeScript type errors on `AuthorizationAction` (good signal — the type system will catch missing action strings before the wrong `default` fallback happens at runtime)

**Phase to address:** Nurse tools phase — authorization model update must happen in the same wave as the tRPC procedure additions

---

### Pitfall 4: ABDM Callback URLs Not Publicly Reachable in Production = Silent Consent Flow Breakage

**What goes wrong:**
The ABDM consent flow is asynchronous: the app sends a consent request, and ABDM calls back to `ABDM_CALLBACK_BASE_URL/abdm/callback/hip/consent` and `/hiu/notify` to deliver the result. If the callback URL is not publicly reachable from the ABDM Gateway (NIC infrastructure), the consent request appears to succeed (returns 200 from ABDM), but the callback never arrives. Consent stays in `REQUESTED` state forever. The existing `HandleHIPConsentCallback` handler at `service.go:~600` is correct, but it never executes.

The current TODO at `service.go:750-755` confirms this: data push is stubbed and not yet live.

**Why it happens:**
In sandbox, developers often use ngrok or a dev tunnel for callbacks. In production, the Encore backend runs on DOKS in the `apps-staging` namespace behind an ingress. If `ABDM_CALLBACK_BASE_URL` is set to the internal cluster URL or left as sandbox URL, ABDM can't reach it.

**How to avoid:**
- Set `ABDM_CALLBACK_BASE_URL` to the public-facing backend URL (e.g., `https://api.khanect.com`) before any production consent flows
- Add a health-check endpoint that ABDM can use for connectivity verification
- Test the full callback path with a real network request before any go-live: from ABDM sandbox, trigger a callback, verify it hits the handler and logs the `CallbackLog` record
- The `EnableCallbackVerify` flag must be `true` in production — the `security.VerifyRequestAuthenticity` call at `service.go:794` provides HMAC verification that prevents spoofed callbacks

**Warning signs:**
- Consent records stuck in `REQUESTED` status beyond 5 minutes
- No `CallbackLog` records being created for any consent flow
- ABDM sandbox shows successful callback delivery but no corresponding database entries

**Phase to address:** ABDM integration phase — callback infrastructure must be verified before consent flow implementation is marked done

---

### Pitfall 5: FHIR Data Push is Incomplete — Stub Code Will Fail ABDM Compliance Certification

**What goes wrong:**
The HIP data push at `service.go:750-763` returns `Status: "OK"` without actually fetching patient data, converting to FHIR format, encrypting with the HIU's Curve25519 key from `KeyMaterial`, and pushing to `DataPushURL`. This stub will pass sandbox tests (ABDM sandbox may accept acknowledged responses) but will fail ABDM production certification. Similarly, `client.go:427-443` has hardcoded comments about key material that is not properly generated.

**Why it happens:**
The service structure was built correctly (consent management, callback handling, idempotency logging) but the FHIR data exchange — the most technically complex piece — was deferred as a stub. This is the natural implementation order, but the stub's `Status: "OK"` response misleads the ABDM gateway into thinking data was pushed.

**How to avoid:**
- Implement FHIR resource generation (OPConsultation, Prescription, DiagnosticReport) mapped from internal patient records before any production ABDM certification attempt
- Implement proper ECDH Curve25519 key exchange for data encryption — the `KeyMaterial` struct in `types.go:296-308` is the right shape but the crypto implementation is absent
- Use the ABDM sandbox's HIU simulator to test end-to-end data push before claiming production readiness
- The `PushHIPData` function in `client.go` needs real DH key agreement, not a hardcoded empty `keyMaterial`

**Warning signs:**
- ABDM sandbox accepts responses but HIU simulator shows no data received
- ABDM production certification test fails at data delivery phase
- Encrypted data that cannot be decrypted by HIU (wrong key material)

**Phase to address:** ABDM integration phase — FHIR + encryption implementation is a hard prerequisite for production certification

---

### Pitfall 6: LiveKit Cloud Region Selection Breaks DPDP Compliance

**What goes wrong:**
LiveKit Cloud defaults to auto-selecting the nearest region. If the DPDP Act 2023 requires all patient data to remain in India and audio from voice sessions contains personal health information (patient name, condition, appointment details), routing audio through a LiveKit Cloud region outside India (e.g., US East) violates data residency requirements even if all PII-stripped transcripts stay in BLR1.

**Why it happens:**
LiveKit SDK initialization takes a `URL` — but that URL determines which LiveKit Cloud region is used. If `LIVEKIT_URL` is set to a global load-balanced URL without explicit India region, routing is unpredictable.

**How to avoid:**
- Check LiveKit Cloud's regional offering for India. As of late 2024, LiveKit Cloud has regions in US, EU, and Asia-Pacific. For strict DPDP compliance, evaluate whether self-hosted LiveKit on DOKS BLR1 is required instead of LiveKit Cloud
- If LiveKit Cloud has an India/Singapore AP region, pin `LIVEKIT_URL` to that region's specific endpoint
- As a fallback, consider running LiveKit SFU self-hosted on DOKS BLR1 (same cluster as all other services) — this eliminates the data residency risk entirely since audio never leaves the cluster
- Document the DPDP analysis in a compliance artifact before go-live

**Warning signs:**
- LiveKit Cloud dashboard showing voice sessions routed through US or EU regions
- Legal/compliance review flagging audio processing outside India
- Patient complaints about audio latency (non-India routing adds 200-400ms round-trip)

**Phase to address:** LiveKit Cloud production phase — region analysis and infrastructure decision must happen before provisioning credentials

---

### Pitfall 7: OpenFGA Server Unavailability = All Requests Denied in Enforce Mode

**What goes wrong:**
The code at `openfga.ts:283-300` shows that when the OpenFGA server returns an error (network timeout, pod restart, OOM kill), the enforce mode fails closed — `allowed: false`. In a healthcare context, a pod restart during peak hospital hours could deny all patient registrations, appointment bookings, and clinical data access for the duration of the restart.

The current DOKS setup has no dedicated OpenFGA deployment. When it is deployed, it will likely be a single pod without a PodDisruptionBudget or HPA. A single CNPG node compaction or Encore pod rolling update can displace the OpenFGA pod.

**Why it happens:**
OpenFGA is treated as a configuration detail rather than a critical service dependency. Developers add it to the cluster as a single-replica deployment without considering availability requirements.

**How to avoid:**
- Deploy OpenFGA with at least 2 replicas and a PodDisruptionBudget of `minAvailable: 1`
- Add OpenFGA health check to the Grafana dashboard alongside the existing Prometheus/Cadvisor metrics
- Implement circuit-breaker behavior in `authorizeAccess()` — if OpenFGA has been returning errors for N consecutive calls, fail-open with a logged alert rather than fail-closed (or add a brief grace period before fail-closed kicks in)
- Test the failure scenario: kill the OpenFGA pod and verify that the web app emits the right alerts before denying traffic

**Warning signs:**
- OpenFGA pod in `CrashLoopBackOff` with no alerting
- Sudden spike in HTTP 403 responses from the web app with no corresponding code deploy
- All `openfga.denied` events showing `source: 'fallback'` with reason `openfga_not_configured` (server disappeared)

**Phase to address:** OpenFGA enforce rollout phase — HA deployment and circuit-breaker configuration must precede production mode flip

---

## Technical Debt Patterns

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|----------|-------------------|----------------|-----------------|
| Skip caller-level OpenFGA observability | Faster initial enforce rollout | Shadow denies invisible — enforce cutover approved on bad data | Never — observability must precede mode flip |
| Single-replica OpenFGA deployment | Simpler K8s manifest | Single pod restart = all users denied in enforce mode | Never in production enforce mode |
| ABDM HIP data push stub returning `OK` | Passes basic consent flow | Fails ABDM certification, silently drops patient health data requests | Acceptable in sandbox only, not in production |
| FHIR serialization with raw JSON instead of validated FHIR library | Faster development | Invalid FHIR bundles rejected by ABDM gateway, silent errors | Never in production ABDM exchange |
| LiveKit Cloud without region pinning | Simpler setup | DPDP data residency violation if audio crosses India border | Never for patient voice data |
| Nurse tools reusing provider relation without model update | Avoids FGA model change | Wrong permission boundary — nurses may get denied or over-allowed | Never — model must reflect intent |
| Tuple migration per-tenant without coverage check | Incremental safer migration | Partial coverage + enforce mode = some tenants locked out | Acceptable only if combined with preflight coverage assertion |

---

## Integration Gotchas

| Integration | Common Mistake | Correct Approach |
|-------------|----------------|------------------|
| OpenFGA enforce mode | Flip mode in one env var change without shadow validation period | Shadow mode first against real server, 24h+ validation, then flip |
| OpenFGA tuples | Write tuples only for test tenant | Write tuples for all tenants before enforce, verify with preflight script |
| ABDM consent callbacks | Use internal cluster URL for callback base | Use public ingress URL; verify with out-of-cluster HTTP test |
| ABDM FHIR push | Return `Status: "OK"` without actual data push | Implement FHIR serialization + Curve25519 encryption + actual HTTP push to HIU's dataPushUrl |
| ABDM sandbox vs production | Assume sandbox behavior matches production | Production requires HIP/HIU registration, real certificates, and stricter validation |
| LiveKit Cloud region | Use default auto-routed URL | Pin to India/AP region or self-host on DOKS BLR1 for DPDP compliance |
| LiveKit audio publish | Deploy without `livekit_audio` build tag | Production Docker image must include `apt-get install libopus-dev libsoxr-dev` and `-tags livekit_audio` |
| Nurse role in OpenFGA | Assume `nursing` role maps correctly to all nurse actions | Verify `ROLE_TO_RELATION` mapping covers all new nurse-specific actions; update FGA model if differentiation needed |
| Medication administration | Implement without dose validation | Nurse medication tools need double-entry or allergy/dose validation to meet clinical safety standards |

---

## Performance Traps

| Trap | Symptoms | Prevention | When It Breaks |
|------|----------|------------|----------------|
| OpenFGA check per request without caching | API latency spikes by 50-200ms on every patient load | Add short-lived (5s) per-user cache for positive decisions; negative decisions should not be cached | At >50 concurrent users, OpenFGA pod becomes bottleneck |
| ABDM consent polling instead of callback-driven | Timeout errors, excessive ABDM API calls hitting rate limits | Use callback as source of truth; poll only as fallback with exponential backoff | At >10 active consents/hour per tenant |
| Voice audio channel backpressure drop | Packets silently dropped from `audioCh` when full (current code at `livekit_agent.go:169-170`) | Increase channel buffer from 64 to 256; add dropped-packet metric | During high ambient noise or multi-syllable speech bursts |
| FHIR bundle generation blocking request | HIP data push hangs for 5-30s while constructing and encrypting FHIR bundle inline | Move HIP data push to a background job with the existing Encore jobs infrastructure | At first patient with >50 records |
| Nurse vitals form submitting without debounce | Duplicate vitals entries on double-submit | Idempotency key on vitals submission; client-side submit lock | At every nurse interaction with slow network |

---

## Security Mistakes

| Mistake | Risk | Prevention |
|---------|------|------------|
| OpenFGA tuples written with wildcard user relation | Any user in a tenant could read any patient | Tuples must be user-specific (`user:UUID relation tenant:UUID`), never `user:*` |
| ABDM callback signature verification disabled (`EnableCallbackVerify: false`) | Spoofed callbacks can update consent status to GRANTED without patient approval | `EnableCallbackVerify` must be `true` in production; verify in CI using `ABDM_ENABLE_CALLBACK_VERIFY` env var |
| ABHA number logged in plaintext | PII exposure in logs, DPDP violation | Use `MaskABHANumber()` (already exists in `service.go`) consistently — audit all ABHA log statements |
| Nurse accessing other-tenant patient records via clinical agent | Cross-tenant data leak if tenantId not verified in agent tool calls | All nurse clinical agent tool calls must go through existing tenant-scoped RLS queries; never accept patientId without tenantId verification |
| LiveKit JWT without expiry bound | Stolen token gives permanent room access | LiveKit tokens should have short TTL (5-10 min); current implementation should be verified against `livekit_token.go` |
| Medication administration without audit trail | No record of who administered what dose — regulatory violation | Every nurse medication action needs an immutable audit log entry with correlation ID, not just the existing TODO-flagged audit logging in `billing/service.go` |

---

## UX Pitfalls

| Pitfall | User Impact | Better Approach |
|---------|-------------|-----------------|
| Showing "Access Denied" with no context when OpenFGA denies | Nurses and providers think the system is broken, call IT helpdesk | Show role-appropriate error: "Your role does not have access to this action. Contact your administrator." with correlation ID |
| Consent flow with no progress indicator | Patients abandon ABHA linking because the async flow feels broken | Show "Waiting for consent from patient..." with polling indicator and timeout message after 5 minutes |
| Nurse vitals entry without physiological range validation | Nurses can accidentally enter impossible values (e.g., HR 999) that corrupt clinical records | Client-side and server-side range validation with soft warnings (unusual) and hard blocks (physiologically impossible) |
| Voice session ending silently when LiveKit room disconnects | Patients don't know what happened, try to reconnect repeatedly | Send data channel message before disconnect; client shows "Session ended — tap to start a new session" |
| ABDM status showing "Pending" with no estimated time | Hospital staff repeatedly check status, impeding workflow | Show ABDM consent status with "Usually resolved within 10-15 minutes" and a refresh button with exponential backoff |

---

## "Looks Done But Isn't" Checklist

- [ ] **OpenFGA enforce:** Shadow mode shows zero denies — but verify that shadow mode is actually connected to the real OpenFGA server, not still hitting the `!isConfigured` fallback (check `openfga.fallback` observability events)
- [ ] **OpenFGA tuples:** Tuples written for staging tenant — but verify every production tenant has tuples before flipping enforce; use a coverage assertion script
- [ ] **ABDM consent flow:** `RequestConsent` returns `ConsentStatusRequested` — but verify the callback URL is reachable from NIC infrastructure, not just from within the cluster
- [ ] **FHIR data push:** `HandleHIPDataRequest` returns `Status: "OK"` — but this is the stub; the actual data push to HIU's `dataPushUrl` with encrypted FHIR content is not implemented (`service.go:750-755`)
- [ ] **LiveKit production:** Voice sessions work in staging — but verify they use a region compliant with DPDP, and that the audio publish build tag (`livekit_audio`) is enabled in the production Docker image
- [ ] **Nurse clinical tools:** Nurse can save vitals — but verify the OpenFGA model allows `patient.edit_clinical` for nurse users specifically (nursing role maps to `provider` relation — is that intentional for all new nurse actions?)
- [ ] **Medication administration:** Nurse can submit medication record — but verify dose range validation, allergy checking, and audit logging are all in place before live patient use
- [ ] **ABDM callback signature:** Callbacks arriving without HMAC verification error — but check `EnableCallbackVerify` is `true` in production; sandbox ABDM may not enforce signatures

---

## Recovery Strategies

| Pitfall | Recovery Cost | Recovery Steps |
|---------|---------------|----------------|
| User lockout from enforce with incomplete tuples | HIGH — requires immediate rollback + tuple audit | Set `OPENFGA_ENFORCEMENT_MODE=shadow`, redeploy/reload config, audit missing tuples for affected tenants, write missing tuples, re-validate in shadow before re-flipping |
| Consent callbacks not arriving | MEDIUM — consents must be manually reconciled | Fix `ABDM_CALLBACK_BASE_URL`, trigger consent re-request for affected patients, reconcile any stuck `REQUESTED` consents via ABDM status API |
| FHIR data push failing ABDM certification | HIGH — blocks production go-live | Implement complete FHIR serialization and Curve25519 encryption; this is a 1-2 week implementation task with no shortcut |
| OpenFGA pod crash in enforce mode | HIGH — immediate outage | PDB prevents complete outage if 2 replicas; single-replica means rollback to shadow, fix pod, re-enforce |
| LiveKit audio not publishing (missing build tag) | MEDIUM — transcripts still work, no audio | Rebuild Docker image with `-tags livekit_audio` and `libopus-dev libsoxr-dev`, redeploy |
| Nurse action denied by OpenFGA model mismatch | MEDIUM — nurses locked out of specific action | Update `AuthorizationAction` type + `actionToTuple` + FGA model, redeploy web container |

---

## Pitfall-to-Phase Mapping

| Pitfall | Prevention Phase | Verification |
|---------|------------------|--------------|
| Incomplete tuple data lockout | OpenFGA enforce rollout — tuple population step | Preflight script verifying >0 tuples per tenant before mode flip |
| Shadow mode observability gap | OpenFGA enforce rollout — observability wave | Grafana dashboard shows `openfga.shadow_deny` events from real server |
| Nurse role not in OpenFGA model | Nurse tools phase — must include FGA model update | TypeScript type check on `AuthorizationAction` + nurse role unit test |
| ABDM callback URL not reachable | ABDM integration phase — infrastructure verification | Out-of-cluster HTTP POST to callback endpoint succeeds before consent implementation |
| FHIR data push stub | ABDM integration phase — FHIR implementation | ABDM sandbox HIU simulator receives and decrypts data successfully |
| LiveKit region and DPDP | LiveKit Cloud production phase — region selection | LiveKit Cloud dashboard shows sessions in India/AP region; or self-hosted on DOKS BLR1 |
| OpenFGA single-replica availability | OpenFGA enforce rollout phase — deployment | K8s manifest shows `replicas: 2` + PDB before mode flip |
| OpenFGA fail-closed on error | OpenFGA enforce rollout phase — circuit breaker | Chaos test: kill OpenFGA pod, verify app behavior is acceptable |
| Medication safety validation | Nurse tools phase — clinical validation | Dose range test cases: below minimum, above maximum, contraindicated allergy |
| ABDM callback signature bypass | ABDM integration phase | `EnableCallbackVerify: true` verified in production config; test with unsigned callback (must reject) |

---

## Sources

- Codebase: `apps/web/src/lib/auth/openfga.ts` — enforce/shadow mode semantics, tuple building, fail-closed behavior
- Codebase: `.planning/phases/02-openfga-enforce-rollout/02-ENFORCE-ROLLBACK-CHECKLIST.md` — rollout gates and rollback triggers
- Codebase: `.planning/phases/02-openfga-enforce-rollout/02-CONTEXT.md` — key risk findings, caller observability gap
- Codebase: `.planning/phases/02-openfga-enforce-rollout/02-RESEARCH.md` — shadow mode observation gap analysis
- Codebase: `services/backend/abdm/service.go` — stub at line 750, callback handling, signature verification
- Codebase: `services/backend/abdm/client.go` — hardcoded key material in PushHIPData, request signing
- Codebase: `services/backend/abdm/types.go` — FHIR types, KeyMaterial structure
- Codebase: `services/backend/agent/livekit_agent.go` — audio channel backpressure behavior
- Codebase: `.planning/codebase/CONCERNS.md` — known issues including OpenFGA not deployed, audit logging TODOs, LiveKit API keys needed
- Codebase: `apps/web/src/lib/auth/openfga.ts:98-110` — ROLE_TO_RELATION mapping including nursing→provider

---
*Pitfalls research for: Khanect Omni Health v2.17 — OpenFGA enforce, LiveKit production, ABDM integration, nurse tools*
*Researched: 2026-03-20*
