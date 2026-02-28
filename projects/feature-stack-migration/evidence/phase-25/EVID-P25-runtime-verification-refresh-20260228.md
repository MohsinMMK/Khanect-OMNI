# EVID-P25 Runtime Verification Refresh (2026-02-28)

**Phase:** 25  
**Date:** 2026-02-28  
**Executed From:** `D:\Khanect OMNI`

## Command List
1. `bun run --filter @khanect/web typecheck`
2. `bun run --filter @khanect/web test:run`
3. `bun run --filter @khanect/web build`
4. `bun run --filter @khanect/mobile-patient typecheck`
5. `bun run --filter @khanect/mobile-staff typecheck`

## Outcomes
| Command | Outcome | Short Output Summary | Notable Errors |
|---------|---------|----------------------|----------------|
| `bun run --filter @khanect/web typecheck` | PASS | `@khanect/web typecheck: Exited with code 0` | None observed |
| `bun run --filter @khanect/web test:run` | FAIL | Vitest exited with code 1; summary reported `5 failed` test files and `40 failed` tests. | Repeated `TypeError: Invalid URL: /...` in `src/__tests__/lib/api/client.test.ts` via `src/lib/api/client.ts:83`; token manager queue assertions failed in `src/__tests__/lib/auth/token-manager.test.ts`. |
| `bun run --filter @khanect/web build` | FAIL | Next.js build exited with code 1. | `Error: Both middleware file "./src\\src\\middleware.ts" and proxy file "./src\\src\\proxy.ts" are detected. Please use "./src\\src\\proxy.ts" only.` |
| `bun run --filter @khanect/mobile-patient typecheck` | PASS | `@khanect/mobile-patient typecheck: Exited with code 0` | None observed |
| `bun run --filter @khanect/mobile-staff typecheck` | FAIL | TypeScript exited with code 2. | Large set of test typing errors in `src/lib/__tests__/*` including `TS2708 Cannot use namespace 'jest' as a value`, `TS2582 Cannot find name 'describe'/'it'`, and missing Jest mock typings. |

## Disposition
- Runtime refresh completed with mixed results: `2 PASS`, `3 FAIL`, `0 BLOCKED`.
- Evidence recorded; failed commands remain open for follow-up before claiming all runtime gates are passing.
