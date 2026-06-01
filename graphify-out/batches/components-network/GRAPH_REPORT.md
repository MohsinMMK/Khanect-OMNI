# Graph Report - apps/web-vite/app/components/network/**/*  (2026-06-02)

## Corpus Check
- 3 files · ~800 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 10 nodes · 8 edges · 3 communities (1 shown, 2 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_components-network 0|components-network 0]]
- [[_COMMUNITY_components-network 1|components-network 1]]
- [[_COMMUNITY_components-network 2|components-network 2]]

## God Nodes (most connected - your core abstractions)
1. `formatCurrency()` - 2 edges
2. `NetworkRevenueTable()` - 2 edges
3. `NetworkOccupancyChartProps` - 1 edges
4. `NetworkRevenueTableProps` - 1 edges
5. `NetworkSatisfactionChartProps` - 1 edges

## Surprising Connections (you probably didn't know these)
- None detected - all connections are within the same source files.

## Import Cycles
- None detected.

## Communities (3 total, 2 thin omitted)

### Community 0 - "components-network 0"
Cohesion: 0.67
Nodes (3): formatCurrency(), NetworkRevenueTable(), NetworkRevenueTableProps

## Knowledge Gaps
- **3 isolated node(s):** `NetworkOccupancyChartProps`, `NetworkRevenueTableProps`, `NetworkSatisfactionChartProps`
  These have ≤1 connection - possible missing edges or undocumented components.
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **What connects `NetworkOccupancyChartProps`, `NetworkRevenueTableProps`, `NetworkSatisfactionChartProps` to the rest of the system?**
  _3 weakly-connected nodes found - possible documentation gaps or missing edges._