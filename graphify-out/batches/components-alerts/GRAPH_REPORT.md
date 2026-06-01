# Graph Report - apps/web-vite/app/components/alerts/**/*  (2026-06-02)

## Corpus Check
- 1 files · ~1,296 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 17 nodes · 16 edges · 1 communities
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_components-alerts 0|components-alerts 0]]

## God Nodes (most connected - your core abstractions)
1. `MetricKey` - 1 edges
2. `Condition` - 1 edges
3. `ActionKey` - 1 edges
4. `AlertRule` - 1 edges
5. `MockReading` - 1 edges
6. `METRIC_LABELS` - 1 edges
7. `METRIC_UNITS` - 1 edges
8. `ACTION_LABELS` - 1 edges
9. `ACTION_VARIANTS` - 1 edges
10. `DEFAULT_RULES` - 1 edges

## Surprising Connections (you probably didn't know these)
- None detected - all connections are within the same source files.

## Import Cycles
- None detected.

## Communities (1 total, 0 thin omitted)

### Community 0 - "components-alerts 0"
Cohesion: 0.12
Nodes (11): ACTION_LABELS, ACTION_VARIANTS, ActionKey, AlertRule, Condition, DEFAULT_RULES, METRIC_LABELS, METRIC_UNITS (+3 more)

## Knowledge Gaps
- **11 isolated node(s):** `MetricKey`, `Condition`, `ActionKey`, `AlertRule`, `MockReading` (+6 more)
  These have ≤1 connection - possible missing edges or undocumented components.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **What connects `MetricKey`, `Condition`, `ActionKey` to the rest of the system?**
  _11 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `components-alerts 0` be split into smaller, more focused modules?**
  _Cohesion score 0.11764705882352941 - nodes in this community are weakly interconnected._