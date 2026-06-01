# Graph Report - services/backend/auditlog/**/*  (2026-06-02)

## Corpus Check
- 3 files · ~1,880 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 47 nodes · 107 edges · 8 communities (7 shown, 1 thin omitted)
- Extraction: 90% EXTRACTED · 10% INFERRED · 0% AMBIGUOUS · INFERRED: 11 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_backend-auditlog 0|backend-auditlog 0]]
- [[_COMMUNITY_backend-auditlog 1|backend-auditlog 1]]
- [[_COMMUNITY_backend-auditlog 2|backend-auditlog 2]]
- [[_COMMUNITY_backend-auditlog 3|backend-auditlog 3]]
- [[_COMMUNITY_backend-auditlog 4|backend-auditlog 4]]
- [[_COMMUNITY_backend-auditlog 5|backend-auditlog 5]]
- [[_COMMUNITY_backend-auditlog 6|backend-auditlog 6]]
- [[_COMMUNITY_backend-auditlog 7|backend-auditlog 7]]

## God Nodes (most connected - your core abstractions)
1. `Logger` - 10 edges
2. `UUID` - 9 edges
3. `Context` - 9 edges
4. `GetTenantID()` - 8 edges
5. `GetUserID()` - 8 edges
6. `T` - 7 edges
7. `T` - 7 edges
8. `Entry` - 6 edges
9. `NewLogger()` - 5 edges
10. `calculateChanges()` - 5 edges

## Surprising Connections (you probably didn't know these)
- `TestActionTypes()` --calls--> `ActionType`  [INFERRED]
  auditlog_test.go → auditlog.go
- `TestActionTypes()` --calls--> `ActionType`  [INFERRED]
  auditlog_unit_test.go → auditlog.go
- `TestEntrySerialization()` --calls--> `RawMessage`  [INFERRED]
  auditlog_unit_test.go → auditlog.go
- `TestLoggerWithoutDB()` --calls--> `NewLogger()`  [INFERRED]
  auditlog_test.go → auditlog.go
- `TestNewLogger()` --calls--> `NewLogger()`  [INFERRED]
  auditlog_unit_test.go → auditlog.go

## Import Cycles
- None detected.

## Communities (8 total, 1 thin omitted)

### Community 0 - "backend-auditlog 0"
Cohesion: 0.65
Nodes (5): GetTenantID(), GetUserID(), UUID, Logger, Context

### Community 1 - "backend-auditlog 1"
Cohesion: 0.33
Nodes (7): ActionType, calculateChanges(), Entry, Time, QueryCriteria, QueryResult, structToMap()

### Community 2 - "backend-auditlog 2"
Cohesion: 0.39
Nodes (8): T, TestActionTypes(), TestCalculateChanges(), TestEntrySerialization(), TestNewLogger(), TestQueryCriteria(), TestQueryResult(), TestStructToMap()

### Community 3 - "backend-auditlog 3"
Cohesion: 0.48
Nodes (6): T, TestActionTypes(), TestCalculateChanges(), TestQueryCriteria(), TestQueryResult(), TestStructToMap()

### Community 4 - "backend-auditlog 4"
Cohesion: 0.67
Nodes (3): TestResource, Time, UUID

### Community 5 - "backend-auditlog 5"
Cohesion: 0.67
Nodes (3): TestEntrySerialization(), TestLoggerWithoutDB(), RawMessage

### Community 6 - "backend-auditlog 6"
Cohesion: 0.67
Nodes (3): TestResource, Time, UUID

## Knowledge Gaps
- **4 isolated node(s):** `UUID`, `Time`, `UUID`, `Time`
  These have ≤1 connection - possible missing edges or undocumented components.
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `NewLogger()` connect `backend-auditlog 7` to `backend-auditlog 0`, `backend-auditlog 1`, `backend-auditlog 2`, `backend-auditlog 5`?**
  _High betweenness centrality (0.181) - this node is a cross-community bridge._
- **Why does `Logger` connect `backend-auditlog 0` to `backend-auditlog 1`, `backend-auditlog 7`?**
  _High betweenness centrality (0.136) - this node is a cross-community bridge._
- **Why does `calculateChanges()` connect `backend-auditlog 1` to `backend-auditlog 0`, `backend-auditlog 2`, `backend-auditlog 3`?**
  _High betweenness centrality (0.129) - this node is a cross-community bridge._
- **What connects `UUID`, `Time`, `UUID` to the rest of the system?**
  _4 weakly-connected nodes found - possible documentation gaps or missing edges._