# Mobile Surface Inventory

This section records the current role, evidence tier, status, reason, and verification command for patient and staff mobile surfaces plus the wrappers and adapters they depend on. Mobile cleanup should optimize toward one supported contract, not remove active Expo entrypoints or shared shells blindly.

| Path or Group | Current Role | Evidence Tier | Status | Reason / Dependency | Verification |
|---------------|--------------|---------------|--------|---------------------|--------------|
| `apps/mobile-patient` | Patient Expo app runtime | `build-backed` | `supported` | Root dev script, Expo Router entrypoint, and active package manifest keep the patient app on the shipped mobile path | `pnpm --filter @khanect/mobile-patient run typecheck` |
| `apps/mobile-staff` | Staff Expo app runtime | `build-backed` | `supported` | Root dev script, Expo Router entrypoint, and active package manifest keep the staff app on the shipped mobile path | `pnpm --filter @khanect/mobile-staff run typecheck` |
| `packages/shared` mobile UI and navigation contracts | Shared shells, tokens, states, and deep-link/navigation helpers used by both apps | `build-backed` | `keep` | Phase 35 and Phase 36 made these contracts the shared source of truth for mobile, so removal without replacement would regress both apps at once | `pnpm --filter @khanect/shared run build` |
| `apps/mobile-patient` `lucide-react-native` usage | Older icon surface still present on patient screens | `build-backed` | `candidate` | Phase 35 and Phase 36 standardized Phosphor on mobile, but patient screens still import Lucide heavily; this is a strong simplification candidate for Phase 40 | `rg -n "lucide-react-native" apps/mobile-patient/src` |
| `apps/mobile-patient/src/lib/trpc/client.ts` and `apps/mobile-staff/src/lib/trpc/client.ts` legacy API fallback | Legacy `EXPO_PUBLIC_API_URL` normalization to `/api/v1/mobile` | `build-backed` | `review` | The fallback may still be needed for older mobile runtime configs, so it should be proven unused before removal | `rg -n "legacyMobileApiUrl|EXPO_PUBLIC_API_URL" apps/mobile-patient/src apps/mobile-staff/src` |
| Patient placeholder surfaces (`voice-history`, care AI placeholder, unread-count placeholder, emergency TODO) | Incomplete patient-only mobile paths | `candidate-only` | `review` | These look like simplification or completion targets, but they may still represent intended roadmap placeholders rather than dead code | `rg -n "TODO|Placeholder|placeholder" apps/mobile-patient/src/app apps/mobile-patient/src/components` |
| Mobile runtime adapters in `src/lib/data-layer/runtime.ts` | Per-app data-layer bindings for patient and staff runtimes | `build-backed` | `keep` | Both apps still import app-local runtime adapters on the supported path, so cleanup should simplify around them rather than delete them blindly | `rg -n "createMobileRuntime|DataLayerRuntime" apps/mobile-patient/src/lib/data-layer/runtime.ts apps/mobile-staff/src/lib/data-layer/runtime.ts` |

## Section Highlights

- Both Expo apps are active supported surfaces and are not dead-code candidates at package level.
- The patient app still carries the highest-signal simplification candidate: mixed `lucide-react-native` icon usage despite the Phosphor standard.
- Legacy API URL fallback and placeholder patient flows need targeted proof before deletion.
