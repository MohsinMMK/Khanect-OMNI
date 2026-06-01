# Graph Report - apps/web-vite/app/components/tables/**/*  (2026-06-02)

## Corpus Check
- 8 files · ~9,010 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 51 nodes · 46 edges · 9 communities (2 shown, 7 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_components-tables 0|components-tables 0]]
- [[_COMMUNITY_components-tables 1|components-tables 1]]
- [[_COMMUNITY_components-tables 2|components-tables 2]]
- [[_COMMUNITY_components-tables 3|components-tables 3]]
- [[_COMMUNITY_components-tables 4|components-tables 4]]
- [[_COMMUNITY_components-tables 5|components-tables 5]]
- [[_COMMUNITY_components-tables 6|components-tables 6]]
- [[_COMMUNITY_components-tables 8|components-tables 8]]

## God Nodes (most connected - your core abstractions)
1. `isLowStock()` - 2 edges
2. `stockTone()` - 2 edges
3. `FulfillmentInventoryTable()` - 2 edges
4. `webRuntime` - 1 edges
5. `FACILITIES_HISTORY_DEFAULT_INPUT` - 1 edges
6. `futureDate` - 1 edges
7. `queryClient` - 1 edges
8. `webRuntime` - 1 edges
9. `FULFILLMENT_INVENTORY_DEFAULT_INPUT` - 1 edges
10. `PatientsTableProps` - 1 edges

## Surprising Connections (you probably didn't know these)
- None detected - all connections are within the same source files.

## Import Cycles
- None detected.

## Communities (9 total, 7 thin omitted)

### Community 5 - "components-tables 5"
Cohesion: 0.40
Nodes (3): FulfillmentInventoryTable(), futureDate, queryClient

## Knowledge Gaps
- **13 isolated node(s):** `webRuntime`, `FACILITIES_HISTORY_DEFAULT_INPUT`, `futureDate`, `queryClient`, `webRuntime` (+8 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **7 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **What connects `webRuntime`, `FACILITIES_HISTORY_DEFAULT_INPUT`, `futureDate` to the rest of the system?**
  _13 weakly-connected nodes found - possible documentation gaps or missing edges._