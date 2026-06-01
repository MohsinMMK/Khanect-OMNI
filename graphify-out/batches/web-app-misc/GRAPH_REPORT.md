# Graph Report - apps/web-vite/app misc  (2026-06-02)

## Corpus Check
- 20 files · ~37,026 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 1139 nodes · 1153 edges · 14 communities (11 shown, 3 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_web-app-misc 0|web-app-misc 0]]
- [[_COMMUNITY_web-app-misc 1|web-app-misc 1]]
- [[_COMMUNITY_web-app-misc 2|web-app-misc 2]]
- [[_COMMUNITY_web-app-misc 3|web-app-misc 3]]
- [[_COMMUNITY_web-app-misc 4|web-app-misc 4]]
- [[_COMMUNITY_web-app-misc 9|web-app-misc 9]]
- [[_COMMUNITY_web-app-misc 12|web-app-misc 12]]
- [[_COMMUNITY_web-app-misc 13|web-app-misc 13]]

## God Nodes (most connected - your core abstractions)
1. `createMockTenantSession()` - 8 edges
2. `createMockTenantProfile()` - 7 edges
3. `createMockTenantRecord()` - 5 edges
4. `generateUUID()` - 4 edges
5. `createMockTenantSessionFull()` - 4 edges
6. `Register` - 3 edges
7. `getRouter()` - 3 edges
8. `startInstance` - 3 edges
9. `createMockAuthSession()` - 3 edges
10. `server` - 3 edges

## Surprising Connections (you probably didn't know these)
- `Register` --references--> `getRouter()`  [EXTRACTED]
  routeTree.gen.ts → router.tsx
- `Register` --references--> `startInstance`  [EXTRACTED]
  routeTree.gen.ts → start.ts
- `createMockAuthSession()` --calls--> `createMockTenantProfile()`  [EXTRACTED]
  test/mocks/auth.ts → test/mocks/data-layer.ts
- `createMockAuthSession()` --calls--> `createMockTenantSession()`  [EXTRACTED]
  test/mocks/auth.ts → test/mocks/data-layer.ts
- `createMockTenantSessionFull()` --calls--> `createMockTenantRecord()`  [EXTRACTED]
  test/mocks/tenant.ts → test/mocks/data-layer.ts

## Import Cycles
- 1-file cycle: `client.tsx -> client.tsx`

## Communities (14 total, 3 thin omitted)

### Community 0 - "web-app-misc 0"
Cohesion: 0.00
Nodes (1072): ApiConfigRoute, ApiHealthRoute, ApiReadyRoute, AuthAccountInactiveRoute, AuthConsentIdRoute, AuthenticatedAdminAiAssistantRoute, AuthenticatedAdminAiInsightsLazyRoute, AuthenticatedAdminAiInsightsLazyRouteImport (+1064 more)

### Community 1 - "web-app-misc 1"
Cohesion: 0.11
Nodes (19): authStates, createMockAuthSession(), MockAuthSessionOverrides, mockSessions, UserRole, createMockTenantProfile(), createMockTenantRecord(), createMockTenantSession() (+11 more)

### Community 2 - "web-app-misc 2"
Cohesion: 0.29
Nodes (5): getRouter(), Register, Register, routeTree, startInstance

### Community 3 - "web-app-misc 3"
Cohesion: 0.33
Nodes (3): indexRoute, rootRoute, testRouteTree

### Community 4 - "web-app-misc 4"
Cohesion: 0.40
Nodes (3): AllProviders(), createTestQueryClient(), ProvidersWrapperProps

## Knowledge Gaps
- **1091 isolated node(s):** `CSSProperties`, `AuthenticatedPlatformNetworkLazyRouteImport`, `AuthenticatedFulfillmentRequisitionsLazyRouteImport`, `AuthenticatedAdminReferralsLazyRouteImport`, `AuthenticatedAdminAiInsightsLazyRouteImport` (+1086 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **What connects `CSSProperties`, `AuthenticatedPlatformNetworkLazyRouteImport`, `AuthenticatedFulfillmentRequisitionsLazyRouteImport` to the rest of the system?**
  _1091 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `web-app-misc 0` be split into smaller, more focused modules?**
  _Cohesion score 0.001863932898415657 - nodes in this community are weakly interconnected._
- **Should `web-app-misc 1` be split into smaller, more focused modules?**
  _Cohesion score 0.11264367816091954 - nodes in this community are weakly interconnected._