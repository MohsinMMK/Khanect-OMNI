# Graph Report - scripts  (2026-06-02)

## Corpus Check
- 13 files · ~6,967 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 131 nodes · 223 edges · 12 communities (9 shown, 3 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 2 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_scripts 0|scripts 0]]
- [[_COMMUNITY_scripts 1|scripts 1]]
- [[_COMMUNITY_scripts 2|scripts 2]]
- [[_COMMUNITY_scripts 3|scripts 3]]
- [[_COMMUNITY_scripts 4|scripts 4]]
- [[_COMMUNITY_scripts 5|scripts 5]]
- [[_COMMUNITY_scripts 6|scripts 6]]
- [[_COMMUNITY_scripts 7|scripts 7]]
- [[_COMMUNITY_scripts 8|scripts 8]]
- [[_COMMUNITY_scripts 9|scripts 9]]

## God Nodes (most connected - your core abstractions)
1. `main()` - 16 edges
2. `dedupeTupleKeys()` - 10 edges
3. `validateMobileReleaseReadiness()` - 9 edges
4. `normalizeText()` - 9 edges
5. `validateOpenFgaReleaseReadiness()` - 8 edges
6. `buildAppointmentTupleKeys()` - 8 edges
7. `collectResults()` - 8 edges
8. `scanFile()` - 7 edges
9. `buildPatientTupleKeys()` - 7 edges
10. `buildFindings()` - 6 edges

## Surprising Connections (you probably didn't know these)
- `validateMobileReleaseReadiness()` --calls--> `fileExists()`  [INFERRED]
  lib/release-readiness.mjs → audit-cleanup-candidates.mjs
- `validateOpenFgaReleaseReadiness()` --calls--> `fileExists()`  [INFERRED]
  lib/release-readiness.mjs → audit-cleanup-candidates.mjs
- `collectResults()` --calls--> `validateOpenFgaReleaseReadiness()`  [EXTRACTED]
  preflight-release-readiness.mjs → lib/release-readiness.mjs
- `collectResults()` --calls--> `validateMobileReleaseReadiness()`  [EXTRACTED]
  preflight-release-readiness.mjs → lib/release-readiness.mjs

## Import Cycles
- None detected.

## Communities (12 total, 3 thin omitted)

### Community 0 - "scripts 0"
Cohesion: 0.19
Nodes (28): buildAppointmentTupleKeys(), buildDomainTenantTupleKeys(), buildHeaders(), buildPatientTupleKeys(), buildStoreUrl(), buildTenantTupleKeysFromRbac(), createOpenFgaConfig(), createSupabaseAdminClient() (+20 more)

### Community 1 - "scripts 1"
Cohesion: 0.14
Nodes (21): fileExists(), createResult(), finalizeResult(), hasValue(), normalizeText(), toRepoPath(), validateMobileReleaseReadiness(), validateOpenFgaReleaseReadiness() (+13 more)

### Community 2 - "scripts 2"
Cohesion: 0.17
Nodes (20): checkDeploymentWorkflows(), checkInfraConfigs(), __dirname, error(), ERRORS, EXCLUDED_PATHS, __filename, getTrackedFiles() (+12 more)

### Community 3 - "scripts 3"
Cohesion: 0.17
Nodes (12): args, buildFindings(), collectWorkspacePackages(), __dirname, EVIDENCE_TIERS, findDependencyConsumers(), findings, findRootScripts() (+4 more)

### Community 4 - "scripts 4"
Cohesion: 0.33
Nodes (11): buildHeaders(), checkModelPublished(), checkServerHealth(), checkTupleSync(), createOpenFgaConfig(), getFlag(), hasValue(), main() (+3 more)

### Community 5 - "scripts 5"
Cohesion: 0.29
Nodes (6): args, callbackBaseUrl, cases, envIndex, requiredEnvVars, timestamp

### Community 6 - "scripts 6"
Cohesion: 0.40
Nodes (5): __dirname, FGA_PATH, JSON_PATH, main(), normalizeModel()

## Knowledge Gaps
- **38 isolated node(s):** `args`, `envIndex`, `requiredEnvVars`, `callbackBaseUrl`, `timestamp` (+33 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `fileExists()` connect `scripts 1` to `scripts 3`?**
  _High betweenness centrality (0.048) - this node is a cross-community bridge._
- **What connects `args`, `envIndex`, `requiredEnvVars` to the rest of the system?**
  _38 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `scripts 1` be split into smaller, more focused modules?**
  _Cohesion score 0.14153846153846153 - nodes in this community are weakly interconnected._