# Graph Report - services/backend/tenant/**/*  (2026-06-02)

## Corpus Check
- 8 files · ~3,880 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 84 nodes · 210 edges · 6 communities
- Extraction: 73% EXTRACTED · 27% INFERRED · 0% AMBIGUOUS · INFERRED: 56 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_backend-tenant 0|backend-tenant 0]]
- [[_COMMUNITY_backend-tenant 1|backend-tenant 1]]
- [[_COMMUNITY_backend-tenant 2|backend-tenant 2]]
- [[_COMMUNITY_backend-tenant 3|backend-tenant 3]]
- [[_COMMUNITY_backend-tenant 4|backend-tenant 4]]
- [[_COMMUNITY_backend-tenant 5|backend-tenant 5]]

## God Nodes (most connected - your core abstractions)
1. `WithTenantContext()` - 28 edges
2. `newTestRequest()` - 12 edges
3. `T` - 12 edges
4. `T` - 12 edges
5. `mockNext()` - 11 edges
6. `NewScopedRepository()` - 10 edges
7. `T` - 10 edges
8. `TenantContextFrom()` - 9 edges
9. `Context` - 7 edges
10. `TenantContext` - 7 edges

## Surprising Connections (you probably didn't know these)
- `TenantInjector()` --calls--> `WithTenantContext()`  [INFERRED]
  middleware.go → context.go
- `TenantMiddleware()` --calls--> `WithTenantContext()`  [INFERRED]
  middleware.go → context.go
- `TestGetTenantID_Middleware()` --calls--> `WithTenantContext()`  [INFERRED]
  middleware_test.go → context.go
- `TestRequireTenant_InvalidTenant()` --calls--> `WithTenantContext()`  [INFERRED]
  middleware_test.go → context.go
- `TestRequireTenant_ValidTenant()` --calls--> `WithTenantContext()`  [INFERRED]
  middleware_test.go → context.go

## Import Cycles
- None detected.

## Communities (6 total, 0 thin omitted)

### Community 0 - "backend-tenant 0"
Cohesion: 0.25
Nodes (20): TenantResponse(), Context, T, mockNext(), newTestRequest(), TestErrorResponse(), TestGetTenantID_Middleware(), TestRequireTenant_InvalidTenant() (+12 more)

### Community 1 - "backend-tenant 1"
Cohesion: 0.27
Nodes (15): NewScopedQuery(), NewScopedRepository(), T, TestAdversarial_ContextTampering(), TestAdversarial_NilContext(), TestAdversarial_SQLInjection(), TestAdversarial_UUIDManipulation(), TestCrossTenant_AccessDenied() (+7 more)

### Community 2 - "backend-tenant 2"
Cohesion: 0.28
Nodes (13): WithTenantContext(), mockEntity, T, TestEnforceTenantScope(), TestGetTenantID(), TestRequireTenantContext(), TestScopedQuery(), TestScopedRepository_RequireTenant() (+5 more)

### Community 3 - "backend-tenant 3"
Cohesion: 0.29
Nodes (6): EnforceTenantScope(), Context, ValidateEntityAccess(), ScopedQuery, ScopedRepository, TenantScoper

### Community 4 - "backend-tenant 4"
Cohesion: 0.33
Nodes (8): ExtractTenantFromAuth(), Context, Signature, Middleware(), RequireTenantContext(), TenantContextFrom(), contextKey, TenantContext

### Community 5 - "backend-tenant 5"
Cohesion: 0.36
Nodes (8): ErrorResponse(), GetTenantID(), Context, Signature, RequireTenant(), TenantInjector(), TenantMiddleware(), ResponseWriter

## Knowledge Gaps
- **6 isolated node(s):** `contextKey`, `Signature`, `TenantContext`, `ResponseWriter`, `Request` (+1 more)
  These have ≤1 connection - possible missing edges or undocumented components.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `WithTenantContext()` connect `backend-tenant 2` to `backend-tenant 0`, `backend-tenant 1`, `backend-tenant 4`, `backend-tenant 5`?**
  _High betweenness centrality (0.590) - this node is a cross-community bridge._
- **Why does `TenantMiddleware()` connect `backend-tenant 5` to `backend-tenant 0`, `backend-tenant 2`, `backend-tenant 4`?**
  _High betweenness centrality (0.089) - this node is a cross-community bridge._
- **Why does `TenantInjector()` connect `backend-tenant 5` to `backend-tenant 0`, `backend-tenant 2`?**
  _High betweenness centrality (0.089) - this node is a cross-community bridge._
- **Are the 25 inferred relationships involving `WithTenantContext()` (e.g. with `TenantInjector()` and `TenantMiddleware()`) actually correct?**
  _`WithTenantContext()` has 25 INFERRED edges - model-reasoned connections that need verification._
- **What connects `contextKey`, `Signature`, `TenantContext` to the rest of the system?**
  _6 weakly-connected nodes found - possible documentation gaps or missing edges._