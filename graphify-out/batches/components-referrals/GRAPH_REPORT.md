# Graph Report - apps/web-vite/app/components/referrals/**/*  (2026-06-02)

## Corpus Check
- 6 files · ~2,381 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 24 nodes · 27 edges · 3 communities
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_components-referrals 0|components-referrals 0]]
- [[_COMMUNITY_components-referrals 1|components-referrals 1]]
- [[_COMMUNITY_components-referrals 2|components-referrals 2]]

## God Nodes (most connected - your core abstractions)
1. `ReferralDetailSheet()` - 4 edges
2. `CreateReferralModal()` - 2 edges
3. `formatDate()` - 2 edges
4. `ReferralsPanel()` - 2 edges
5. `mockHospitals` - 1 edges
6. `CreateReferralModalProps` - 1 edges
7. `mockReferral` - 1 edges
8. `ReferralDetailSheetProps` - 1 edges
9. `mockReferral` - 1 edges
10. `ReferralListProps` - 1 edges

## Surprising Connections (you probably didn't know these)
- None detected - all connections are within the same source files.

## Import Cycles
- None detected.

## Communities (3 total, 0 thin omitted)

### Community 0 - "components-referrals 0"
Cohesion: 0.28
Nodes (4): formatDate(), ReferralDetailSheet(), ReferralDetailSheetProps, mockReferral

### Community 1 - "components-referrals 1"
Cohesion: 0.25
Nodes (3): ReferralListProps, ReferralsPanel(), mockReferral

### Community 2 - "components-referrals 2"
Cohesion: 0.40
Nodes (3): CreateReferralModal(), CreateReferralModalProps, mockHospitals

## Knowledge Gaps
- **6 isolated node(s):** `mockHospitals`, `CreateReferralModalProps`, `mockReferral`, `ReferralDetailSheetProps`, `mockReferral` (+1 more)
  These have ≤1 connection - possible missing edges or undocumented components.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ReferralDetailSheet()` connect `components-referrals 0` to `components-referrals 1`?**
  _High betweenness centrality (0.077) - this node is a cross-community bridge._
- **What connects `mockHospitals`, `CreateReferralModalProps`, `mockReferral` to the rest of the system?**
  _6 weakly-connected nodes found - possible documentation gaps or missing edges._