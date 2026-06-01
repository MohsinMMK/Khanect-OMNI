# Graph Report - apps/web-vite/app/components/analytics/**/*  (2026-06-02)

## Corpus Check
- 3 files · ~933 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 13 nodes · 12 edges · 3 communities (2 shown, 1 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_components-analytics 0|components-analytics 0]]
- [[_COMMUNITY_components-analytics 1|components-analytics 1]]
- [[_COMMUNITY_components-analytics 2|components-analytics 2]]

## God Nodes (most connected - your core abstractions)
1. `formatPercent()` - 2 edges
2. `BedOccupancyForecastPanel()` - 2 edges
3. `formatDuration()` - 2 edges
4. `VoiceEscalationMetricsPanel()` - 2 edges
5. `BedOccupancyForecastProps` - 1 edges
6. `RevenueLeakagePanelProps` - 1 edges
7. `VoiceEscalationMetricsProps` - 1 edges

## Surprising Connections (you probably didn't know these)
- None detected - all connections are within the same source files.

## Import Cycles
- None detected.

## Communities (3 total, 1 thin omitted)

### Community 1 - "components-analytics 1"
Cohesion: 0.67
Nodes (3): BedOccupancyForecastPanel(), BedOccupancyForecastProps, formatPercent()

### Community 2 - "components-analytics 2"
Cohesion: 0.67
Nodes (3): formatDuration(), VoiceEscalationMetricsPanel(), VoiceEscalationMetricsProps

## Knowledge Gaps
- **3 isolated node(s):** `BedOccupancyForecastProps`, `RevenueLeakagePanelProps`, `VoiceEscalationMetricsProps`
  These have ≤1 connection - possible missing edges or undocumented components.
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **What connects `BedOccupancyForecastProps`, `RevenueLeakagePanelProps`, `VoiceEscalationMetricsProps` to the rest of the system?**
  _3 weakly-connected nodes found - possible documentation gaps or missing edges._