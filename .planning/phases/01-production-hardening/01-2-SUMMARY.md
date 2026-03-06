# Plan 01-2 Summary

## Objective

Standardize root workflows on the repo's `pnpm + Nx` model and remove the main Bun-era drift.

## Outcome

Completed.

The primary root scripts now reflect how the repository already runs in CI and local development.

## What Changed

- Replaced Bun-based mobile dev entry points with Nx targets:
  - `dev:mobile-patient`
  - `dev:mobile-staff`
- Replaced workspace-wide Bun commands with Nx `run-many` for:
  - `build`
  - `typecheck`
- Replaced Bun-only preflight chaining with direct `node` script execution for:
  - `build:web:deploy`
  - `verify:runtime`

## Verification

- `pnpm run verify:runtime` passed.
- `pnpm run dev:mobile-patient -- --help` exited successfully.
- `pnpm run dev:mobile-staff -- --help` exited successfully.
- `pnpm run typecheck` passed.
- `pnpm run build -- --help` resolved to the expected Nx `run-many` command path.

## Files

- `package.json`
