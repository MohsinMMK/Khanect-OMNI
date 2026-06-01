# Graph Report - services/backend/rbac/**/*  (2026-06-02)

## Corpus Check
- 10 files · ~12,266 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 188 nodes · 529 edges · 11 communities (10 shown, 1 thin omitted)
- Extraction: 83% EXTRACTED · 17% INFERRED · 0% AMBIGUOUS · INFERRED: 90 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_backend-rbac 0|backend-rbac 0]]
- [[_COMMUNITY_backend-rbac 1|backend-rbac 1]]
- [[_COMMUNITY_backend-rbac 2|backend-rbac 2]]
- [[_COMMUNITY_backend-rbac 3|backend-rbac 3]]
- [[_COMMUNITY_backend-rbac 4|backend-rbac 4]]
- [[_COMMUNITY_backend-rbac 5|backend-rbac 5]]
- [[_COMMUNITY_backend-rbac 6|backend-rbac 6]]
- [[_COMMUNITY_backend-rbac 7|backend-rbac 7]]
- [[_COMMUNITY_backend-rbac 8|backend-rbac 8]]
- [[_COMMUNITY_backend-rbac 9|backend-rbac 9]]
- [[_COMMUNITY_backend-rbac 10|backend-rbac 10]]

## God Nodes (most connected - your core abstractions)
1. `Context` - 26 edges
2. `Role` - 22 edges
3. `T` - 22 edges
4. `GetRoleFromContext()` - 16 edges
5. `T` - 16 edges
6. `ContextWithRole()` - 15 edges
7. `forbiddenResponse()` - 14 edges
8. `Role` - 14 edges
9. `NewChecker()` - 13 edges
10. `NewHTTPMiddleware()` - 13 edges

## Surprising Connections (you probably didn't know these)
- `RequireAllPermissions()` --calls--> `NewChecker()`  [INFERRED]
  middleware.go → checker.go
- `RequireAnyPermission()` --calls--> `NewChecker()`  [INFERRED]
  middleware.go → checker.go
- `RequirePermission()` --calls--> `NewChecker()`  [INFERRED]
  middleware.go → checker.go
- `TestChecker()` --calls--> `NewChecker()`  [INFERRED]
  rbac_test.go → checker.go
- `TestStrictChecker()` --calls--> `NewChecker()`  [INFERRED]
  rbac_test.go → checker.go

## Import Cycles
- None detected.

## Communities (11 total, 1 thin omitted)

### Community 0 - "backend-rbac 0"
Cohesion: 0.11
Nodes (29): CanAccessClinicalData(), CanManageUsers(), CanModifyPatientData(), CanViewOwnData(), CanViewPatientData(), GetRBACError(), Context, Permission (+21 more)

### Community 1 - "backend-rbac 1"
Cohesion: 0.22
Nodes (27): ContextWithRole(), contextWithClaims(), contextWithCorrelationID(), contextWithUserContext(), Context, Next, Request, T (+19 more)

### Community 2 - "backend-rbac 2"
Cohesion: 0.17
Nodes (21): IsRBACError(), T, TestAllRoles(), TestAuthorizer(), TestChecker(), TestGetPermissionGroups(), TestGetPermissionInfo(), TestGetRoleInfo() (+13 more)

### Community 3 - "backend-rbac 3"
Cohesion: 0.23
Nodes (17): GetPermissionGroups(), GetPermissionInfo(), GetPermissionsForRole(), Role, HasAllPermissions(), HasAnyPermission(), HasPermission(), T (+9 more)

### Community 4 - "backend-rbac 4"
Cohesion: 0.21
Nodes (16): Chain(), extractRoleFromRequest(), GetClaimsFromContext(), GetUserContextFromContext(), Request, Role, RoleFromContextExtractor(), RoleFromHeaderExtractor() (+8 more)

### Community 5 - "backend-rbac 5"
Cohesion: 0.20
Nodes (6): Role, RoleInfo, RoleInTenant, AllRoles(), GetRoleInfo(), GetRoleLevel()

### Community 6 - "backend-rbac 6"
Cohesion: 0.24
Nodes (14): NewChecker(), ContextWithChecker(), ContextWithPermissionSet(), DefaultMiddlewareConfig(), GetCheckerFromContext(), GetPermissionSetFromContext(), Checker, HasPermissionInContext() (+6 more)

### Community 7 - "backend-rbac 7"
Cohesion: 0.48
Nodes (12): forbiddenResponse(), GetCorrelationIDFromContext(), GetRoleFromContext(), Context, RequireAdmin(), RequireAllPermissions(), RequireAnyPermission(), RequireClinical() (+4 more)

### Community 8 - "backend-rbac 8"
Cohesion: 0.43
Nodes (4): Next, SkipPathMiddleware(), Middleware, Response

### Community 9 - "backend-rbac 9"
Cohesion: 0.33
Nodes (7): Handler, ChainHTTP(), Permission, PermissionMiddlewareHTTP(), RoleMiddlewareHTTP(), writeForbidden(), ResponseWriter

## Knowledge Gaps
- **7 isolated node(s):** `Context`, `contextKey`, `authContextKey`, `Next`, `claimsContextKey` (+2 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `NewChecker()` connect `backend-rbac 6` to `backend-rbac 0`, `backend-rbac 2`, `backend-rbac 7`?**
  _High betweenness centrality (0.120) - this node is a cross-community bridge._
- **Why does `TestContextFunctions()` connect `backend-rbac 6` to `backend-rbac 0`, `backend-rbac 1`, `backend-rbac 2`, `backend-rbac 7`?**
  _High betweenness centrality (0.119) - this node is a cross-community bridge._
- **Why does `NewPermissionSet()` connect `backend-rbac 0` to `backend-rbac 8`, `backend-rbac 2`, `backend-rbac 3`, `backend-rbac 6`?**
  _High betweenness centrality (0.110) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `GetRoleFromContext()` (e.g. with `TestNewHTTPMiddleware()` and `TestRBACMiddleware()`) actually correct?**
  _`GetRoleFromContext()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `Context`, `contextKey`, `authContextKey` to the rest of the system?**
  _7 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `backend-rbac 0` be split into smaller, more focused modules?**
  _Cohesion score 0.11205073995771671 - nodes in this community are weakly interconnected._