---
phase: 34
reviewers: [gemini, codex]
reviewed_at: 2026-03-29T03:00:00+05:30
plans_reviewed: [
  34-PLAN-01-docker.md,
  34-PLAN-02-k8s-base.md,
  34-PLAN-03-k8s-overlays.md,
  34-PLAN-04-health-endpoint.md,
  34-PLAN-05-cicd.md,
  34-PLAN-06-validation.md
]
---

# Cross-AI Plan Review — Phase 34

## Gemini Review

### Summary

The proposed implementation plans for Phase 34 provide a solid, standards-aligned foundation for containerizing and deploying the migrated TanStack Start (`web-vite`) application to Kubernetes. The explicit focus on runtime environment variable injection and non-root security contexts demonstrates strong adherence to DPDP compliance and security best practices. However, the direct cutover strategy (replacing the Next.js app immediately at `omni.khanect.com`) introduces substantial availability risks that are not fully mitigated by the current readiness checks and deployment workflows.

### Strengths

*   **Security & DPDP Compliance:** The strict avoidance of build-time environment variables ensures that sensitive configuration and region-specific routing data are not baked into the Docker image, preserving tenant isolation and data residency rules.
*   **Container Security:** Running the container with a non-root user in the Kubernetes Security Context is a critical best practice that is well-represented in the base manifests.
*   **Explicit Health Probes:** Splitting the health checks into liveness (`/api/health`) and readiness (`/api/ready`) prevents Kubernetes from prematurely routing traffic to uninitialized pods.
*   **Environment Segregation:** Using Kustomize-style overlays (Plan 03) ensures parity between Staging and Production infrastructure while allowing safe injection of environment-specific ConfigMaps.

### Concerns

*   **HIGH: Direct Cutover Risk.** Executing a direct cutover (D-08) for a complete web framework migration (Next.js to TanStack Start) is highly risky. Even with staging validation, production traffic patterns and SSR loads often reveal unforeseen issues. A hard switch could result in significant downtime for hospital staff and patients.
*   **HIGH: Shallow Readiness Checks.** Plan 04 indicates `/api/ready` only validates the *presence* of environment variables (`SUPABASE_URL`, `SUPABASE_ANON_KEY`). It does not verify actual connectivity to Supabase, the core backend, or Redis. A pod could be marked "ready" while completely unable to communicate with the database.
*   **MEDIUM: Node.js Memory Management.** Plan 02 sets a 1Gi memory limit. If the Docker container does not pass `NODE_OPTIONS="--max-old-space-size=..."` (e.g., ~75-80% of the container limit), the V8 engine may attempt to use more memory than Kubernetes allows, resulting in sudden `OOMKilled` pod terminations under heavy SSR load.
*   **MEDIUM: Secrets Management in CI/CD.** Plan 05 mentions an "Environment sync workflow for runtime vars". Injecting Kubernetes Secrets directly from a CI/CD pipeline (e.g., GitHub Actions) risks exposing credentials in logs or CI state.
*   **LOW: Dockerfile Monorepo Bloat.** Plan 01 uses a `pnpm` workspace multi-stage build. If it simply copies the whole monorepo, the build context and final image size could be excessively large.

### Suggestions

*   **Implement Traffic Splitting (Canary/Blue-Green):** Modify Plan 02/03 and Plan 06 to utilize your Ingress controller (e.g., NGINX Ingress annotations) to route a small percentage of traffic (e.g., 5-10%) to `web-vite` while keeping Next.js as the primary backend, scaling up as confidence grows.
*   **Deepen Readiness Probes:** Update Plan 04 so that `/api/ready` performs a lightweight, non-blocking ping to the Supabase REST endpoint and the internal backend service. This ensures the pod only receives traffic if the network egress is fully functional.
*   **Optimize Node.js Memory & Build:** Update Plan 01 to include `ENV NODE_OPTIONS="--max-old-space-size=768"` in the final Docker image runner stage. Furthermore, utilize `pnpm deploy --filter=web-vite` in the builder stage to extract a minimal, isolated production footprint.
*   **Adopt GitOps for Secrets:** Instead of syncing secrets via CI/CD (Plan 05), consider deploying an External Secrets Operator in the DOKS cluster to securely pull runtime variables from a dedicated secret manager directly into Kubernetes.

