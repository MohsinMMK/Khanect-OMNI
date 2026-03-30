# Mobile Surface Inventory

This section records the current role, evidence tier, status, reason, and verification command for patient and staff mobile surfaces plus the wrappers and adapters they depend on. Mobile cleanup should optimize toward one supported contract, not remove active Expo entrypoints or shared shells blindly.

| Path or Group | Current Role | Evidence Tier | Status | Reason / Dependency | Verification |
|---------------|--------------|---------------|--------|---------------------|--------------|
| `apps/mobile-patient` | Patient Expo app runtime | `build-backed` | `supported` | Root dev script, Expo Router entrypoint, and active package manifest keep the patient app on the shipped mobile path | `pnpm --filter @khanect/mobile-patient run typecheck` |
| `apps/mobile-staff` | Staff Expo app runtime | `build-backed` | `supported` | Root dev script, Expo Router entrypoint, and active package manifest keep the staff app on the shipped mobile path | `pnpm --filter @khanect/mobile-staff run typecheck` |
| `packages/shared` mobile UI and navigation contracts | Shared shells, tokens, states, and deep-link/navigation helpers used by both apps | `build-backed` | `keep` | Phase 35 and Phase 36 made these contracts the shared source of truth for mobile, so removal without replacement would regress both apps at once | `pnpm --filter @khanect/shared run build` |
| ~~`apps/mobile-patient` `lucide-react-native` usage~~ | ~~Older icon surface~~ | ~~`build-backed`~~ | **removed** | Removed in Phase 40-01 - migrated 12 files to phosphor-react-native | `rg -n "lucide-react-native" apps/mobile-patient/src` (no results) |
| ~~`apps/mobile-patient/src/lib/trpc/client.ts` and `apps/mobile-staff/src/lib/trpc/client.ts` legacy API fallback~~ | ~~Legacy `EXPO_PUBLIC_API_URL` fallback~~ | ~~`build-backed`~~ | **removed** | Removed in Phase 40-03 - tRPC clients now use only `EXPO_PUBLIC_TRPC_URL` | `rg -n "EXPO_PUBLIC_API_URL" apps/mobile-patient/src/lib/trpc apps/mobile-staff/src/lib/trpc` (no results) |
| ~~Patient placeholder surfaces (`voice-history`)~~ | ~~Placeholder screen~~ | ~~`candidate-only`~~ | **removed** | Removed in Phase 40-02 - voice-history.tsx deleted (no backend API existed) | `test ! -f apps/mobile-patient/src/app/voice-history.tsx` |
| Mobile runtime adapters in `src/lib/data-layer/runtime.ts` | Per-app data-layer bindings for patient and staff runtimes | `build-backed` | `keep` | Both apps still import app-local runtime adapters on the supported path, so cleanup should simplify around them rather than delete them blindly | `rg -n "createMobileRuntime|DataLayerRuntime" apps/mobile-patient/src/lib/data-layer/runtime.ts apps/mobile-staff/src/lib/data-layer/runtime.ts` |

## Section Highlights

- Both Expo apps are active supported surfaces and are not dead-code candidates at package level.
- ✅ Phase 40 completed all mobile simplification targets:
  - Icon library standardized on phosphor-react-native (lucide-react-native removed)
  - Placeholder voice-history screen removed
  - Legacy API fallback wiring removed from tRPC clients
  - Clean separation established: tRPC uses TRPC_URL, REST uses API_URL
- See [40-SUMMARY.md](../../phases/40-mobile-surface-cleanup/40-SUMMARY.md) for complete details.
