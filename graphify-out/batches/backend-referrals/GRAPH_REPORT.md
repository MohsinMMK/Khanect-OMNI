# Graph Report - services/backend/referrals/**/*  (2026-06-02)

## Corpus Check
- 10 files · ~5,048 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 134 nodes · 270 edges · 10 communities
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 6 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_backend-referrals 0|backend-referrals 0]]
- [[_COMMUNITY_backend-referrals 1|backend-referrals 1]]
- [[_COMMUNITY_backend-referrals 2|backend-referrals 2]]
- [[_COMMUNITY_backend-referrals 3|backend-referrals 3]]
- [[_COMMUNITY_backend-referrals 4|backend-referrals 4]]
- [[_COMMUNITY_backend-referrals 5|backend-referrals 5]]
- [[_COMMUNITY_backend-referrals 6|backend-referrals 6]]
- [[_COMMUNITY_backend-referrals 7|backend-referrals 7]]
- [[_COMMUNITY_backend-referrals 8|backend-referrals 8]]
- [[_COMMUNITY_backend-referrals 9|backend-referrals 9]]

## God Nodes (most connected - your core abstractions)
1. `newServiceWithFakeDB()` - 24 edges
2. `T` - 21 edges
3. `testContext()` - 19 edges
4. `Context` - 16 edges
5. `fakeRowValues()` - 8 edges
6. `fakeQueryExecutor` - 8 edges
7. `Referral` - 8 edges
8. `rowScanner` - 7 edges
9. `requireTenant()` - 7 edges
10. `TestCreateReferral_Success()` - 6 edges

## Surprising Connections (you probably didn't know these)
- `TestCreateReferral_Success()` --calls--> `testContext()`  [EXTRACTED]
  referral_test.go → referral_test.go  _Bridges community 2 → community 7_
- `TestGetReferral_Success()` --calls--> `testContext()`  [EXTRACTED]
  referral_test.go → referral_test.go  _Bridges community 2 → community 9_
- `TestUpdateReferralStatus_Accept()` --calls--> `testContext()`  [EXTRACTED]
  referral_test.go → referral_test.go  _Bridges community 2 → community 6_
- `TestCreateReferral_Success()` --calls--> `fakeRowValues()`  [EXTRACTED]
  referral_test.go → referral_test.go  _Bridges community 6 → community 7_
- `TestGetReferral_Success()` --calls--> `fakeRowValues()`  [EXTRACTED]
  referral_test.go → referral_test.go  _Bridges community 6 → community 9_

## Import Cycles
- None detected.

## Communities (10 total, 0 thin omitted)

### Community 0 - "backend-referrals 0"
Cohesion: 0.14
Nodes (12): Database, ExecResult, fakeQueryExecutor, fakeTx, rowIterator, rowScanner, sqldbExecutor, sqldbTxWrapper (+4 more)

### Community 1 - "backend-referrals 1"
Cohesion: 0.11
Nodes (13): Logger, dbQueryExecutor, fakeExecResult, fakeRow, fakeRows, Role, getRole(), getUserID() (+5 more)

### Community 2 - "backend-referrals 2"
Cohesion: 0.22
Nodes (19): Context, fakeQueryExecutor, Service, newServiceWithFakeDB(), testContext(), TestCreateReferral_DBError(), TestCreateReferral_PermissionDenied(), TestCreateReferral_TenantRequired() (+11 more)

### Community 3 - "backend-referrals 3"
Cohesion: 0.20
Nodes (12): Context, CreateReferralInput, Referral, ReferralDetail, ReferralListResponse, Service, UpdateReferralStatusInput, UUID (+4 more)

### Community 4 - "backend-referrals 4"
Cohesion: 0.18
Nodes (14): CreateReferral(), GetReferral(), Context, CreateReferralInput, Referral, ReferralDetail, ReferralListResponse, UpdateReferralStatusInput (+6 more)

### Community 5 - "backend-referrals 5"
Cohesion: 0.33
Nodes (10): RawMessage, CreateReferralInput, Referral, ReferralDetail, ReferralListResponse, ReferralPriority, ReferralStatus, UpdateReferralStatusInput (+2 more)

### Community 6 - "backend-referrals 6"
Cohesion: 0.32
Nodes (8): fakeRowValues(), Referral, referralRow(), TestUpdateReferralStatus_Accept(), TestUpdateReferralStatus_Cancel(), TestUpdateReferralStatus_PermissionDenied(), TestUpdateReferralStatus_Reject(), rowScanner

### Community 7 - "backend-referrals 7"
Cohesion: 0.43
Nodes (6): fakeRowErr(), UUID, mustUUID(), TestCreateReferral_Success(), TestGetReferral_NotFound(), TestUpdateReferralStatus_NotFound()

### Community 8 - "backend-referrals 8"
Cohesion: 0.40
Nodes (4): ReferralsAuthMiddleware(), Next, Request, Response

### Community 9 - "backend-referrals 9"
Cohesion: 0.67
Nodes (3): ReferralDetail, referralDetailRow(), TestGetReferral_Success()

## Knowledge Gaps
- **28 isolated node(s):** `CreateReferralInput`, `ListReferralsInput`, `ReferralListResponse`, `ReferralDetail`, `UpdateReferralStatusInput` (+23 more)
  These have ≤1 connection - possible missing edges or undocumented components.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `requireTenant()` connect `backend-referrals 3` to `backend-referrals 0`, `backend-referrals 1`?**
  _High betweenness centrality (0.066) - this node is a cross-community bridge._
- **Why does `Context` connect `backend-referrals 0` to `backend-referrals 1`, `backend-referrals 3`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._
- **What connects `CreateReferralInput`, `ListReferralsInput`, `ReferralListResponse` to the rest of the system?**
  _28 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `backend-referrals 0` be split into smaller, more focused modules?**
  _Cohesion score 0.14285714285714285 - nodes in this community are weakly interconnected._
- **Should `backend-referrals 1` be split into smaller, more focused modules?**
  _Cohesion score 0.11428571428571428 - nodes in this community are weakly interconnected._