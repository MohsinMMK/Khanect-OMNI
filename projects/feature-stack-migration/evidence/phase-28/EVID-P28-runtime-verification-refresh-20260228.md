# EVID-P28 Runtime Verification Refresh (2026-02-28)

## Command List
1. `bun run --filter @khanect/web typecheck`
2. `bun run --filter @khanect/web test:run`
3. `bun run --filter @khanect/web build`
4. `bun run --filter @khanect/mobile-patient typecheck`
5. `bun run --filter @khanect/mobile-staff typecheck`

## Outcomes

| Command | Outcome | Evidence Summary |
|---|---|---|
| `bun run --filter @khanect/web typecheck` | PASS | Exit code `0`; output: `@khanect/web typecheck: Exited with code 0`. |
| `bun run --filter @khanect/web test:run` | FAIL | Exit code `1`; Vitest summary: `Test Files 5 failed | 7 passed (12)` and `Tests 40 failed | 141 passed (181)`. |
| `bun run --filter @khanect/web build` | FAIL | Exit code `1`; Next.js build error reported both `src\\src\\middleware.ts` and `src\\src\\proxy.ts` detected. |
| `bun run --filter @khanect/mobile-patient typecheck` | PASS | Exit code `0`; output: `@khanect/mobile-patient typecheck: Exited with code 0`. |
| `bun run --filter @khanect/mobile-staff typecheck` | FAIL | Exit code `2`; TypeScript errors in `src/lib/__tests__/token-storage.test.ts` (missing `expect`/`it`/`describe`, `global.jest.Mock`). |

## Notable Errors
- `@khanect/web test:run`: `TypeError: Invalid URL: /test` and `TypeError: Invalid URL: /protected` in `src/lib/api/client.ts` path handling during tests.
- `@khanect/web test:run`: token queueing assertions failed in `src/__tests__/lib/auth/token-manager.test.ts`.
- `@khanect/web build`: Next.js reported both middleware and proxy files present and requested proxy-only configuration.
- `@khanect/mobile-staff typecheck`: repeated TS2304/TS2582/TS2694 errors in `src/lib/__tests__/token-storage.test.ts`.

## Disposition
- Overall runtime refresh outcome: FAIL (2 PASS, 3 FAIL).
- Evidence captured only; no remediation changes were applied in this refresh task.
