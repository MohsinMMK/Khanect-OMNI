# Graphify Hotspot Analysis

## Supergraph

- nodes: 16975
- edges: 57255
- non-containment edges: 28892

## Largest batches by nodes
- `backend-inpatient` — 3482 nodes, 6972 edges
- `backend-agent` — 1324 nodes, 2843 edges
- `planning-phases` — 1189 nodes, 1134 edges
- `web-app-misc` — 1139 nodes, 1153 edges
- `packages-data-layer-src` — 824 nodes, 1649 edges
- `mobile-patient-src` — 744 nodes, 1738 edges
- `mobile-staff-src` — 604 nodes, 1316 edges
- `packages-ui-src` — 491 nodes, 952 edges
- `backend-abdm` — 407 nodes, 847 edges
- `docs` — 383 nodes, 369 edges
- `backend-auth` — 359 nodes, 777 edges
- `backend-mobile` — 355 nodes, 687 edges
- `components-patient` — 293 nodes, 425 edges
- `packages-api-client-src` — 270 nodes, 309 edges
- `backend-billing` — 268 nodes, 545 edges

## Densest batches (edges/node)
- `backend-rbac` — 2.81 edges/node (188 nodes, 529 edges)
- `backend-tenant` — 2.50 edges/node (84 nodes, 210 edges)
- `mobile-patient-src` — 2.34 edges/node (744 nodes, 1738 edges)
- `backend-appointments` — 2.31 edges/node (167 nodes, 385 edges)
- `backend-auditlog` — 2.28 edges/node (47 nodes, 107 edges)
- `backend-security` — 2.26 edges/node (133 nodes, 301 edges)
- `components-landing` — 2.21 edges/node (68 nodes, 150 edges)
- `backend-test` — 2.20 edges/node (64 nodes, 141 edges)
- `mobile-staff-src` — 2.18 edges/node (604 nodes, 1316 edges)
- `backend-auth` — 2.16 edges/node (359 nodes, 777 edges)
- `backend-agent` — 2.15 edges/node (1324 nodes, 2843 edges)
- `backend-observability` — 2.13 edges/node (152 nodes, 324 edges)
- `backend-fulfillment` — 2.12 edges/node (115 nodes, 244 edges)
- `backend-patients` — 2.10 edges/node (115 nodes, 242 edges)
- `backend-abdm` — 2.08 edges/node (407 nodes, 847 edges)

## Top real-degree nodes
- `Context` — degree 663 — `encore.gen.go`
- `requireTenant()` — degree 625 — `service.go`
- `getRole()` — degree 508 — `service.go`
- `cn()` — degree 307 — `src/lib/utils.ts`
- `initService()` — degree 169 — `service.go`
- `types.ts` — degree 169 — `src/runtime/types.ts`
- `Service` — degree 164 — `service.go`
- `Context` — degree 154 — `service.go`
- `T` — degree 151 — `service_test.go`
- `DataLayerRuntime` — degree 137 — `src/runtime/types.ts`
- `index.ts` — degree 132 — `src/index.ts`
- `testContext()` — degree 111 — `service_test.go`
- `index.ts` — degree 85 — `index.ts`
- `getUserID()` — degree 65 — `service.go`
- `api.ts` — degree 62 — `lib/api.ts`
- `UUID` — degree 58 — `service.go`
- `Context` — degree 58 — `api.go`
- `colors.ts` — degree 55 — `constants/colors.ts`
- `colors` — degree 55 — `constants/colors.ts`
- `utils.ts` — degree 55 — `src/lib/utils.ts`
- `PatientWorkspace.tsx` — degree 54 — `workspace/PatientWorkspace.tsx`
- `index.ts` — degree 54 — `db/repositories/index.ts`
- `supabase/migrations` — degree 52 — `supabase/migrations`
- `.auditLog()` — degree 51 — `service.go`
- `T` — degree 50 — `api_test.go`

