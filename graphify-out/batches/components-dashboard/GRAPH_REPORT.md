# Graph Report - apps/web-vite/app/components/dashboard/**/*  (2026-06-02)

## Corpus Check
- 30 files · ~10,611 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 141 nodes · 193 edges · 14 communities (13 shown, 1 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_components-dashboard 0|components-dashboard 0]]
- [[_COMMUNITY_components-dashboard 1|components-dashboard 1]]
- [[_COMMUNITY_components-dashboard 2|components-dashboard 2]]
- [[_COMMUNITY_components-dashboard 3|components-dashboard 3]]
- [[_COMMUNITY_components-dashboard 4|components-dashboard 4]]
- [[_COMMUNITY_components-dashboard 5|components-dashboard 5]]
- [[_COMMUNITY_components-dashboard 6|components-dashboard 6]]
- [[_COMMUNITY_components-dashboard 7|components-dashboard 7]]
- [[_COMMUNITY_components-dashboard 8|components-dashboard 8]]
- [[_COMMUNITY_components-dashboard 9|components-dashboard 9]]
- [[_COMMUNITY_components-dashboard 10|components-dashboard 10]]
- [[_COMMUNITY_components-dashboard 11|components-dashboard 11]]
- [[_COMMUNITY_components-dashboard 12|components-dashboard 12]]
- [[_COMMUNITY_components-dashboard 13|components-dashboard 13]]

## God Nodes (most connected - your core abstractions)
1. `KpiMetricCard()` - 5 edges
2. `normalize()` - 4 edges
3. `formatWaitTime()` - 3 edges
4. `AverageWaitTimeCard()` - 3 edges
5. `DashboardGridItem()` - 3 edges
6. `DepartmentOccupancyCard()` - 3 edges
7. `DepartmentRevenueCard()` - 3 edges
8. `InpatientOverviewCard()` - 3 edges
9. `RecentActivityWidget()` - 3 edges
10. `TimePeriod` - 2 edges

## Surprising Connections (you probably didn't know these)
- None detected - all connections are within the same source files.

## Import Cycles
- None detected.

## Communities (14 total, 1 thin omitted)

### Community 0 - "components-dashboard 0"
Cohesion: 0.12
Nodes (17): AlertsFeedWidget(), severityConfig, AppointmentsTodayWidget(), webRuntime, BedAvailabilityWidget(), BedAvailabilityWidgetProps, KpiMetricCard(), Medication (+9 more)

### Community 1 - "components-dashboard 1"
Cohesion: 0.17
Nodes (10): DashboardGrid(), DashboardGridProps, MOCK_LAYOUT, WIDGET_PROPS, DashboardGridItem(), DashboardGridItemProps, timeAgo(), WidgetDragHandle() (+2 more)

### Community 2 - "components-dashboard 2"
Cohesion: 0.16
Nodes (11): BAR_PATTERNS, DEPARTMENT_BREAKDOWN, formatInpatientValue(), InpatientOverviewCard(), InpatientOverviewCardProps, InpatientOverviewDatum, MonthDetailSheetProps, SortOption (+3 more)

### Community 3 - "components-dashboard 3"
Cohesion: 0.31
Nodes (8): AverageWaitTimeCard(), AverageWaitTimeCardProps, AverageWaitTimeDatum, formatWaitTime(), PERIOD_LABELS, MOCK_DATA, TimePeriod, WaitTimeTooltipContent()

### Community 4 - "components-dashboard 4"
Cohesion: 0.24
Nodes (8): CIRCLE_COLORS, DepartmentRevenueCard(), DepartmentRevenueCardProps, DepartmentRevenueDatum, formatRevenue(), PERIOD_MULTIPLIERS, PeriodOption, MOCK_DATA

### Community 5 - "components-dashboard 5"
Cohesion: 0.27
Nodes (8): AreaChart(), BarsChart(), ChartKind, DEFAULT_SERIES, GroupedBarsChart(), KpiMetricCardProps, normalize(), TrendTone

### Community 6 - "components-dashboard 6"
Cohesion: 0.25
Nodes (4): DepartmentOccupancyCard(), DepartmentOccupancyCardProps, DepartmentOccupancyItem, ViewOption

### Community 7 - "components-dashboard 7"
Cohesion: 0.22
Nodes (8): LabOrder, labOrders, LabOrderType, LabPriority, LabResultsWidget(), LabStatus, priorityConfig, statusConfig

### Community 8 - "components-dashboard 8"
Cohesion: 0.25
Nodes (6): InventoryAlert, InventoryAlertWidget(), mockAlerts, Severity, severityConfig, severityOrder

### Community 9 - "components-dashboard 9"
Cohesion: 0.29
Nodes (5): ActivityItem, ActivityType, mockActivities, RecentActivityWidget(), typeConfig

### Community 10 - "components-dashboard 10"
Cohesion: 0.29
Nodes (6): Article, CATEGORIES, Category, CATEGORY_STYLES, HealthEducationWidget(), MOCK_ARTICLES

### Community 11 - "components-dashboard 11"
Cohesion: 0.29
Nodes (4): MetricCardProps, patients, PatientVitals, PatientVitalsWidget()

### Community 12 - "components-dashboard 12"
Cohesion: 0.50
Nodes (3): WidgetPicker(), WidgetPickerProps, WIDGET_REGISTRY

## Knowledge Gaps
- **65 isolated node(s):** `MOCK_DATA`, `AverageWaitTimeCardProps`, `PERIOD_LABELS`, `MOCK_LAYOUT`, `WIDGET_PROPS` (+60 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `AverageWaitTimeCard()` connect `components-dashboard 3` to `components-dashboard 0`?**
  _High betweenness centrality (0.013) - this node is a cross-community bridge._
- **Why does `DepartmentRevenueCard()` connect `components-dashboard 4` to `components-dashboard 0`?**
  _High betweenness centrality (0.013) - this node is a cross-community bridge._
- **What connects `MOCK_DATA`, `AverageWaitTimeCardProps`, `PERIOD_LABELS` to the rest of the system?**
  _65 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `components-dashboard 0` be split into smaller, more focused modules?**
  _Cohesion score 0.12307692307692308 - nodes in this community are weakly interconnected._