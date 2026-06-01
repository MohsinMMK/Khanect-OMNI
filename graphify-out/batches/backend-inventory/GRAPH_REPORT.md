# Graph Report - services/backend/inventory/**/*  (2026-06-02)

## Corpus Check
- 12 files · ~7,369 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 122 nodes · 249 edges · 10 communities (9 shown, 1 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 12 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_backend-inventory 0|backend-inventory 0]]
- [[_COMMUNITY_backend-inventory 1|backend-inventory 1]]
- [[_COMMUNITY_backend-inventory 2|backend-inventory 2]]
- [[_COMMUNITY_backend-inventory 3|backend-inventory 3]]
- [[_COMMUNITY_backend-inventory 4|backend-inventory 4]]
- [[_COMMUNITY_backend-inventory 5|backend-inventory 5]]
- [[_COMMUNITY_backend-inventory 6|backend-inventory 6]]
- [[_COMMUNITY_backend-inventory 7|backend-inventory 7]]
- [[_COMMUNITY_backend-inventory 8|backend-inventory 8]]
- [[_COMMUNITY_backend-inventory 9|backend-inventory 9]]

## God Nodes (most connected - your core abstractions)
1. `Service` - 21 edges
2. `Context` - 20 edges
3. `requireTenant()` - 14 edges
4. `Context` - 11 edges
5. `T` - 11 edges
6. `InventoryItem` - 10 edges
7. `getUserID()` - 8 edges
8. `initService()` - 7 edges
9. `InventoryItem` - 7 edges
10. `UUID` - 7 edges

## Surprising Connections (you probably didn't know these)
- `TestAdjustStockRequest_Validation()` --calls--> `IsValidAdjustmentReason()`  [INFERRED]
  inventory_test.go → inventory.go
- `TestIsValidAdjustmentReason()` --calls--> `IsValidAdjustmentReason()`  [INFERRED]
  inventory_test.go → inventory.go
- `TestIsValidStatus()` --calls--> `IsValidStatus()`  [INFERRED]
  inventory_test.go → inventory.go
- `TestAcknowledgeReorderAlert()` --calls--> `initService()`  [INFERRED]
  service_test.go → service.go
- `TestAdjustStock_Success()` --calls--> `initService()`  [INFERRED]
  service_test.go → service.go

## Import Cycles
- None detected.

## Communities (10 total, 1 thin omitted)

### Community 0 - "backend-inventory 0"
Cohesion: 0.11
Nodes (22): AcknowledgeReorderRequest, AdjustStockRequest, CreateInventoryItemRequest, ExpiringItemsCriteria, UUID, InventoryCategory, InventoryItem, InventoryListCriteria (+14 more)

### Community 1 - "backend-inventory 1"
Cohesion: 0.13
Nodes (25): AcknowledgeReorderAlert(), AdjustStock(), CheckReorder(), CreateInventoryItem(), DeleteInventoryItem(), GetExpiringItems(), GetInventoryItem(), GetLowStockItems() (+17 more)

### Community 2 - "backend-inventory 2"
Cohesion: 0.25
Nodes (12): IsValidAdjustmentReason(), T, TestAdjustStockRequest_Validation(), TestCreateInventoryItemRequest_Validation(), TestInventoryItem_GetSetTenantID(), TestInventoryItem_GetStockValue(), TestInventoryItem_NeedsReorder(), TestInventoryItem_Validate() (+4 more)

### Community 3 - "backend-inventory 3"
Cohesion: 0.27
Nodes (6): Context, ExpiringItemsCriteria, ReorderCheckResult, StockAdjustmentListCriteria, StockAdjustmentListResponse, requireTenant()

### Community 4 - "backend-inventory 4"
Cohesion: 0.24
Nodes (6): ReorderCheckResult, getIdempotencyKey(), getUserID(), AcknowledgeReorderRequest, AdjustStockRequest, ReorderAlert

### Community 5 - "backend-inventory 5"
Cohesion: 0.49
Nodes (9): initService(), Context, T, TestAcknowledgeReorderAlert(), TestAdjustStock_Success(), testContext(), TestCreateInventoryItem_IdempotencyKey(), TestCreateInventoryItem_SKUniqueness() (+1 more)

### Community 6 - "backend-inventory 6"
Cohesion: 0.43
Nodes (3): CreateInventoryItemRequest, InventoryItem, UpdateInventoryItemRequest

### Community 7 - "backend-inventory 7"
Cohesion: 0.40
Nodes (4): Database, Service, Logger, UUID

### Community 8 - "backend-inventory 8"
Cohesion: 0.40
Nodes (4): InventoryAuthMiddleware(), Next, Request, Response

## Knowledge Gaps
- **31 isolated node(s):** `CreateInventoryItemRequest`, `UpdateInventoryItemRequest`, `AdjustStockRequest`, `StockAdjustmentListCriteria`, `StockAdjustmentListResponse` (+26 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Service` connect `backend-inventory 7` to `backend-inventory 3`, `backend-inventory 4`, `backend-inventory 5`, `backend-inventory 6`, `backend-inventory 9`?**
  _High betweenness centrality (0.172) - this node is a cross-community bridge._
- **Why does `IsValidAdjustmentReason()` connect `backend-inventory 2` to `backend-inventory 0`, `backend-inventory 4`?**
  _High betweenness centrality (0.140) - this node is a cross-community bridge._
- **Why does `initService()` connect `backend-inventory 5` to `backend-inventory 4`, `backend-inventory 7`?**
  _High betweenness centrality (0.101) - this node is a cross-community bridge._
- **What connects `CreateInventoryItemRequest`, `UpdateInventoryItemRequest`, `AdjustStockRequest` to the rest of the system?**
  _31 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `backend-inventory 0` be split into smaller, more focused modules?**
  _Cohesion score 0.11375661375661375 - nodes in this community are weakly interconnected._
- **Should `backend-inventory 1` be split into smaller, more focused modules?**
  _Cohesion score 0.12615384615384614 - nodes in this community are weakly interconnected._