## Top incoming hubs
- `Context` — in 662 — `encore.gen.go`
- `requireTenant()` — in 600 — `service.go`
- `getRole()` — in 504 — `service.go`
- `cn()` — in 307 — `src/lib/utils.ts`
- `Context` — in 153 — `service.go`
- `T` — in 150 — `service_test.go`
- `initService()` — in 125 — `service.go`
- `testContext()` — in 104 — `service_test.go`
- `UUID` — in 57 — `service.go`
- `Context` — in 57 — `api.go`
- `colors` — in 55 — `constants/colors.ts`
- `colors.ts` — in 54 — `constants/colors.ts`
- `utils.ts` — in 54 — `src/lib/utils.ts`
- `T` — in 49 — `api_test.go`
- `getUserID()` — in 47 — `service.go`
- `T` — in 45 — `middleware_test.go`
- `useAuthStore` — in 43 — `stores/authStore.ts`
- `types.ts` — in 43 — `src/runtime/types.ts`
- `DataLayerRuntime` — in 43 — `src/runtime/types.ts`
- `Context` — in 42 — `repository.go`

## Top outgoing hubs
- `Service` — out 144 — `service.go`
- `index.ts` — out 131 — `src/index.ts`
- `types.ts` — out 126 — `src/runtime/types.ts`
- `DataLayerRuntime` — out 94 — `src/runtime/types.ts`
- `index.ts` — out 85 — `index.ts`
- `api.ts` — out 53 — `lib/api.ts`
- `index.ts` — out 53 — `db/repositories/index.ts`
- `supabase/migrations` — out 52 — `supabase/migrations`
- `PatientWorkspace.tsx` — out 51 — `workspace/PatientWorkspace.tsx`
- `_layout.tsx` — out 47 — `app/_layout.tsx`
- `initService()` — out 44 — `service.go`
- `Service` — out 44 — `api.go`
- `contracts.test.ts` — out 39 — `src/__tests__/contracts.test.ts`
- `create-mobile-runtime.ts` — out 38 — `src/runtime/create-mobile-runtime.ts`
- `mobile-contract.ts` — out 37 — `src/mobile-contract.ts`
- `Repository` — out 35 — `repository.go`
- `records.tsx` — out 35 — `app/(tabs)/records.tsx`
- `auth-client.ts` — out 32 — `lib/auth/auth-client.ts`
- `registry.ts` — out 31 — `widgets/registry.ts`
- `LandingPage.tsx` — out 31 — `LandingPage.tsx`

## Relation mix
- `same_source_file` — 9571
- `references` — 8225
- `calls` — 5038
- `imports` — 1713
- `implements` — 1542
- `method` — 1365
- `imports_from` — 996
- `re_exports` — 432
- `inherits` — 6
- `embeds` — 4

## Source directory hotspots
- `service.go` — degree 2923
- `encore.gen.go` — degree 2906
- `.planning/phases/v0.8` — degree 1632
- `service_test.go` — degree 1060
- `api.go` — degree 772
- `middleware.go` — degree 505
- `types.go` — degree 451
- `middleware_test.go` — degree 406
- `repository.go` — degree 404
- `api_test.go` — degree 402
- `src/lib/utils.ts` — degree 362
- `src/runtime/types.ts` — degree 343
- `.planning/milestones/v0.7-phases` — degree 316
- `voice_session.go` — degree 291
- `lib/auth/token.ts` — degree 269
- `auth/logging.go` — degree 265
- `jwt/validator_test.go` — degree 244
- `voice_gateway_test.go` — degree 241
- `booking.go` — degree 237
- `booking_confirmation_service_test.go` — degree 233
- `checker.go` — degree 227
- `referral_test.go` — degree 198
- `client.go` — degree 196
- `context.go` — degree 196
- `lib/api.ts` — degree 195

## Weak graphs
- `supabase-migrations` — 0 nodes, 0 edges
