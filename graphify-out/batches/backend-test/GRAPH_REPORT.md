# Graph Report - services/backend/test/**/*  (2026-06-02)

## Corpus Check
- 3 files · ~2,744 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 64 nodes · 141 edges · 8 communities (4 shown, 4 thin omitted)
- Extraction: 89% EXTRACTED · 11% INFERRED · 0% AMBIGUOUS · INFERRED: 15 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_backend-test 0|backend-test 0]]
- [[_COMMUNITY_backend-test 1|backend-test 1]]
- [[_COMMUNITY_backend-test 2|backend-test 2]]
- [[_COMMUNITY_backend-test 3|backend-test 3]]
- [[_COMMUNITY_backend-test 4|backend-test 4]]
- [[_COMMUNITY_backend-test 5|backend-test 5]]
- [[_COMMUNITY_backend-test 6|backend-test 6]]
- [[_COMMUNITY_backend-test 7|backend-test 7]]

## God Nodes (most connected - your core abstractions)
1. `TestTokenBuilder` - 17 edges
2. `TestAuthFlow_UserContextExtraction()` - 13 edges
3. `Context` - 11 edges
4. `TestAuthFlow_AuthenticatedAtTimestamp()` - 9 edges
5. `newMiddleware()` - 8 edges
6. `TestAuthFlow_HappyPath()` - 8 edges
7. `TestAuthFlow_TenantIsolation()` - 8 edges
8. `TestAuthFlow_CorrelationIDPropagation()` - 8 edges
9. `NewTestTokenBuilder()` - 8 edges
10. `generateJTI()` - 8 edges

## Surprising Connections (you probably didn't know these)
- `TestAuthFlow_UserContextExtraction()` --calls--> `AuthConfig()`  [INFERRED]
  auth/auth_flow_test.go → fixtures/tokens.go
- `TestAuthFlow_UserContextExtraction()` --calls--> `NewTestKeys()`  [INFERRED]
  auth/auth_flow_test.go → fixtures/tokens.go
- `TestAuthFlow_UserContextExtraction()` --calls--> `NewTestTokenBuilder()`  [INFERRED]
  auth/auth_flow_test.go → fixtures/tokens.go
- `TestAuthFlow_HappyPath()` --calls--> `AuthConfig()`  [INFERRED]
  auth/auth_flow_test.go → fixtures/tokens.go
- `TestAuthFlow_HappyPath()` --calls--> `NewTestKeys()`  [INFERRED]
  auth/auth_flow_test.go → fixtures/tokens.go

## Import Cycles
- None detected.

## Communities (8 total, 4 thin omitted)

### Community 0 - "backend-test 0"
Cohesion: 0.25
Nodes (15): containsAt(), getAuthenticatedAt(), getCorrelationID(), getTenantID(), getTokenID(), getUserID(), isAuthenticated(), mockProtectedHandler() (+7 more)

### Community 1 - "backend-test 1"
Cohesion: 0.28
Nodes (14): contains(), T, TestAuthFlow_AuthenticatedAtTimestamp(), TestAuthFlow_CorrelationIDPropagation(), TestAuthFlow_HappyPath(), TestAuthFlow_TenantIsolation(), TestKeys, TestUser (+6 more)

### Community 2 - "backend-test 2"
Cohesion: 0.24
Nodes (9): generateCorrelationID(), getStringClaim(), AuthGatewayConfig, Claims, newMiddleware(), parseClaimsUnverified(), middlewareShim, Handler (+1 more)

### Community 5 - "backend-test 5"
Cohesion: 0.70
Nodes (4): Database, T, NewTestDB(), WithTestDB()

## Knowledge Gaps
- **12 isolated node(s):** `contextKey`, `Handler`, `Claims`, `MapClaims`, `Time` (+7 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `TestTokenBuilder` connect `backend-test 4` to `backend-test 1`, `backend-test 3`, `backend-test 6`, `backend-test 7`?**
  _High betweenness centrality (0.349) - this node is a cross-community bridge._
- **Why does `NewTestTokenBuilder()` connect `backend-test 1` to `backend-test 0`, `backend-test 4`?**
  _High betweenness centrality (0.309) - this node is a cross-community bridge._
- **Why does `TestAuthFlow_UserContextExtraction()` connect `backend-test 0` to `backend-test 1`, `backend-test 2`?**
  _High betweenness centrality (0.142) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `TestAuthFlow_UserContextExtraction()` (e.g. with `AuthConfig()` and `NewTestKeys()`) actually correct?**
  _`TestAuthFlow_UserContextExtraction()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Are the 3 inferred relationships involving `TestAuthFlow_AuthenticatedAtTimestamp()` (e.g. with `AuthConfig()` and `NewTestKeys()`) actually correct?**
  _`TestAuthFlow_AuthenticatedAtTimestamp()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `contextKey`, `Handler`, `Claims` to the rest of the system?**
  _12 weakly-connected nodes found - possible documentation gaps or missing edges._