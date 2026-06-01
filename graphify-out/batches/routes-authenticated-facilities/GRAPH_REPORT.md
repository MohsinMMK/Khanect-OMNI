# Graph Report - apps/web-vite/app/routes/_authenticated._facilities*  (2026-06-02)

## Corpus Check
- 15 files · ~4,737 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 64 nodes · 60 edges · 17 communities (3 shown, 14 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_routes-authenticated-facilities 0|routes-authenticated-facilities 0]]
- [[_COMMUNITY_routes-authenticated-facilities 1|routes-authenticated-facilities 1]]
- [[_COMMUNITY_routes-authenticated-facilities 2|routes-authenticated-facilities 2]]
- [[_COMMUNITY_routes-authenticated-facilities 3|routes-authenticated-facilities 3]]
- [[_COMMUNITY_routes-authenticated-facilities 4|routes-authenticated-facilities 4]]
- [[_COMMUNITY_routes-authenticated-facilities 5|routes-authenticated-facilities 5]]
- [[_COMMUNITY_routes-authenticated-facilities 6|routes-authenticated-facilities 6]]
- [[_COMMUNITY_routes-authenticated-facilities 7|routes-authenticated-facilities 7]]
- [[_COMMUNITY_routes-authenticated-facilities 8|routes-authenticated-facilities 8]]
- [[_COMMUNITY_routes-authenticated-facilities 9|routes-authenticated-facilities 9]]
- [[_COMMUNITY_routes-authenticated-facilities 10|routes-authenticated-facilities 10]]
- [[_COMMUNITY_routes-authenticated-facilities 11|routes-authenticated-facilities 11]]
- [[_COMMUNITY_routes-authenticated-facilities 12|routes-authenticated-facilities 12]]
- [[_COMMUNITY_routes-authenticated-facilities 13|routes-authenticated-facilities 13]]
- [[_COMMUNITY_routes-authenticated-facilities 14|routes-authenticated-facilities 14]]
- [[_COMMUNITY_routes-authenticated-facilities 15|routes-authenticated-facilities 15]]
- [[_COMMUNITY_routes-authenticated-facilities 16|routes-authenticated-facilities 16]]

## God Nodes (most connected - your core abstractions)
1. `JobCard()` - 5 edges
2. `inferCategory()` - 4 edges
3. `categoryPillClass()` - 4 edges
4. `formatDueTime()` - 4 edges
5. `JobDetailSheet()` - 4 edges
6. `now` - 3 edges
7. `formatRelative()` - 3 edges
8. `CategoryIcon()` - 2 edges
9. `priorityAccentClass()` - 2 edges
10. `webRuntime` - 1 edges

## Surprising Connections (you probably didn't know these)
- `JobCard()` --calls--> `categoryPillClass()`  [EXTRACTED]
  _authenticated._facilities.facilities.lazy.tsx → _authenticated._facilities.facilities.lazy.tsx  _Bridges community 3 → community 1_

## Import Cycles
- None detected.

## Communities (17 total, 14 thin omitted)

### Community 0 - "routes-authenticated-facilities 0"
Cohesion: 0.15
Nodes (6): DEMO_JOBS, PRIORITY_ORDER, Route, SortKey, StatusFilter, webRuntime

### Community 1 - "routes-authenticated-facilities 1"
Cohesion: 0.50
Nodes (5): formatDueTime(), formatRelative(), JobCard(), now, priorityAccentClass()

### Community 3 - "routes-authenticated-facilities 3"
Cohesion: 0.67
Nodes (4): CategoryIcon(), categoryPillClass(), inferCategory(), JobDetailSheet()

## Knowledge Gaps
- **28 isolated node(s):** `webRuntime`, `Route`, `webRuntime`, `Route`, `Route` (+23 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **14 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `JobCard()` connect `routes-authenticated-facilities 1` to `routes-authenticated-facilities 0`, `routes-authenticated-facilities 3`?**
  _High betweenness centrality (0.001) - this node is a cross-community bridge._
- **Why does `formatDueTime()` connect `routes-authenticated-facilities 1` to `routes-authenticated-facilities 0`, `routes-authenticated-facilities 3`?**
  _High betweenness centrality (0.001) - this node is a cross-community bridge._
- **Why does `inferCategory()` connect `routes-authenticated-facilities 3` to `routes-authenticated-facilities 0`?**
  _High betweenness centrality (0.001) - this node is a cross-community bridge._
- **What connects `webRuntime`, `Route`, `webRuntime` to the rest of the system?**
  _28 weakly-connected nodes found - possible documentation gaps or missing edges._