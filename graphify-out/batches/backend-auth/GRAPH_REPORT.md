# Graph Report - services/backend/auth/**/*  (2026-06-02)

## Corpus Check
- 24 files · ~18,670 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 359 nodes · 777 edges · 14 communities
- Extraction: 89% EXTRACTED · 11% INFERRED · 0% AMBIGUOUS · INFERRED: 87 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_backend-auth 0|backend-auth 0]]
- [[_COMMUNITY_backend-auth 1|backend-auth 1]]
- [[_COMMUNITY_backend-auth 2|backend-auth 2]]
- [[_COMMUNITY_backend-auth 3|backend-auth 3]]
- [[_COMMUNITY_backend-auth 4|backend-auth 4]]
- [[_COMMUNITY_backend-auth 5|backend-auth 5]]
- [[_COMMUNITY_backend-auth 6|backend-auth 6]]
- [[_COMMUNITY_backend-auth 7|backend-auth 7]]
- [[_COMMUNITY_backend-auth 8|backend-auth 8]]
- [[_COMMUNITY_backend-auth 9|backend-auth 9]]
- [[_COMMUNITY_backend-auth 10|backend-auth 10]]
- [[_COMMUNITY_backend-auth 11|backend-auth 11]]
- [[_COMMUNITY_backend-auth 12|backend-auth 12]]
- [[_COMMUNITY_backend-auth 13|backend-auth 13]]

## God Nodes (most connected - your core abstractions)
1. `setupTestServiceWithVerifier()` - 23 edges
2. `T` - 21 edges
3. `newTestVerifier()` - 19 edges
4. `newTestRequest()` - 18 edges
5. `generateTestRSAKey()` - 17 edges
6. `T` - 17 edges
7. `TokenVerifier` - 17 edges
8. `testMiddlewareContext()` - 16 edges
9. `mockNext()` - 15 edges
10. `T` - 15 edges

## Surprising Connections (you probably didn't know these)
- `initService()` --calls--> `NewTokenService()`  [INFERRED]
  api.go → service.go
- `initService()` --calls--> `NewTokenVerifier()`  [INFERRED]
  api.go → verifier.go
- `TestHealthCheck()` --calls--> `initService()`  [INFERRED]
  middleware_test.go → api.go
- `createTestVerifier()` --calls--> `NewTokenVerifierWithJWKS()`  [INFERRED]
  api_test.go → verifier.go
- `setupTestServiceWithVerifier()` --calls--> `NewTokenService()`  [INFERRED]
  api_test.go → service.go

## Import Cycles
- None detected.

## Communities (14 total, 0 thin omitted)

### Community 0 - "backend-auth 0"
Cohesion: 0.05
Nodes (59): AuthError, Claims, claimsContextKey, Config, Middleware, mockProfileQueryer, mockVerifier, testContextKey (+51 more)

### Community 1 - "backend-auth 1"
Cohesion: 0.10
Nodes (32): TokenValidator, JWKSResponse, T, TestSecurity_AlgorithmConfusion(), TestSecurity_ClockSkew(), TestSecurity_InstrumentedReplayCache(), TestSecurity_JTIGeneration(), TestSecurity_JTIReplayCacheIntegration() (+24 more)

### Community 2 - "backend-auth 2"
Cohesion: 0.24
Nodes (28): Response, Next, Request, RequireAdminMiddleware(), RequireAuthMiddleware(), RequireClinicalMiddleware(), Context, Next (+20 more)

### Community 3 - "backend-auth 3"
Cohesion: 0.13
Nodes (23): getDefaultAuthService(), ClaimsDTO, Context, Request, ResponseWriter, Time, TokenService, TokenVerifier (+15 more)

### Community 4 - "backend-auth 4"
Cohesion: 0.19
Nodes (27): createTestVerifier(), generateTestJWT(), MapClaims, PrivateKey, Service, T, TokenVerifier, setupTestServiceWithVerifier() (+19 more)

### Community 5 - "backend-auth 5"
Cohesion: 0.10
Nodes (21): AuthGatewayConfig, contextKey, JWK, JWKSResponse, JWTClaims, UserContext, Context, UID (+13 more)

### Community 6 - "backend-auth 6"
Cohesion: 0.14
Nodes (15): JWKS, TokenVerifier, VerifierJWK, Client, RWMutex, Token, Claims, Duration (+7 more)

### Community 7 - "backend-auth 7"
Cohesion: 0.29
Nodes (23): generateTestRSAKey(), JWKS, MapClaims, PrivateKey, T, TokenVerifier, newTestVerifier(), rsaKeyToJWKS() (+15 more)

### Community 8 - "backend-auth 8"
Cohesion: 0.18
Nodes (15): RefreshRequest, RefreshResponse, RefreshTokenRecord, TokenPair, TokenService, maskString(), RefreshTokenRecord, generateSecureToken() (+7 more)

### Community 9 - "backend-auth 9"
Cohesion: 0.15
Nodes (16): Interface, GetCurrentUser(), ClaimsDTO, Context, IntrospectToken(), RefreshAccessToken(), RevokeToken(), VerifyToken() (+8 more)

### Community 10 - "backend-auth 10"
Cohesion: 0.28
Nodes (15): Context, T, TokenService, setupTestTokenService(), TestTokenService_CreateTestRefreshToken(), TestTokenService_GenerateTokenPair(), TestTokenService_RefreshToken_EmptyToken(), TestTokenService_RefreshToken_Expired() (+7 more)

### Community 11 - "backend-auth 11"
Cohesion: 0.21
Nodes (11): EmergencyAccessRequest, EmergencyAccessResponse, ActivateEmergencyAccess(), getEmergencyJWTSecret(), getEmergencyToken(), Context, JWTClaims, Time (+3 more)

### Community 12 - "backend-auth 12"
Cohesion: 0.32
Nodes (6): ctxKeyProfileQueryerType, dbAuthQueryer, profileStatusQueryer, Database, getProfileStatus(), Context

### Community 13 - "backend-auth 13"
Cohesion: 0.47
Nodes (3): mockRedisClient, Context, Duration

## Knowledge Gaps
- **62 isolated node(s):** `TokenVerifier`, `TokenService`, `ClaimsDTO`, `MapClaims`, `TokenVerifier` (+57 more)
  These have ≤1 connection - possible missing edges or undocumented components.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `EncoreAuthHandler()` connect `backend-auth 0` to `backend-auth 1`, `backend-auth 11`, `backend-auth 5`?**
  _High betweenness centrality (0.218) - this node is a cross-community bridge._
- **Why does `ValidateToken()` connect `backend-auth 1` to `backend-auth 0`, `backend-auth 5`?**
  _High betweenness centrality (0.198) - this node is a cross-community bridge._
- **Why does `NewTokenService()` connect `backend-auth 8` to `backend-auth 10`, `backend-auth 3`, `backend-auth 4`?**
  _High betweenness centrality (0.132) - this node is a cross-community bridge._
- **Are the 13 inferred relationships involving `generateTestRSAKey()` (e.g. with `TestExtractClaims()` and `TestGetPublicKey_CacheHit()`) actually correct?**
  _`generateTestRSAKey()` has 13 INFERRED edges - model-reasoned connections that need verification._
- **What connects `TokenVerifier`, `TokenService`, `ClaimsDTO` to the rest of the system?**
  _62 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `backend-auth 0` be split into smaller, more focused modules?**
  _Cohesion score 0.05251141552511415 - nodes in this community are weakly interconnected._
- **Should `backend-auth 1` be split into smaller, more focused modules?**
  _Cohesion score 0.1 - nodes in this community are weakly interconnected._