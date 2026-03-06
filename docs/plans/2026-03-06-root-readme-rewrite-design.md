# Root README Rewrite Design

**Date:** 2026-03-06

## Goal

Replace the legacy product-oriented root README with a repo-oriented entry point that reflects the current Khanect Omni Health codebase, commands, and documentation map.

## Scope

- Rewrite `README.md` at the repo root.
- Leave `CLAUDE.md` unchanged.
- Keep the README focused on engineers and AI assistants working in the repository.

## Decisions

1. The root README will describe the repository as it exists today, not as a marketing artifact.
2. The README will point readers to `CLAUDE.md`, `docs/reference/`, `.planning/codebase/`, `docs/auth/`, and `docs/security/`.
3. Command examples will follow the current preferred workflow: `pnpm + Nx` for TypeScript targets and `go` / `encore` for the backend.
4. Known caveats that materially affect contributors will be called out explicitly, including the lingering legacy Bun scripts in the root package and the shared test environment caveat.

## Target Structure

- Overview
- Architecture summary
- Apps and services
- Getting started
- Verification commands
- Documentation map
- Repository structure
- Current caveats
- License

## Non-Goals

- No changes to `CLAUDE.md`
- No product marketing rewrite
- No environment secret templates that risk drifting out of date
