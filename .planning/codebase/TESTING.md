# Testing and Verification

**Analysis Date:** 2026-03-14

## Test Layers

## 1. Web Unit / Integration Tests

- Runner: Vitest
- Config: root `vitest.config.ts` and `apps/web/vitest.config.ts`
- Test count currently visible in the repo: **39 web test files**
- Libraries: `@testing-library/react`, `@testing-library/jest-dom`, jsdom

Representative coverage areas:

- dashboard UI and control-tower behavior
- settings and theme hooks
- fulfillment board logic
- statistics state
- auth/token/openfga helpers
- schedule authorization/mapping
- security and routing integration tests
- icon/design-system regression guards

## 2. Web E2E

- Tool: Playwright
- Config: `apps/web/playwright.config.ts`
- Coverage focus: auth, navigation, and critical-path flows

## 3. Mobile Tests

### `apps/mobile-patient`

Current coverage is focused and lightweight:

- sync worker replay
- reconciliation telemetry

### `apps/mobile-staff`

Current coverage includes:

- token storage
- sync worker behavior
- replay logic
- reconciliation telemetry

## 4. Shared Package Tests

`packages/shared` currently carries utility-level tests around:

- validators
- env loading
- web command env handling
- release readiness logic

## 5. API Client Package

`packages/api-client` currently has:

- `typecheck`
- `build`
- no real runtime unit suite yet

This remains a real testing gap because the package is an important cross-runtime contract boundary.

## 6. Backend Go Tests

- Runner: standard `go test ./...`
- Current repository inventory: **37 Go test files** across backend services
- Includes both domain services and integration coverage under `services/backend/test/integration`

Representative backend coverage areas:

- auth and tenant security
- appointments
- patients
- billing
- inventory
- jobs
- reports
- ABDM
- Redis/security helpers

## 7. Agent Service Tests

`services/backend/agent/` now has broader coverage than the earlier codebase map reflected.

Current covered areas include:

- API compatibility surface
- booking flows
- confirmations
- Genkit/provider routing
- notification queueing
- query logic
- STT/TTS clients
- circuit breakers
- language detection
- context management
- voice gateway
- voice sessions
- audio encoding
- tools, triage, safety, and types

## Primary Verification Commands

### Intended global gate

```bash
pnpm nx run-many -t lint,typecheck,test,build --all
```

### Web-focused gate

```bash
pnpm --filter @khanect/web run lint
pnpm --filter @khanect/web exec next typegen
pnpm --filter @khanect/web run typecheck
pnpm --filter @khanect/web exec vitest run
pnpm --filter @khanect/web run build
```

### Mobile

```bash
pnpm --filter @khanect/mobile-patient run typecheck
pnpm --filter @khanect/mobile-patient run test:run
pnpm --filter @khanect/mobile-staff run typecheck
pnpm --filter @khanect/mobile-staff run test:run
```

### Backend

```bash
cd services/backend && go test ./...
```

### Release readiness

```bash
pnpm run preflight:release
pnpm run preflight:release:strict
```

## Current Verification Caveats

These are important because they affect how "green" should be interpreted:

- In restricted/sandboxed environments, Nx and some Vite/esbuild-backed commands can fail with `spawn EPERM` before evaluating code quality.
- Web `typecheck` depends on generated `.next/types` state. If those files are stale or missing, `tsc --noEmit` fails until `next typegen` has regenerated them.
- Some deployment workflows are CI-gated but deployment-blocked by missing secrets rather than code failures.

## Completion Standard

Work should be considered complete only when:

1. Relevant local verification passes for the touched area.
2. Generated artifacts required by the toolchain are in a valid state.
3. CI workflows align with local results.
4. Docs and planning artifacts reflect the implementation that was actually verified.
