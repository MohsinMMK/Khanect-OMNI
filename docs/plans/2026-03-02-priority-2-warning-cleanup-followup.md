# Priority 2 Warning Cleanup Follow-up

Date: 2026-03-02
Owner: Engineering
Status: open
Related closeout: [`docs/plans/2026-03-01-priority-2-release-notes.md`](/D:/Khanect OMNI/docs/plans/2026-03-01-priority-2-release-notes.md)

## Purpose

Track non-blocking warnings observed during Priority 2 strict gate validation so they can be reduced without blocking release.

## Warning Buckets

1. `web:lint` warning set (non-fatal lint warnings).
2. Web/mobile build/runtime warning output during Nx `build` targets.
3. AI compile/log warning output surfaced during validation runs.

## Repro Commands

1. `npx pnpm@10.6.2 nx run web:lint`
2. `npx pnpm@10.6.2 nx run web:build`
3. `npx pnpm@10.6.2 nx run mobile-staff:build`
4. `npx pnpm@10.6.2 nx run mobile-patient:build`
5. `npx pnpm@10.6.2 nx run ai:test`
6. `npx pnpm@10.6.2 nx run-many -t lint,typecheck,test,build --all`

## Exit Criteria

1. Warning inventory documented with source file and category.
2. High-noise warnings either fixed or explicitly waived with rationale.
3. Strict gate remains green after each cleanup batch.
4. Remaining warnings are intentionally accepted and tracked with owner/date.
