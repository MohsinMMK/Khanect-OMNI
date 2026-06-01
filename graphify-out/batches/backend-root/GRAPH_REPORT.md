# Graph Report - services/backend root files  (2026-06-02)

## Corpus Check
- 3 files · ~294 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 44 nodes · 47 edges · 9 communities
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_backend-root 0|backend-root 0]]
- [[_COMMUNITY_backend-root 1|backend-root 1]]
- [[_COMMUNITY_backend-root 2|backend-root 2]]
- [[_COMMUNITY_backend-root 3|backend-root 3]]
- [[_COMMUNITY_backend-root 4|backend-root 4]]
- [[_COMMUNITY_backend-root 5|backend-root 5]]
- [[_COMMUNITY_backend-root 6|backend-root 6]]
- [[_COMMUNITY_backend-root 7|backend-root 7]]

## God Nodes (most connected - your core abstractions)
1. `secrets` - 8 edges
2. `targets` - 5 edges
3. `metadata` - 4 edges
4. `auth` - 4 edges
5. `cwd` - 4 edges
6. `command` - 4 edges
7. `security` - 3 edges
8. `test` - 3 edges
9. `options` - 3 edges
10. `build` - 3 edges

## Surprising Connections (you probably didn't know these)
- None detected - all connections are within the same source files.

## Import Cycles
- None detected.

## Communities (9 total, 0 thin omitted)

### Community 0 - "backend-root 0"
Cohesion: 0.25
Nodes (8): secrets, ABDMCallbackKey, ABDMClientID, ABDMClientSecret, LiveKitAPIKey, LiveKitAPISecret, LiveKitURL, SupabaseJWTSecret

### Community 1 - "backend-root 1"
Cohesion: 0.29
Nodes (6): metadata, app_id, env_name, env_type, $schema, sql_servers

### Community 2 - "backend-root 2"
Cohesion: 0.29
Nodes (7): password, type, username, redis, security, auth, host

### Community 3 - "backend-root 3"
Cohesion: 0.33
Nodes (5): name, projectType, $schema, sourceRoot, tags

### Community 4 - "backend-root 4"
Cohesion: 0.40
Nodes (5): targets, test, typecheck, executor, executor

### Community 5 - "backend-root 5"
Cohesion: 0.67
Nodes (4): command, cwd, options, options

### Community 6 - "backend-root 6"
Cohesion: 0.67
Nodes (3): executor, options, build

### Community 7 - "backend-root 7"
Cohesion: 0.67
Nodes (3): executor, options, lint

## Knowledge Gaps
- **25 isolated node(s):** `$schema`, `app_id`, `env_name`, `env_type`, `sql_servers` (+20 more)
  These have ≤1 connection - possible missing edges or undocumented components.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `secrets` connect `backend-root 0` to `backend-root 1`?**
  _High betweenness centrality (0.132) - this node is a cross-community bridge._
- **Why does `targets` connect `backend-root 4` to `backend-root 3`, `backend-root 6`, `backend-root 7`?**
  _High betweenness centrality (0.128) - this node is a cross-community bridge._
- **Why does `redis` connect `backend-root 2` to `backend-root 1`?**
  _High betweenness centrality (0.100) - this node is a cross-community bridge._
- **What connects `$schema`, `app_id`, `env_name` to the rest of the system?**
  _25 weakly-connected nodes found - possible documentation gaps or missing edges._