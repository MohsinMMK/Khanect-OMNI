# Graph Report - infra livekit observability docker terraform  (2026-06-02)

## Corpus Check
- 2 files · ~1,147 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 20 nodes · 18 edges · 6 communities (2 shown, 4 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_infra-livekit-observability 0|infra-livekit-observability 0]]
- [[_COMMUNITY_infra-livekit-observability 1|infra-livekit-observability 1]]
- [[_COMMUNITY_infra-livekit-observability 2|infra-livekit-observability 2]]
- [[_COMMUNITY_infra-livekit-observability 3|infra-livekit-observability 3]]
- [[_COMMUNITY_infra-livekit-observability 4|infra-livekit-observability 4]]
- [[_COMMUNITY_infra-livekit-observability 5|infra-livekit-observability 5]]

## God Nodes (most connected - your core abstractions)
1. `dashboard` - 12 edges
2. `time` - 3 edges
3. `templating` - 2 edges
4. `annotations` - 2 edges
5. `server` - 1 edges
6. `uid` - 1 edges
7. `tags` - 1 edges
8. `timezone` - 1 edges
9. `schemaVersion` - 1 edges
10. `refresh` - 1 edges

## Surprising Connections (you probably didn't know these)
- None detected - all connections are within the same source files.

## Import Cycles
- None detected.

## Communities (6 total, 4 thin omitted)

### Community 0 - "infra-livekit-observability 0"
Cohesion: 0.22
Nodes (9): dashboard, id, panels, refresh, schemaVersion, tags, timezone, title (+1 more)

### Community 1 - "infra-livekit-observability 1"
Cohesion: 0.67
Nodes (3): time, from, to

## Knowledge Gaps
- **14 isolated node(s):** `server`, `id`, `uid`, `title`, `tags` (+9 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `dashboard` connect `infra-livekit-observability 0` to `infra-livekit-observability 1`, `infra-livekit-observability 3`, `infra-livekit-observability 4`, `infra-livekit-observability 5`?**
  _High betweenness centrality (0.760) - this node is a cross-community bridge._
- **Why does `time` connect `infra-livekit-observability 1` to `infra-livekit-observability 0`?**
  _High betweenness centrality (0.181) - this node is a cross-community bridge._
- **Why does `templating` connect `infra-livekit-observability 4` to `infra-livekit-observability 0`?**
  _High betweenness centrality (0.094) - this node is a cross-community bridge._
- **What connects `server`, `id`, `uid` to the rest of the system?**
  _14 weakly-connected nodes found - possible documentation gaps or missing edges._