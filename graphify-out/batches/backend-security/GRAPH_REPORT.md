# Graph Report - services/backend/security/**/*  (2026-06-02)

## Corpus Check
- 8 files · ~5,920 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 133 nodes · 301 edges · 11 communities (10 shown, 1 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 8 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_backend-security 0|backend-security 0]]
- [[_COMMUNITY_backend-security 1|backend-security 1]]
- [[_COMMUNITY_backend-security 2|backend-security 2]]
- [[_COMMUNITY_backend-security 3|backend-security 3]]
- [[_COMMUNITY_backend-security 4|backend-security 4]]
- [[_COMMUNITY_backend-security 5|backend-security 5]]
- [[_COMMUNITY_backend-security 6|backend-security 6]]
- [[_COMMUNITY_backend-security 7|backend-security 7]]
- [[_COMMUNITY_backend-security 8|backend-security 8]]
- [[_COMMUNITY_backend-security 9|backend-security 9]]
- [[_COMMUNITY_backend-security 10|backend-security 10]]

## God Nodes (most connected - your core abstractions)
1. `SecurityValidator` - 18 edges
2. `mustCreateValidator()` - 17 edges
3. `T` - 15 edges
4. `validSecurityConfig()` - 14 edges
5. `newMockReplayCache()` - 13 edges
6. `SecurityConfig` - 12 edges
7. `Context` - 12 edges
8. `ValidationError` - 12 edges
9. `validTokenPayload()` - 11 edges
10. `TestValidator_ValidateToken_Claims()` - 11 edges

## Surprising Connections (you probably didn't know these)
- `TestTCPRedisClient_Integration()` --calls--> `NewTCPRedisClient()`  [INFERRED]
  redis_client_test.go → redis_client.go
- `TestTCPRedisClient_NewClient()` --calls--> `NewTCPRedisClient()`  [INFERRED]
  redis_client_test.go → redis_client.go
- `TestValidator_NewSecurityValidator()` --calls--> `DefaultSecurityConfig()`  [INFERRED]
  jwt/validator_test.go → jwt/config.go
- `validSecurityConfig()` --calls--> `DefaultSecurityConfig()`  [INFERRED]
  jwt/validator_test.go → jwt/config.go
- `mustCreateValidator()` --calls--> `NewSecurityValidator()`  [INFERRED]
  jwt/validator_test.go → jwt/validator.go

## Import Cycles
- None detected.

## Communities (11 total, 1 thin omitted)

### Community 0 - "backend-security 0"
Cohesion: 0.24
Nodes (30): assertInvalid(), ReplayCache, SecurityConfig, SecurityEventLogger, T, Time, makeToken(), makeTokenFromStrings() (+22 more)

### Community 1 - "backend-security 1"
Cohesion: 0.19
Nodes (11): SecurityValidator, TokenHeader, ValidationError, ValidationResult, Context, ReplayCache, SecurityConfig, SecurityEventLogger (+3 more)

### Community 2 - "backend-security 2"
Cohesion: 0.19
Nodes (8): Client, Context, Duration, NewTCPRedisClient(), T, TestTCPRedisClient_Integration(), TestTCPRedisClient_NewClient(), TCPRedisClient

### Community 3 - "backend-security 3"
Cohesion: 0.21
Nodes (3): DefaultSecurityConfig(), Duration, SecurityConfig

### Community 4 - "backend-security 4"
Cohesion: 0.31
Nodes (5): mockReplayCache, mockSecurityEventLogger, Context, Duration, SecurityEvent

### Community 5 - "backend-security 5"
Cohesion: 0.33
Nodes (4): NoOpReplayCache, Context, Duration, NewNoOpReplayCache()

### Community 6 - "backend-security 6"
Cohesion: 0.33
Nodes (7): JTIValidator, RedisClient, isValidJTIChar(), JSONEventLogger(), NewJTIValidator(), NewRedisReplayCache(), SecurityEventLogger

### Community 7 - "backend-security 7"
Cohesion: 0.33
Nodes (3): InMemoryReplayCache, Time, NewInMemoryReplayCache()

### Community 8 - "backend-security 8"
Cohesion: 0.47
Nodes (4): InstrumentedReplayCache, NewInstrumentedReplayCache(), ReplayCache, ReplayStats

### Community 9 - "backend-security 9"
Cohesion: 0.47
Nodes (4): NoOpEventLogger, NewStructuredEventLogger(), SecurityEvent, StructuredEventLogger

## Knowledge Gaps
- **10 isolated node(s):** `RedisClient`, `Time`, `Duration`, `ValidationResult`, `Time` (+5 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `NewSecurityValidator()` connect `backend-security 1` to `backend-security 0`?**
  _High betweenness centrality (0.120) - this node is a cross-community bridge._
- **Why does `DefaultSecurityConfig()` connect `backend-security 3` to `backend-security 0`?**
  _High betweenness centrality (0.092) - this node is a cross-community bridge._
- **What connects `RedisClient`, `Time`, `Duration` to the rest of the system?**
  _10 weakly-connected nodes found - possible documentation gaps or missing edges._