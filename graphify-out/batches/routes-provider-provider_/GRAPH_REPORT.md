# Graph Report - apps/web-vite/app/routes/_authenticated._provider.provider_*  (2026-06-02)

## Corpus Check
- 8 files · ~1,047 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 29 nodes · 21 edges · 8 communities (2 shown, 6 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_routes-provider-provider_ 0|routes-provider-provider_ 0]]
- [[_COMMUNITY_routes-provider-provider_ 1|routes-provider-provider_ 1]]
- [[_COMMUNITY_routes-provider-provider_ 2|routes-provider-provider_ 2]]
- [[_COMMUNITY_routes-provider-provider_ 3|routes-provider-provider_ 3]]
- [[_COMMUNITY_routes-provider-provider_ 4|routes-provider-provider_ 4]]
- [[_COMMUNITY_routes-provider-provider_ 5|routes-provider-provider_ 5]]
- [[_COMMUNITY_routes-provider-provider_ 6|routes-provider-provider_ 6]]
- [[_COMMUNITY_routes-provider-provider_ 7|routes-provider-provider_ 7]]

## God Nodes (most connected - your core abstractions)
1. `webRuntime` - 1 edges
2. `Route` - 1 edges
3. `webRuntime` - 1 edges
4. `defaultPatientTableInput` - 1 edges
5. `Route` - 1 edges
6. `webRuntime` - 1 edges
7. `Route` - 1 edges
8. `webRuntime` - 1 edges
9. `UuidSchema` - 1 edges
10. `Route` - 1 edges

## Surprising Connections (you probably didn't know these)
- None detected - all connections are within the same source files.

## Import Cycles
- None detected.

## Communities (8 total, 6 thin omitted)

### Community 0 - "routes-provider-provider_ 0"
Cohesion: 0.40
Nodes (3): Route, UuidSchema, webRuntime

### Community 1 - "routes-provider-provider_ 1"
Cohesion: 0.50
Nodes (3): defaultPatientTableInput, Route, webRuntime

## Knowledge Gaps
- **15 isolated node(s):** `webRuntime`, `Route`, `webRuntime`, `defaultPatientTableInput`, `Route` (+10 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **What connects `webRuntime`, `Route`, `webRuntime` to the rest of the system?**
  _15 weakly-connected nodes found - possible documentation gaps or missing edges._