### Risk Assessment

**Risk Level: MEDIUM**

The foundational architecture (Nitro SSR, standard K8s primitives, strict runtime configurations) is sound and adheres well to the project's strict DPDP compliance needs. However, the combination of a "big bang" direct cutover and shallow readiness probes creates a moderate risk of production downtime during the deployment window. Implementing a safer rollout strategy (canary/traffic-splitting) and deeper health checks would lower this risk to LOW.

---

## Codex Review

### Summary

The phase is directionally sound: it covers the minimum production deployment surfaces for a TanStack Start SSR app on DOKS BLR1 and it respects the major architectural decisions around Vinxi/Nitro, runtime Kubernetes configuration, staging-first validation, and direct cutover. The main issue is that the plans currently read as infrastructure-complete but rollout-incomplete. For a same-domain replacement of the existing Next.js app, the biggest risks are not Docker or manifests themselves; they are runtime env behavior under Vite, auth/session compatibility, safe traffic switching, operational observability, and having a rollback path that is truly atomic and fast.

### Strengths

- The plan is split into sensible layers: image build, base manifests, overlays, app health, CI/CD, then validation/cutover.
- Staging validation is explicitly required before production, which is the right control for a framework migration.
- Runtime-only environment injection is the correct default for compliance and operational flexibility.
- Reusing the existing BLR1 DOKS cluster reduces migration scope and avoids unnecessary infra drift.
- Non-root security context and separate staging/production overlays are good baseline platform hygiene.
- Health endpoints are planned explicitly rather than relying on container start success alone.
- CI/CD is treated as a first-class part of the phase instead of an afterthought.

### Concerns

- **HIGH**: "All env vars runtime-injected" is not automatically true for Vite/TanStack Start. Any browser-exposed configuration can easily fall back to build-time bundling unless the app has an explicit server-to-client runtime config strategy.
- **HIGH**: Direct cutover to `omni.khanect.com` is underspecified. If the old Next.js service is replaced destructively instead of kept hot behind a reversible ingress/service switch, rollback will be slower and riskier than the phase goal allows.
- **HIGH**: Readiness based only on `SUPABASE_URL` and `SUPABASE_ANON_KEY` presence is too weak for production admission. It proves config exists, not that the process booted correctly, auth is wired correctly, or critical downstream calls will succeed.
- **HIGH**: Auth/session compatibility is not called out. Same-domain replacement can break cookies, callback URLs, CSRF/session semantics, and server-side auth flows even when APIs still work.
- **HIGH**: The coexistence constraint is not fully addressed. If the migrated frontend needs new API behavior, route handling, or cookie semantics, the rollout must guarantee compatibility with the current production backend during the switch window.
- **MEDIUM**: SSR on Kubernetes needs rollout controls beyond a basic Deployment: graceful shutdown, rolling update settings, and protection against dropping in-flight requests are not mentioned.
- **MEDIUM**: Fixed resource requests/limits are arbitrary unless backed by load testing or at least concurrency assumptions. SSR memory pressure can spike differently from static Next.js pages.
- **MEDIUM**: Observability is missing from the plan. There is no explicit logging, metrics, error-rate monitoring, latency SLO, or alerting gate for staging or production.
- **MEDIUM**: The Docker choice of Node 20 Alpine may be fine, but it is a common failure point when native dependencies or libc assumptions appear in SSR stacks.
- **MEDIUM**: Secret/config sync workflow could leak values through CI logs or misclassify secrets into ConfigMaps unless the handling model is explicitly defined.
- **LOW**: Ingress plan does not mention timeouts, body size, websocket/streaming behavior, or caching headers, all of which can matter for SSR and auth flows.
- **LOW**: Rollback/disaster recovery is named, but not clearly tied to exact artifacts to restore: previous image digest, previous ingress backend, previous secret set, and post-cutover validation window.

### Suggestions

