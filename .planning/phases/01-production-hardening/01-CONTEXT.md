# Phase 1 Context

## Phase

01 - Production Hardening

## Objective

Reduce avoidable production risk in the current live system before taking on blocked infrastructure work or broader product expansion.

## Why This Phase Comes First

- The live stack is already deployable and in use.
- The highest-risk gaps are not feature gaps; they are verification and operational-discipline gaps.
- Self-hosted Supabase is blocked on unavailable DigitalOcean access, so it should not dictate the next implementation cycle.

## Delivery Posture

- Prefer narrow, low-risk hardening changes over broad refactors.
- Preserve current runtime behavior unless the change is explicitly intended to improve safety or consistency.
- Favor test-first or verification-first work for queue behavior and workflow changes.
- Keep tenant isolation and auth defaults unchanged during this phase.

## In Scope

### 1. Job Queue Coverage

Target path:
- `services/backend/jobs/`

Intent:
- Add meaningful automated coverage for queue persistence and worker behavior.

Focus areas:
- enqueue behavior
- dequeue / claim behavior using current ordering rules
- complete transition
- failure and retry transition
- handler-missing path in worker dispatch

### 2. Root Workflow Standardization

Target path:
- `package.json`
- supporting scripts under `scripts/` if needed

Intent:
- Remove legacy Bun drift from root workflows where the repository standard is now `pnpm + Nx`.

Focus areas:
- `build`
- `typecheck`
- mobile dev entrypoints if safe to standardize now
- runtime verification commands that still call Bun

### 3. CI Warning Signal Improvement

Target path:
- `.github/workflows/ci.yaml`
- repo scripts and configs that generate recurring warning noise

Intent:
- Reduce or deliberately account for warning volume that makes real failures harder to see.

Focus areas:
- warnings caused by legacy package-manager mismatch
- warnings that should be fixed at source instead of normalized in CI
- warnings that remain acceptable but should be documented as known debt

### 4. Planning And Verification Sync

Target path:
- `.planning/*`

Intent:
- Keep planning status aligned with what is actually implemented and verified.

## Explicitly Out Of Scope

- Self-hosted Supabase rollout or DigitalOcean provisioning
- New product features
- Major frontend redesign work
- OpenFGA `enforce` cutover itself

Note:
- OpenFGA remains relevant context, but the actual rollout belongs to Phase 2. Phase 1 should not accidentally hard-switch authorization behavior.

## Relevant Code Paths

### Queue and Backend

- `services/backend/jobs/service.go`
- `services/backend/jobs/repository.go`
- `services/backend/jobs/worker.go`
- `services/backend/jobs/types.go`
- `services/backend/jobs/migrations/001_jobs_tables.up.sql`

### Workflow And Tooling

- `package.json`
- `.github/workflows/ci.yaml`
- `scripts/run-web-command.mjs`
- `scripts/run-go-command.mjs`

### Adjacent Auth Context

- `apps/web/src/lib/auth/openfga.ts`
- `apps/web/src/lib/auth/openfga.test.ts`
- `CLAUDE.md`
- `README.md`

## Constraints

- No DigitalOcean access is available.
- Supabase Cloud remains the active production dependency.
- CI currently uses `pnpm install --frozen-lockfile` and `pnpm nx run-many ... --exclude=backend` for TypeScript targets.
- OpenFGA defaults must remain safe; rollout assumptions must not be silently changed.

## Planning Assumptions

- The most valuable first plan is queue test coverage because `services/backend/jobs/` currently has no tests.
- Root workflow cleanup should align with the repo-standard `pnpm + Nx` model without forcing a large developer-experience rewrite.
- CI warning cleanup should prioritize signal quality, not cosmetic log perfection.
- Any OpenFGA work in this phase is documentation or boundary-setting only.

## Risks To Watch

- Queue tests may need seams or fakes around database behavior that are not currently exposed.
- Root script cleanup may affect developer workflows if mobile commands are tightly coupled to Bun-specific expectations.
- CI warning reduction can sprawl into unrelated cleanup unless it stays bounded to high-noise items.

## Recommended Plan Split

### Plan 01-1

Objective:
- Add automated coverage for `services/backend/jobs/` and prove core queue transitions.

### Plan 01-2

Objective:
- Standardize root scripts on `pnpm + Nx` where practical and remove the most misleading workflow drift.

### Plan 01-3

Objective:
- Reduce or document high-noise CI warnings and finish the planning/verification sync for Phase 1.

## Verification Expectations

- `go test ./...` passes with added jobs coverage
- affected repo commands still work from the root
- CI intent is clearer after workflow and script cleanup
- planning artifacts reflect the real outcome of the phase

## Next Step

`/gsd:plan-phase 1`
