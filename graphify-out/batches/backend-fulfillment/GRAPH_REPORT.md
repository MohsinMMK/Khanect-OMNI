# Graph Report - services/backend/fulfillment/**/*  (2026-06-02)

## Corpus Check
- 11 files · ~7,421 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 115 nodes · 244 edges · 13 communities (9 shown, 4 thin omitted)
- Extraction: 91% EXTRACTED · 9% INFERRED · 0% AMBIGUOUS · INFERRED: 22 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_backend-fulfillment 0|backend-fulfillment 0]]
- [[_COMMUNITY_backend-fulfillment 1|backend-fulfillment 1]]
- [[_COMMUNITY_backend-fulfillment 2|backend-fulfillment 2]]
- [[_COMMUNITY_backend-fulfillment 3|backend-fulfillment 3]]
- [[_COMMUNITY_backend-fulfillment 4|backend-fulfillment 4]]
- [[_COMMUNITY_backend-fulfillment 5|backend-fulfillment 5]]
- [[_COMMUNITY_backend-fulfillment 6|backend-fulfillment 6]]
- [[_COMMUNITY_backend-fulfillment 7|backend-fulfillment 7]]
- [[_COMMUNITY_backend-fulfillment 8|backend-fulfillment 8]]
- [[_COMMUNITY_backend-fulfillment 9|backend-fulfillment 9]]
- [[_COMMUNITY_backend-fulfillment 10|backend-fulfillment 10]]
- [[_COMMUNITY_backend-fulfillment 11|backend-fulfillment 11]]
- [[_COMMUNITY_backend-fulfillment 12|backend-fulfillment 12]]

## God Nodes (most connected - your core abstractions)
1. `initService()` - 18 edges
2. `testContext()` - 18 edges
3. `T` - 17 edges
4. `Service` - 15 edges
5. `Context` - 13 edges
6. `requireTenant()` - 13 edges
7. `Context` - 10 edges
8. `QueueItem` - 8 edges
9. `getUserID()` - 8 edges
10. `QueueItem` - 5 edges

## Surprising Connections (you probably didn't know these)
- `TestIsValidFulfillmentType_LabDiagnostic()` --calls--> `IsValidFulfillmentType()`  [INFERRED]
  service_test.go → fulfillment.go
- `TestApproveLabResults()` --calls--> `initService()`  [INFERRED]
  service_test.go → service.go
- `TestCreateLabOrder()` --calls--> `initService()`  [INFERRED]
  service_test.go → service.go
- `TestCreateLabOrder_InvalidPatient()` --calls--> `initService()`  [INFERRED]
  service_test.go → service.go
- `TestCreateLabOrder_InvalidPriority()` --calls--> `initService()`  [INFERRED]
  service_test.go → service.go

## Import Cycles
- None detected.

## Communities (13 total, 4 thin omitted)

### Community 0 - "backend-fulfillment 0"
Cohesion: 0.12
Nodes (24): ApproveLabResults(), CreateLabOrder(), CreateQueueItem(), EnterLabResult(), GetQueueItem(), ApproveLabResultsRequest, Context, CreateLabOrderRequest (+16 more)

### Community 1 - "backend-fulfillment 1"
Cohesion: 0.28
Nodes (22): initService(), Context, strPtr(), TestApproveLabResults(), testContext(), TestCreateLabOrder(), TestCreateLabOrder_InvalidPatient(), TestCreateLabOrder_InvalidPriority() (+14 more)

### Community 2 - "backend-fulfillment 2"
Cohesion: 0.20
Nodes (6): ApproveLabResultsRequest, CreateQueueItemRequest, EnterLabResultRequest, ListLabResultsRequest, QueueItemListCriteria, UpdateQueueItemStatusRequest

### Community 3 - "backend-fulfillment 3"
Cohesion: 0.27
Nodes (10): UUID, LabPanel, LabPanelListResponse, LabPanelTest, LabResult, LabResultListResponse, LabResultsByOrder, PatientLabResultsResponse (+2 more)

### Community 4 - "backend-fulfillment 4"
Cohesion: 0.33
Nodes (6): Context, LabPanelListResponse, LabResultListResponse, PatientLabResultsResponse, UUID, requireTenant()

### Community 5 - "backend-fulfillment 5"
Cohesion: 0.31
Nodes (8): FulfillmentPriority, FulfillmentStatus, FulfillmentType, IsValidFulfillmentPriority(), IsValidFulfillmentStatus(), IsValidFulfillmentType(), QueueItem, QueueItemListResponse

### Community 6 - "backend-fulfillment 6"
Cohesion: 0.47
Nodes (3): ApproveLabResultsRequest, QueueItem, UpdateQueueItemStatusRequest

### Community 7 - "backend-fulfillment 7"
Cohesion: 0.33
Nodes (5): Database, Service, Logger, QueueItemListCriteria, QueueItemListResponse

### Community 8 - "backend-fulfillment 8"
Cohesion: 0.40
Nodes (4): FulfillmentAuthMiddleware(), Next, Request, Response

## Knowledge Gaps
- **33 isolated node(s):** `CreateQueueItemRequest`, `QueueItemListCriteria`, `QueueItemListResponse`, `UpdateQueueItemStatusRequest`, `CreateLabOrderRequest` (+28 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Service` connect `backend-fulfillment 7` to `backend-fulfillment 1`, `backend-fulfillment 4`, `backend-fulfillment 6`, `backend-fulfillment 9`, `backend-fulfillment 10`, `backend-fulfillment 12`?**
  _High betweenness centrality (0.158) - this node is a cross-community bridge._
- **Why does `initService()` connect `backend-fulfillment 1` to `backend-fulfillment 9`, `backend-fulfillment 7`?**
  _High betweenness centrality (0.121) - this node is a cross-community bridge._
- **Why does `IsValidFulfillmentType()` connect `backend-fulfillment 5` to `backend-fulfillment 1`, `backend-fulfillment 2`?**
  _High betweenness centrality (0.092) - this node is a cross-community bridge._
- **Are the 16 inferred relationships involving `initService()` (e.g. with `TestApproveLabResults()` and `TestCreateLabOrder()`) actually correct?**
  _`initService()` has 16 INFERRED edges - model-reasoned connections that need verification._
- **What connects `CreateQueueItemRequest`, `QueueItemListCriteria`, `QueueItemListResponse` to the rest of the system?**
  _33 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `backend-fulfillment 0` be split into smaller, more focused modules?**
  _Cohesion score 0.12333333333333334 - nodes in this community are weakly interconnected._