- Add an explicit **runtime config design** for TanStack Start: server-only env stays in pod env, client-safe config is serialized from the server at request time or fetched from a runtime endpoint. Do not rely on `import.meta.env` for values that must remain mutable after build.
- Make cutover **blue/green at the ingress/service layer**, even if the business decision is "direct cutover." Keep the current Next.js deployment live and switch traffic atomically, with a one-command revert path.
- Expand readiness into three checks: process boot succeeded, required config is present, and critical dependency probes run with short timeouts and clear degraded behavior.
- Add a dedicated **auth compatibility checklist**: cookie names/domains/flags, callback URLs, redirect flows, middleware expectations, SSR session hydration, logout behavior, and cross-subdomain handling.
- Define **dependency order** explicitly: health routes before probes, container build before manifests, overlays before deploy workflows, staging deploy before production workflow enablement, cutover only after staging signoff and rollback rehearsal.
- Add rollout safety settings: `maxUnavailable=0`, `maxSurge=1`, `terminationGracePeriodSeconds`, `preStop`, and a PodDisruptionBudget.
- Add **performance validation** before production: measure cold start, median/p95 SSR latency, memory per pod, and pod concurrency under expected hospital traffic.
- Preserve and document **rollback artifacts**: last known-good image digest, old service/backend target, previous secret/config version, and exact ingress patch/restore commands.
- Add **observability gates** to staging and production: structured logs, request IDs, 5xx rate, p95 latency, restart count, readiness failures, and alert thresholds during cutover.
- Verify **data residency and secret handling** operationally: ensure logs, traces, error payloads, and deployment artifacts do not export patient data or secrets outside the approved environment.
- Consider using a glibc-based Node image if the app or dependencies show any native-module instability on Alpine.

### Risk Assessment

**Overall risk: HIGH**

The infrastructure shape is reasonable, but the current plans are not yet specific enough for a safe same-domain production replacement of the existing Next.js app. The highest risks are runtime env correctness under Vite, auth/session regression, and rollback mechanics during direct cutover. If those are made explicit and the rollout is converted into an ingress-level blue/green switch with real observability and rollback rehearsal, the phase risk could drop to **MEDIUM**.

---

## Consensus Summary

Both reviewers independently identified several critical gaps in the Phase 34 plans.

### Agreed Strengths

- ✅ DPDP-compliant runtime environment injection
- ✅ Non-root security context in containers
- ✅ Separate liveness/readiness health probes
- ✅ Staging-first validation approach
- ✅ Layered plan structure (docker → k8s → CI/CD → validation)

### Agreed Concerns (Priority Order)

| Priority | Concern | Reviewers |
|----------|---------|-----------|
| P0 | Direct cutover risk — "big bang" deployment could cause downtime | Gemini, Codex |
| P0 | Shallow readiness checks — env var presence ≠ connectivity | Gemini, Codex |
| P0 | Runtime config for browser — Vite may bundle env at build time | Codex |
| P0 | Auth/session compatibility not addressed | Codex |
| P1 | Memory limits without NODE_OPTIONS tuning | Gemini |
| P1 | Missing observability/monitoring gates | Codex |
| P1 | Rollback procedure underspecified | Gemini, Codex |
| P2 | Secrets handling in CI/CD could leak | Gemini |
| P2 | Node 20 Alpine may have native module issues | Codex |

### Divergent Views

- **Gemini** suggests canary/traffic-splitting (5-10% traffic shift)
- **Codex** suggests blue/green at ingress/service layer with hot standby
- Both approaches are valid; blue/green is simpler for same-domain cutover

### Recommended Actions Before Execution

1. **Address P0 concerns:**
   - Add runtime config API endpoint for client-side env vars
   - Deepen readiness probe to check Supabase connectivity
   - Design blue/green ingress cutover (even if atomic)
   - Add auth/session compatibility validation task

2. **Address P1 concerns:**
   - Add NODE_OPTIONS memory tuning to Dockerfile
   - Add observability gates (logging, metrics, alerts)
   - Document exact rollback commands and artifacts

3. **Risk reassessment:** After addressing P0 items, risk should drop from HIGH to MEDIUM.

---

*Review conducted by: Gemini CLI, Codex CLI*  
*Claude CLI unavailable during review*  
*Date: 2026-03-29*
