# Graph Report - services/backend/reports/**/*  (2026-06-02)

## Corpus Check
- 19 files · ~11,156 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 228 nodes · 442 edges · 8 communities
- Extraction: 93% EXTRACTED · 7% INFERRED · 0% AMBIGUOUS · INFERRED: 31 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_backend-reports 0|backend-reports 0]]
- [[_COMMUNITY_backend-reports 1|backend-reports 1]]
- [[_COMMUNITY_backend-reports 2|backend-reports 2]]
- [[_COMMUNITY_backend-reports 3|backend-reports 3]]
- [[_COMMUNITY_backend-reports 4|backend-reports 4]]
- [[_COMMUNITY_backend-reports 5|backend-reports 5]]
- [[_COMMUNITY_backend-reports 6|backend-reports 6]]
- [[_COMMUNITY_backend-reports 7|backend-reports 7]]

## God Nodes (most connected - your core abstractions)
1. `T` - 25 edges
2. `Service` - 23 edges
3. `Context` - 20 edges
4. `requireTenant()` - 17 edges
5. `Context` - 16 edges
6. `testContext()` - 16 edges
7. `T` - 16 edges
8. `UUID` - 14 edges
9. `Time` - 13 edges
10. `initService()` - 12 edges

## Surprising Connections (you probably didn't know these)
- `TestParsePeriod()` --calls--> `ParsePeriod()`  [INFERRED]
  reports_test.go → reports.go
- `TestCalculatePercentage()` --calls--> `CalculatePercentage()`  [INFERRED]
  reports_test.go → reports.go
- `TestRequireTenant()` --calls--> `requireTenant()`  [INFERRED]
  service_test.go → service.go
- `TestGetUserID()` --calls--> `getUserID()`  [INFERRED]
  service_test.go → service.go
- `RunScheduledReports()` --calls--> `initService()`  [INFERRED]
  cron.go → service.go

## Import Cycles
- None detected.

## Communities (8 total, 0 thin omitted)

### Community 0 - "backend-reports 0"
Cohesion: 0.07
Nodes (50): CategorySummary, CategoryUsage, CategoryValuation, DailyMovement, DailyUsage, ForecastDay, ItemUsage, LocationSummary (+42 more)

### Community 1 - "backend-reports 1"
Cohesion: 0.09
Nodes (32): Database, Logger, CalculatePercentage(), NetworkOccupancyData, NetworkOccupancyResponse, NetworkRevenueData, NetworkRevenueResponse, NetworkSatisfactionData (+24 more)

### Community 2 - "backend-reports 2"
Cohesion: 0.08
Nodes (37): CreateScheduledReport(), DeleteScheduledReport(), GenerateInventorySummary(), GenerateLowStockReport(), GenerateStockMovementReport(), GenerateUsageReport(), GenerateValuationReport(), GetBedOccupancyForecast() (+29 more)

### Community 3 - "backend-reports 3"
Cohesion: 0.15
Nodes (26): IsValidReportType(), T, TestCalculatePercentage(), TestCategorySummary(), TestCategoryUsage(), TestCategoryValuation(), TestCreateScheduledReportRequest(), TestDailyMovement() (+18 more)

### Community 4 - "backend-reports 4"
Cohesion: 0.13
Nodes (21): BillingSummaryReport, FormatCurrency(), TestFormatCurrency(), defaultReportPeriod(), formatBillingSummary(), formatInventorySummary(), formatLowStockReport(), formatStockMovementReport() (+13 more)

### Community 5 - "backend-reports 5"
Cohesion: 0.21
Nodes (23): Context, RunScheduledReports(), initService(), Context, T, strPtr(), TestAuditLog(), testContext() (+15 more)

### Community 6 - "backend-reports 6"
Cohesion: 0.40
Nodes (4): Client, Context, NewEmailClientFromEnv(), EmailClient

### Community 7 - "backend-reports 7"
Cohesion: 0.40
Nodes (4): ReportsAuthMiddleware(), Next, Request, Response

## Knowledge Gaps
- **77 isolated node(s):** `Context`, `Client`, `Context`, `InventorySummaryReport`, `LowStockReport` (+72 more)
  These have ≤1 connection - possible missing edges or undocumented components.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `FormatCurrency()` connect `backend-reports 4` to `backend-reports 0`?**
  _High betweenness centrality (0.184) - this node is a cross-community bridge._
- **Why does `IsValidReportType()` connect `backend-reports 3` to `backend-reports 0`, `backend-reports 1`?**
  _High betweenness centrality (0.176) - this node is a cross-community bridge._
- **Why does `Service` connect `backend-reports 1` to `backend-reports 5`?**
  _High betweenness centrality (0.160) - this node is a cross-community bridge._
- **What connects `Context`, `Client`, `Context` to the rest of the system?**
  _77 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `backend-reports 0` be split into smaller, more focused modules?**
  _Cohesion score 0.07058823529411765 - nodes in this community are weakly interconnected._
- **Should `backend-reports 1` be split into smaller, more focused modules?**
  _Cohesion score 0.09098039215686274 - nodes in this community are weakly interconnected._
- **Should `backend-reports 2` be split into smaller, more focused modules?**
  _Cohesion score 0.08108108108108109 - nodes in this community are weakly interconnected._