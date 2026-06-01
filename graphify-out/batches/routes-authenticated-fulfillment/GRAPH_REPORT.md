# Graph Report - apps/web-vite/app/routes/_authenticated._fulfillment*  (2026-06-02)

## Corpus Check
- 14 files · ~5,962 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 78 nodes · 77 edges · 16 communities (4 shown, 12 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_routes-authenticated-fulfillment 0|routes-authenticated-fulfillment 0]]
- [[_COMMUNITY_routes-authenticated-fulfillment 1|routes-authenticated-fulfillment 1]]
- [[_COMMUNITY_routes-authenticated-fulfillment 2|routes-authenticated-fulfillment 2]]
- [[_COMMUNITY_routes-authenticated-fulfillment 3|routes-authenticated-fulfillment 3]]
- [[_COMMUNITY_routes-authenticated-fulfillment 4|routes-authenticated-fulfillment 4]]
- [[_COMMUNITY_routes-authenticated-fulfillment 5|routes-authenticated-fulfillment 5]]
- [[_COMMUNITY_routes-authenticated-fulfillment 6|routes-authenticated-fulfillment 6]]
- [[_COMMUNITY_routes-authenticated-fulfillment 7|routes-authenticated-fulfillment 7]]
- [[_COMMUNITY_routes-authenticated-fulfillment 8|routes-authenticated-fulfillment 8]]
- [[_COMMUNITY_routes-authenticated-fulfillment 9|routes-authenticated-fulfillment 9]]
- [[_COMMUNITY_routes-authenticated-fulfillment 10|routes-authenticated-fulfillment 10]]
- [[_COMMUNITY_routes-authenticated-fulfillment 11|routes-authenticated-fulfillment 11]]
- [[_COMMUNITY_routes-authenticated-fulfillment 12|routes-authenticated-fulfillment 12]]
- [[_COMMUNITY_routes-authenticated-fulfillment 13|routes-authenticated-fulfillment 13]]
- [[_COMMUNITY_routes-authenticated-fulfillment 14|routes-authenticated-fulfillment 14]]
- [[_COMMUNITY_routes-authenticated-fulfillment 15|routes-authenticated-fulfillment 15]]

## God Nodes (most connected - your core abstractions)
1. `timeAgo()` - 4 edges
2. `QueueItemRow()` - 4 edges
3. `AlertRow()` - 4 edges
4. `QueueItemRow()` - 4 edges
5. `typeIconBg()` - 3 edges
6. `QueueItemSheet()` - 3 edges
7. `timeAgo()` - 3 edges
8. `typeIconBg()` - 3 edges
9. `QueueItemSheet()` - 3 edges
10. `queuePriorityAccent()` - 2 edges

## Surprising Connections (you probably didn't know these)
- `AlertRow()` --calls--> `timeAgo()`  [EXTRACTED]
  _authenticated._fulfillment.fulfillment.lazy.tsx → _authenticated._fulfillment.fulfillment.lazy.tsx  _Bridges community 2 → community 8_

## Import Cycles
- None detected.

## Communities (16 total, 12 thin omitted)

### Community 0 - "routes-authenticated-fulfillment 0"
Cohesion: 0.13
Nodes (13): DEMO_QUEUE, NOW, QueueItemRow(), QueueItemSheet(), queuePriorityAccent(), Route, STATUS_LABELS, StatusFilter (+5 more)

### Community 1 - "routes-authenticated-fulfillment 1"
Cohesion: 0.17
Nodes (5): DEMO_BOARD, NOW, Route, TYPE_LABELS, TypeFilter

### Community 2 - "routes-authenticated-fulfillment 2"
Cohesion: 0.50
Nodes (5): QueueItemRow(), QueueItemSheet(), queuePriorityAccent(), timeAgo(), typeIconBg()

### Community 8 - "routes-authenticated-fulfillment 8"
Cohesion: 0.67
Nodes (3): alertIconBg(), AlertRow(), alertTypeLabel()

## Knowledge Gaps
- **33 isolated node(s):** `webRuntime`, `Route`, `webRuntime`, `Route`, `Route` (+28 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `AlertRow()` connect `routes-authenticated-fulfillment 8` to `routes-authenticated-fulfillment 1`, `routes-authenticated-fulfillment 2`?**
  _High betweenness centrality (0.001) - this node is a cross-community bridge._
- **Why does `timeAgo()` connect `routes-authenticated-fulfillment 2` to `routes-authenticated-fulfillment 8`, `routes-authenticated-fulfillment 1`?**
  _High betweenness centrality (0.000) - this node is a cross-community bridge._
- **Why does `QueueItemRow()` connect `routes-authenticated-fulfillment 2` to `routes-authenticated-fulfillment 1`?**
  _High betweenness centrality (0.000) - this node is a cross-community bridge._
- **What connects `webRuntime`, `Route`, `webRuntime` to the rest of the system?**
  _33 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `routes-authenticated-fulfillment 0` be split into smaller, more focused modules?**
  _Cohesion score 0.13450292397660818 - nodes in this community are weakly interconnected._