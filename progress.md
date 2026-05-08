# Progress

## Status
In Progress

## Tasks
- [x] Wave 1A — Shared Push Permissions + Refactor

## Files Changed
- `packages/shared/src/push/permissions.ts` (new)
- `packages/shared/src/push/index.ts` (new)
- `packages/shared/src/index.ts` (export push)
- `packages/shared/package.json` (add `expo-notifications` dep + `./push` export)
- `apps/mobile-patient/src/lib/pushPermissions.ts` (re-export from shared)
- `apps/mobile-patient/src/lib/push.ts` (import from shared)
- `apps/mobile-patient/src/lib/pushPermissions.test.ts` (cast mocks to expo-notifications type)
- `apps/mobile-staff/src/lib/push.ts` (remove inline helper, import from shared)

## Notes
- All three packages pass `tsc --noEmit` after building `packages/shared`.
- `packages/shared` dist rebuilt to include new `push` subpath exports used by mobile app tsconfig path mappings.
