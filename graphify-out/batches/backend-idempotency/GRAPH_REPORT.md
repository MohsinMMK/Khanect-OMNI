# Graph Report - services/backend/idempotency/**/*  (2026-06-02)

## Corpus Check
- 9 files · ~4,225 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 93 nodes · 169 edges · 7 communities
- Extraction: 83% EXTRACTED · 17% INFERRED · 0% AMBIGUOUS · INFERRED: 29 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_backend-idempotency 0|backend-idempotency 0]]
- [[_COMMUNITY_backend-idempotency 1|backend-idempotency 1]]
- [[_COMMUNITY_backend-idempotency 2|backend-idempotency 2]]
- [[_COMMUNITY_backend-idempotency 3|backend-idempotency 3]]
- [[_COMMUNITY_backend-idempotency 4|backend-idempotency 4]]
- [[_COMMUNITY_backend-idempotency 5|backend-idempotency 5]]
- [[_COMMUNITY_backend-idempotency 6|backend-idempotency 6]]

## God Nodes (most connected - your core abstractions)
1. `T` - 10 edges
2. `Service` - 9 edges
3. `GenerateKey()` - 9 edges
4. `Handler()` - 9 edges
5. `T` - 8 edges
6. `Client` - 7 edges
7. `Context` - 7 edges
8. `ValidateKey()` - 7 edges
9. `ValidationMiddleware()` - 7 edges
10. `KeyFrom()` - 6 edges

## Surprising Connections (you probably didn't know these)
- `TestClient_New()` --calls--> `NewClient()`  [INFERRED]
  client_test.go → client.go
- `TestKeyFromRequest()` --calls--> `KeyFromRequest()`  [INFERRED]
  client_test.go → client.go
- `GenerateKeyForRequest()` --calls--> `GenerateScopedKey()`  [INFERRED]
  client.go → idempotency.go
- `TestClient_ProcessRequest_Scenarios()` --calls--> `ValidateKey()`  [INFERRED]
  client_test.go → idempotency.go
- `TestClient_ConcurrentRequest()` --calls--> `GenerateKey()`  [INFERRED]
  client_test.go → idempotency.go

## Import Cycles
- None detected.

## Communities (7 total, 0 thin omitted)

### Community 0 - "backend-idempotency 0"
Cohesion: 0.20
Nodes (10): Database, CleanupResult, CleanupResult, Context, UUID, initService(), KeyStore, Service (+2 more)

### Community 1 - "backend-idempotency 1"
Cohesion: 0.24
Nodes (16): GenerateKey(), GenerateScopedKey(), BenchmarkGenerateKey(), BenchmarkGenerateScopedKey(), BenchmarkValidateKey(), B, T, TestCleanupResult() (+8 more)

### Community 2 - "backend-idempotency 2"
Cohesion: 0.18
Nodes (14): DuplicateResponse, ResponseCache, ValidationConfig, KeyStore, Context, Request, Service, Signature (+6 more)

### Community 3 - "backend-idempotency 3"
Cohesion: 0.26
Nodes (12): GenerateKeyForRequest(), BenchmarkGenerateKeyForRequest(), B, T, TestCachedResult(), TestClient_ConcurrentRequest(), TestClient_New(), TestClient_ProcessRequest_Scenarios() (+4 more)

### Community 4 - "backend-idempotency 4"
Cohesion: 0.30
Nodes (7): Context, Service, UUID, NewClient(), CachedResult, Client, ResourceIdentifiable

### Community 5 - "backend-idempotency 5"
Cohesion: 0.26
Nodes (12): KeyFromRequest(), extractFromHeaders(), GetIdempotencyKey(), Context, Request, Signature, KeyFrom(), Middleware() (+4 more)

### Community 6 - "backend-idempotency 6"
Cohesion: 0.40
Nodes (4): CleanupExpired(), CleanupResult, Context, Interface

## Knowledge Gaps
- **16 isolated node(s):** `ResourceIdentifiable`, `B`, `contextKey`, `Signature`, `Context` (+11 more)
  These have ≤1 connection - possible missing edges or undocumented components.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ValidateKey()` connect `backend-idempotency 0` to `backend-idempotency 1`, `backend-idempotency 2`, `backend-idempotency 3`, `backend-idempotency 4`?**
  _High betweenness centrality (0.266) - this node is a cross-community bridge._
- **Why does `KeyFrom()` connect `backend-idempotency 5` to `backend-idempotency 2`?**
  _High betweenness centrality (0.158) - this node is a cross-community bridge._
- **Why does `Handler()` connect `backend-idempotency 2` to `backend-idempotency 0`, `backend-idempotency 5`?**
  _High betweenness centrality (0.148) - this node is a cross-community bridge._
- **Are the 8 inferred relationships involving `GenerateKey()` (e.g. with `TestClient_ConcurrentRequest()` and `TestClient_RetryAfterFailure()`) actually correct?**
  _`GenerateKey()` has 8 INFERRED edges - model-reasoned connections that need verification._
- **Are the 2 inferred relationships involving `Handler()` (e.g. with `KeyFrom()` and `ValidateKey()`) actually correct?**
  _`Handler()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `ResourceIdentifiable`, `B`, `contextKey` to the rest of the system?**
  _16 weakly-connected nodes found - possible documentation gaps or missing edges._