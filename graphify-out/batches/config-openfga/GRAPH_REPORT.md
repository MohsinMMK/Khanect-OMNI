# Graph Report - config/openfga  (2026-06-02)

## Corpus Check
- 2 files · ~3,221 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 16 nodes · 14 edges · 3 communities (2 shown, 1 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_config-openfga 0|config-openfga 0]]
- [[_COMMUNITY_config-openfga 1|config-openfga 1]]
- [[_COMMUNITY_config-openfga 2|config-openfga 2]]

## God Nodes (most connected - your core abstractions)
1. `coverageGate` - 4 edges
2. `storeId` - 1 edges
3. `authorizationModelId` - 1 edges
4. `artifactPath` - 1 edges
5. `requiredEnvVars` - 1 edges
6. `optionalEnvVars` - 1 edges
7. `surface` - 1 edges
8. `allowWaivers` - 1 edges
9. `driftBlocksPromotion` - 1 edges
10. `recommendedMode` - 1 edges

## Surprising Connections (you probably didn't know these)
- None detected - all connections are within the same source files.

## Import Cycles
- None detected.

## Communities (3 total, 1 thin omitted)

### Community 0 - "config-openfga 0"
Cohesion: 0.22
Nodes (8): artifactPath, authorizationModelId, manualSteps, optionalEnvVars, recommendedMode, references, requiredEnvVars, storeId

### Community 1 - "config-openfga 1"
Cohesion: 0.50
Nodes (4): coverageGate, allowWaivers, driftBlocksPromotion, surface

## Knowledge Gaps
- **13 isolated node(s):** `storeId`, `authorizationModelId`, `artifactPath`, `requiredEnvVars`, `optionalEnvVars` (+8 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `coverageGate` connect `config-openfga 1` to `config-openfga 0`?**
  _High betweenness centrality (0.286) - this node is a cross-community bridge._
- **What connects `storeId`, `authorizationModelId`, `artifactPath` to the rest of the system?**
  _13 weakly-connected nodes found - possible documentation gaps or missing edges._