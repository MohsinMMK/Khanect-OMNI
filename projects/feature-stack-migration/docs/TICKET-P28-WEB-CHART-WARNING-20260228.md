# Ticket: Web Build Chart Size Warning Follow-up

**Ticket ID:** P28-WEB-CHART-WARNING-20260228  
**Date:** 2026-02-28  
**Status:** Open (Non-blocking)

## Problem
`bun run --filter @khanect/web build` completes successfully but emits a non-fatal warning during static generation:

- `The width(-1) and height(-1) of chart should be greater than 0`

## Observed Context
- Build command exits 0.
- Warning appears during static page generation window (`12/51` to `25/51` pages).
- Build output does not include file/component stack trace.

## Attempted Mitigation
- Tried adding `minWidth`/`minHeight` to `ResponsiveContainer` usages.
- Warning persisted; patch was reverted to avoid no-effect noise.

## Impact
- No current build failure.
- Potential latent layout/SSR sizing issue in one or more chart containers.

## Acceptance Criteria
1. Identify offending chart component(s) producing warning in build.
2. Apply minimal fix that removes warning without visual regression.
3. Confirm clean `bun run --filter @khanect/web build` output (no chart size warning).
4. Publish follow-up evidence note with before/after proof.

## Next Actions
1. Add targeted instrumentation or temporary narrowing to locate source component.
2. Patch identified component(s).
3. Re-run build and attach output evidence.
