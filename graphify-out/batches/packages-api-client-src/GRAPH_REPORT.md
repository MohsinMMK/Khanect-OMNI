# Graph Report - packages/api-client/src  (2026-06-02)

## Corpus Check
- 11 files · ~3,275 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 270 nodes · 309 edges · 11 communities (8 shown, 3 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_packages-api-client-src 0|packages-api-client-src 0]]
- [[_COMMUNITY_packages-api-client-src 1|packages-api-client-src 1]]
- [[_COMMUNITY_packages-api-client-src 2|packages-api-client-src 2]]
- [[_COMMUNITY_packages-api-client-src 3|packages-api-client-src 3]]
- [[_COMMUNITY_packages-api-client-src 4|packages-api-client-src 4]]
- [[_COMMUNITY_packages-api-client-src 5|packages-api-client-src 5]]
- [[_COMMUNITY_packages-api-client-src 6|packages-api-client-src 6]]
- [[_COMMUNITY_packages-api-client-src 8|packages-api-client-src 8]]
- [[_COMMUNITY_packages-api-client-src 9|packages-api-client-src 9]]
- [[_COMMUNITY_packages-api-client-src 10|packages-api-client-src 10]]

## God Nodes (most connected - your core abstractions)
1. `compilerOptions` - 12 edges
2. `scripts` - 6 edges
3. `targets` - 6 edges
4. `command` - 5 edges
5. `engines` - 3 edges
6. `exports` - 3 edges
7. `build` - 3 edges
8. `lint` - 3 edges
9. `typecheck` - 3 edges
10. `test` - 3 edges

## Surprising Connections (you probably didn't know these)
- None detected - all connections are within the same source files.

## Import Cycles
- None detected.

## Communities (11 total, 3 thin omitted)

### Community 0 - "packages-api-client-src 0"
Cohesion: 0.02
Nodes (95): abdmAuditListInputSchema, AbdmConsentCreateInput, AbdmConsentListInput, abdmConsentListInputSchema, AbdmConsentPollInput, abdmConsentPollInputSchema, abdmConsentRequestInputSchema, abdmConsentRevokeInputSchema (+87 more)

### Community 1 - "packages-api-client-src 1"
Cohesion: 0.02
Nodes (85): appointmentStatusSchema, MobileAlert, mobileAlertSchema, MobileAlertsListResponse, mobileAlertsListResponseSchema, mobileBillingInvoiceSchema, mobileBillingPaymentSchema, mobileBillingSummarySchema (+77 more)

### Community 2 - "packages-api-client-src 2"
Cohesion: 0.09
Nodes (23): default, dependencies, @trpc/client, @trpc/server, zod, devDependencies, typescript, engines (+15 more)

### Community 3 - "packages-api-client-src 3"
Cohesion: 0.10
Nodes (22): executor, options, executor, options, executor, options, name, command (+14 more)

### Community 4 - "packages-api-client-src 4"
Cohesion: 0.14
Nodes (12): clockInResponseSchema, clockOutResponseSchema, createShiftInputSchema, shiftListResponseSchema, shiftSchema, shiftStatusSchema, shiftTypeSchema, MobileAppRouter (+4 more)

### Community 5 - "packages-api-client-src 5"
Cohesion: 0.12
Nodes (15): compilerOptions, declaration, esModuleInterop, forceConsistentCasingInFileNames, module, moduleResolution, outDir, rootDir (+7 more)

### Community 6 - "packages-api-client-src 6"
Cohesion: 0.50
Nodes (3): mobilePatientCreateInputSchema, mobileTaskGetInputSchema, scheduleEventCreateInputSchema

## Knowledge Gaps
- **202 isolated node(s):** `name`, `version`, `private`, `node`, `pnpm` (+197 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `MobileAppRouter` connect `packages-api-client-src 4` to `packages-api-client-src 1`?**
  _High betweenness centrality (0.003) - this node is a cross-community bridge._
- **What connects `name`, `version`, `private` to the rest of the system?**
  _202 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `packages-api-client-src 0` be split into smaller, more focused modules?**
  _Cohesion score 0.020833333333333332 - nodes in this community are weakly interconnected._
- **Should `packages-api-client-src 1` be split into smaller, more focused modules?**
  _Cohesion score 0.022988505747126436 - nodes in this community are weakly interconnected._
- **Should `packages-api-client-src 2` be split into smaller, more focused modules?**
  _Cohesion score 0.08695652173913043 - nodes in this community are weakly interconnected._
- **Should `packages-api-client-src 3` be split into smaller, more focused modules?**
  _Cohesion score 0.10276679841897234 - nodes in this community are weakly interconnected._
- **Should `packages-api-client-src 4` be split into smaller, more focused modules?**
  _Cohesion score 0.14166666666666666 - nodes in this community are weakly interconnected._