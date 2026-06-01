# Graph Report - focused auth-platform trace  (2026-06-02)

## Corpus Check
- 7 files · ~2,500 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 19 nodes · 22 edges · 3 communities
- Extraction: 91% EXTRACTED · 9% INFERRED · 0% AMBIGUOUS · INFERRED: 2 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_Platform Authorization|Platform Authorization]]
- [[_COMMUNITY_Auth Platform Flow|Auth Platform Flow]]
- [[_COMMUNITY_Auth Platform Flow|Auth Platform Flow]]

## God Nodes (most connected - your core abstractions)
1. `listPlatformHospitalsServerFn` - 6 edges
2. `createAuthorizationMiddleware` - 5 edges
3. `CheckAuthorizationOptions` - 4 edges
4. `checkAuthorization` - 3 edges
5. `tenantFunctionMiddleware` - 2 edges
6. `AuthorizationAction: platform.read` - 2 edges
7. `AuthorizationResource: tenant` - 2 edges
8. `buildCheckTuple` - 2 edges
9. `OpenFGA object platform:<tenantId>` - 2 edges
10. `OpenFGA type platform` - 2 edges

## Surprising Connections (you probably didn't know these)
- `platform can_read: admin from tenant` --conceptually_related_to--> `tenantFunctionMiddleware`  [INFERRED]
  config/openfga/authorization-model.fga → apps/web-vite/app/lib/server-fns/middleware/tenant-context.ts
- `OpenFGA object platform:<tenantId>` --references--> `OpenFGA type platform`  [INFERRED]
  apps/web-vite/app/lib/auth/tuples.ts → config/openfga/authorization-model.fga
- `listPlatformHospitalsServerFn` --uses--> `tenantFunctionMiddleware`  [EXTRACTED]
  apps/web-vite/app/lib/server-fns/platform.ts → apps/web-vite/app/lib/server-fns/middleware/tenant-context.ts
- `listPlatformHospitalsServerFn` --uses--> `createAuthorizationMiddleware`  [EXTRACTED]
  apps/web-vite/app/lib/server-fns/platform.ts → apps/web-vite/app/lib/server-fns/middleware/authorization.ts
- `listPlatformHospitalsServerFn` --uses--> `jwtInterceptorMiddleware`  [EXTRACTED]
  apps/web-vite/app/lib/server-fns/platform.ts → apps/web-vite/app/lib/server-fns/middleware/index.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Platform hospital authorization flow** — platform_list_hospitals_fn, middleware_create_authorization, auth_check_authorization, auth_build_check_tuple, openfga_platform_can_read [EXTRACTED 0.95]

## Communities (3 total, 0 thin omitted)

### Community 0 - "Platform Authorization"
Cohesion: 0.32
Nodes (8): AuthorizationAction: platform.read, buildCheckTuple, checkAuthorization, CheckAuthorizationOptions, EnforcementMode, AuthorizationResource: tenant, createAuthorizationMiddleware, getPlatformHospitalByIdServerFn

### Community 1 - "Auth Platform Flow"
Cohesion: 0.33
Nodes (7): jwtInterceptorMiddleware, platformAdminMiddleware, PlatformHospital, PlatformHospitalListResult, listPlatformHospitalsServerFn, mapTenantRowToHospital, Supabase tenants table

### Community 2 - "Auth Platform Flow"
Cohesion: 0.50
Nodes (4): tenantFunctionMiddleware, platform can_read: admin from tenant, OpenFGA type platform, OpenFGA object platform:<tenantId>

## Knowledge Gaps
- **4 isolated node(s):** `getPlatformHospitalByIdServerFn`, `jwtInterceptorMiddleware`, `EnforcementMode`, `platformAdminMiddleware`
  These have ≤1 connection - possible missing edges or undocumented components.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `listPlatformHospitalsServerFn` connect `Auth Platform Flow` to `Platform Authorization`, `Auth Platform Flow`?**
  _High betweenness centrality (0.635) - this node is a cross-community bridge._
- **Why does `createAuthorizationMiddleware` connect `Platform Authorization` to `Auth Platform Flow`?**
  _High betweenness centrality (0.502) - this node is a cross-community bridge._
- **What connects `getPlatformHospitalByIdServerFn`, `jwtInterceptorMiddleware`, `EnforcementMode` to the rest of the system?**
  _4 weakly-connected nodes found - possible documentation gaps or missing edges._