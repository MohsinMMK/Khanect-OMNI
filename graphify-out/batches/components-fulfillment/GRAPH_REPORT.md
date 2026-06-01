# Graph Report - apps/web-vite/app/components/fulfillment/**/*  (2026-06-02)

## Corpus Check
- 4 files · ~455 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 8 nodes · 8 edges · 2 communities (1 shown, 1 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_components-fulfillment 0|components-fulfillment 0]]
- [[_COMMUNITY_components-fulfillment 1|components-fulfillment 1]]

## God Nodes (most connected - your core abstractions)
1. `AdjustStockDialog()` - 2 edges
2. `QueueTypeBadge()` - 2 edges
3. `mockRuntime` - 1 edges
4. `Props` - 1 edges

## Surprising Connections (you probably didn't know these)
- None detected - all connections are within the same source files.

## Import Cycles
- None detected.

## Communities (2 total, 1 thin omitted)

### Community 0 - "components-fulfillment 0"
Cohesion: 0.50
Nodes (3): AdjustStockDialog(), Props, mockRuntime

## Knowledge Gaps
- **2 isolated node(s):** `mockRuntime`, `Props`
  These have ≤1 connection - possible missing edges or undocumented components.
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **What connects `mockRuntime`, `Props` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._