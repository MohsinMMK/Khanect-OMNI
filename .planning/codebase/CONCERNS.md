# Codebase Concerns

**Analysis Date:** 2026-03-14

## High-Priority Concerns

## 1. India-region data residency target is not fully closed

- The project still documents self-hosted Supabase on DOKS BLR1 as blocked on DigitalOcean credentials and operator time.
- Until that migration is complete, the strongest DPDP/data-locality story remains partially aspirational.

## 2. Deployment readiness is still blocked by external secrets

- Staging and production workflows exist, but documented secrets are still missing for full rollout.
- This means repo health and deployment health are not yet the same thing.

## 3. OpenFGA enforce rollout is not yet operationally complete

- The repo owns the model and lifecycle artifacts.
- The actual publish/sync/rehearsal path still depends on external operator execution.
- Authorization confidence therefore remains partly procedural rather than fully automated.

## Medium-Priority Concerns

## 4. Verification is environment-sensitive

Observed on 2026-03-14 while validating this repo:

- `pnpm nx run-many -t lint,typecheck,test,build --all` can fail in restricted environments with `spawn EPERM`
- Vite/esbuild-backed test startup can also hit child-process spawn restrictions
- web `typecheck` can fail when `.next/types` includes stale or missing generated files

Impact:

- "verification failed" is not always equivalent to "code is broken"
- local operator context matters more than the nominal command list suggests

## 5. `apps/web` remains a dense concentration point

- It contains UI, BFF routing, authorization integration, operational helpers, and cross-domain service modules.
- The structure is still organized, but the app can easily become the place where too many concerns accrete.

## 6. Shared contract package has limited runtime test depth

- `packages/api-client` is important to web/mobile consistency.
- It still lacks a real runtime test suite and relies mostly on build/typecheck plus downstream app coverage.

## 7. Documentation drift remains a recurring risk

- The repo has a lot of active guidance: `CLAUDE.md`, `.planning/*`, `docs/security/*`, `docs/reference/*`, and dated plan docs.
- Architecture moved meaningfully again with the voice-agent work, so the docs need deliberate maintenance to stay trustworthy.

## 8. Mobile dependency peer warnings exist

Recent install output surfaced peer warnings around:

- Expo metro runtime expectations
- `@nozbe/with-observables` and React 19 peer ranges
- `lucide-react-native`
- `nativewind` expecting Tailwind 3 peers

These warnings are not immediate blockers, but they represent compatibility pressure that should be watched during future mobile upgrades.

## 9. Voice subsystem complexity is rising quickly

`services/backend/agent/` now includes:

- voice sessions
- voice gateway handling
- audio codecs
- STT/TTS clients
- language detection
- circuit breaker logic

This is valuable progress, but it also means the agent service has become one of the most operationally complex parts of the backend. That increases the need for disciplined verification, observability, and rollout management.

## Lower-Priority but Persistent Concerns

## 10. Infra reality is split across repo IaC and operational docs

- Docker, k8s, and Terraform are in-repo.
- Hostinger/self-hosted runner operational state is documented in `CLAUDE.md`.
- Some important platform truth therefore lives in docs rather than declarative code.

## 11. CI green does not guarantee deploy green

- The project has become better at preflight and CI gating.
- It still has several external dependency points where automation stops short of full operational closure.

## What Improved Since the Previous Map

- Mobile React versions are now aligned at `19.2.4`
- `mobile-patient` has been brought in line with current React Native support package versions already used in `mobile-staff`
- the agent service now clearly contains phase 8-10 voice infrastructure files
- workflow inventory now includes `deploy-vercel.yaml`
- the codebase map itself has been refreshed to reflect current structure rather than the earlier March 11 snapshot
