# Graph Report - apps/web-vite/e2e  (2026-06-02)

## Corpus Check
- 18 files · ~4,614 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 45 nodes · 54 edges · 10 communities (7 shown, 3 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_web-vite-e2e 0|web-vite-e2e 0]]
- [[_COMMUNITY_web-vite-e2e 1|web-vite-e2e 1]]
- [[_COMMUNITY_web-vite-e2e 2|web-vite-e2e 2]]
- [[_COMMUNITY_web-vite-e2e 3|web-vite-e2e 3]]
- [[_COMMUNITY_web-vite-e2e 4|web-vite-e2e 4]]
- [[_COMMUNITY_web-vite-e2e 5|web-vite-e2e 5]]
- [[_COMMUNITY_web-vite-e2e 6|web-vite-e2e 6]]

## God Nodes (most connected - your core abstractions)
1. `test` - 9 edges
2. `uuid()` - 5 edges
3. `globalSetup()` - 4 edges
4. `loginAs()` - 2 edges
5. `createHospitalContext()` - 2 edges
6. `loadEnvLocal()` - 2 edges
7. `ensureTestUser()` - 2 edges
8. `ensureProfile()` - 2 edges
9. `loadEnvLocal()` - 2 edges
10. `globalTeardown()` - 2 edges

## Surprising Connections (you probably didn't know these)
- `createHospitalContext()` --calls--> `uuid()`  [EXTRACTED]
  fixtures/hospital-context.ts → utils/test-data.ts

## Import Cycles
- None detected.

## Communities (10 total, 3 thin omitted)

### Community 0 - "web-vite-e2e 0"
Cohesion: 0.25
Nodes (5): defaultTestUser, loginAs(), providerTestUser, staffTestUser, TestUser

### Community 1 - "web-vite-e2e 1"
Cohesion: 0.33
Nodes (7): createHospitalContext(), HospitalContext, AppointmentFactoryOptions, createAppointment(), createPatient(), PatientFactoryOptions, uuid()

### Community 3 - "web-vite-e2e 3"
Cohesion: 0.53
Nodes (5): __dirname, ensureProfile(), ensureTestUser(), globalSetup(), loadEnvLocal()

### Community 5 - "web-vite-e2e 5"
Cohesion: 0.67
Nodes (3): __dirname, globalTeardown(), loadEnvLocal()

## Knowledge Gaps
- **12 isolated node(s):** `PUBLIC_PAGES`, `AUTH_PAGES`, `TestUser`, `defaultTestUser`, `providerTestUser` (+7 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `test` connect `web-vite-e2e 2` to `web-vite-e2e 0`, `web-vite-e2e 4`?**
  _High betweenness centrality (0.026) - this node is a cross-community bridge._
- **What connects `PUBLIC_PAGES`, `AUTH_PAGES`, `TestUser` to the rest of the system?**
  _12 weakly-connected nodes found - possible documentation gaps or missing edges._