# Graph Report - apps/web-vite/app/components/statistics/**/*  (2026-06-02)

## Corpus Check
- 2 files · ~2,944 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 28 nodes · 32 edges · 3 communities (2 shown, 1 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_components-statistics 0|components-statistics 0]]
- [[_COMMUNITY_components-statistics 1|components-statistics 1]]
- [[_COMMUNITY_components-statistics 2|components-statistics 2]]

## God Nodes (most connected - your core abstractions)
1. `StatisticsReportFilters` - 2 edges
2. `StatisticsReportHistoryItem` - 2 edges
3. `StatisticsReportData` - 2 edges
4. `formatCurrency()` - 2 edges
5. `StatisticsReportsDashboard()` - 2 edges
6. `FinancialComplianceSection()` - 2 edges
7. `reportData` - 1 edges
8. `filters` - 1 edges
9. `exportHistory` - 1 edges
10. `StatisticsTrendPoint` - 1 edges

## Surprising Connections (you probably didn't know these)
- None detected - all connections are within the same source files.

## Import Cycles
- None detected.

## Communities (3 total, 1 thin omitted)

### Community 0 - "components-statistics 0"
Cohesion: 0.11
Nodes (10): financeChartConfig, overviewChartConfig, StatisticsAlertItem, StatisticsComplianceSummary, StatisticsDepartmentSummary, StatisticsFinancialSummary, StatisticsKpiCard, StatisticsPersonaSummary (+2 more)

### Community 1 - "components-statistics 1"
Cohesion: 0.25
Nodes (7): StatisticsReportData, StatisticsReportFilters, StatisticsReportHistoryItem, StatisticsReportsDashboard(), exportHistory, filters, reportData

## Knowledge Gaps
- **13 isolated node(s):** `reportData`, `filters`, `exportHistory`, `StatisticsTrendPoint`, `StatisticsKpiCard` (+8 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **What connects `reportData`, `filters`, `exportHistory` to the rest of the system?**
  _13 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `components-statistics 0` be split into smaller, more focused modules?**
  _Cohesion score 0.1111111111111111 - nodes in this community are weakly interconnected._