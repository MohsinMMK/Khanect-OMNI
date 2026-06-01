# Graph Report - services/backend/jobs/**/*  (2026-06-02)

## Corpus Check
- 12 files · ~3,232 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 118 nodes · 191 edges · 10 communities
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 11 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_backend-jobs 0|backend-jobs 0]]
- [[_COMMUNITY_backend-jobs 1|backend-jobs 1]]
- [[_COMMUNITY_backend-jobs 2|backend-jobs 2]]
- [[_COMMUNITY_backend-jobs 3|backend-jobs 3]]
- [[_COMMUNITY_backend-jobs 4|backend-jobs 4]]
- [[_COMMUNITY_backend-jobs 5|backend-jobs 5]]
- [[_COMMUNITY_backend-jobs 6|backend-jobs 6]]
- [[_COMMUNITY_backend-jobs 7|backend-jobs 7]]
- [[_COMMUNITY_backend-jobs 8|backend-jobs 8]]
- [[_COMMUNITY_backend-jobs 9|backend-jobs 9]]

## God Nodes (most connected - your core abstractions)
1. `Worker` - 13 edges
2. `Repository` - 9 edges
3. `Context` - 8 edges
4. `NewWorker()` - 8 edges
5. `makeTestJob()` - 7 edges
6. `Service` - 7 edges
7. `requireTenant()` - 6 edges
8. `initService()` - 6 edges
9. `fakeWorkerRepository` - 6 edges
10. `EnqueueJob()` - 5 edges

## Surprising Connections (you probably didn't know these)
- `initService()` --calls--> `NewRepository()`  [INFERRED]
  service.go → repository.go
- `initService()` --calls--> `NewWorker()`  [INFERRED]
  service.go → worker.go
- `TestWorkerDispatchCompletesSuccessfulHandler()` --calls--> `NewWorker()`  [INFERRED]
  worker_test.go → worker.go
- `TestWorkerDispatchFailsWhenHandlerIsMissing()` --calls--> `NewWorker()`  [INFERRED]
  worker_test.go → worker.go
- `TestWorkerDispatchMarksHandlerFailuresForRetry()` --calls--> `NewWorker()`  [INFERRED]
  worker_test.go → worker.go

## Import Cycles
- None detected.

## Communities (10 total, 0 thin omitted)

### Community 0 - "backend-jobs 0"
Cohesion: 0.23
Nodes (10): Database, queryExecutor, Repository, rowScanner, sqldbExecutor, Context, ExecResult, Job (+2 more)

### Community 1 - "backend-jobs 1"
Cohesion: 0.20
Nodes (14): fakeExecResult, fakeRow, Job, T, makeTestJob(), TestRepositoryDequeueReturnsClaimedJob(), TestRepositoryEnqueueNormalizesNilPayload(), TestRepositoryFailTransitions() (+6 more)

### Community 2 - "backend-jobs 2"
Cohesion: 0.17
Nodes (13): EnqueueJob(), Context, EnqueueRequest, EnqueueResponse, HandlerFunc, RegisterJobHandler(), getDefaultService(), HandlerFunc (+5 more)

### Community 3 - "backend-jobs 3"
Cohesion: 0.23
Nodes (8): Duration, HandlerFunc, Worker, workerRepository, RWMutex, Context, Job, NewWorker()

### Community 4 - "backend-jobs 4"
Cohesion: 0.24
Nodes (8): CancelJobResponse, Context, EnqueueRequest, EnqueueResponse, GetJobResponse, Service, UUID, requireTenant()

### Community 5 - "backend-jobs 5"
Cohesion: 0.24
Nodes (9): CancelJob(), Enqueue(), GetJobStatus(), CancelJobResponse, Context, EnqueueRequest, EnqueueResponse, GetJobResponse (+1 more)

### Community 6 - "backend-jobs 6"
Cohesion: 0.42
Nodes (8): CancelJobResponse, EnqueueRequest, EnqueueResponse, GetJobResponse, Job, JobStatus, Time, UUID

### Community 7 - "backend-jobs 7"
Cohesion: 0.52
Nodes (4): fakeWorkerRepository, Context, Job, UUID

### Community 8 - "backend-jobs 8"
Cohesion: 0.47
Nodes (4): fakeQueryExecutor, Context, ExecResult, rowScanner

### Community 9 - "backend-jobs 9"
Cohesion: 0.40
Nodes (4): JobsAuthMiddleware(), Next, Request, Response

## Knowledge Gaps
- **25 isolated node(s):** `Context`, `EnqueueRequest`, `EnqueueResponse`, `HandlerFunc`, `EnqueueRequest` (+20 more)
  These have ≤1 connection - possible missing edges or undocumented components.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `NewWorker()` connect `backend-jobs 3` to `backend-jobs 1`, `backend-jobs 2`?**
  _High betweenness centrality (0.276) - this node is a cross-community bridge._
- **Why does `initService()` connect `backend-jobs 2` to `backend-jobs 0`, `backend-jobs 3`?**
  _High betweenness centrality (0.188) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `NewWorker()` (e.g. with `initService()` and `TestWorkerDispatchCompletesSuccessfulHandler()`) actually correct?**
  _`NewWorker()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **Are the 3 inferred relationships involving `makeTestJob()` (e.g. with `TestWorkerDispatchCompletesSuccessfulHandler()` and `TestWorkerDispatchFailsWhenHandlerIsMissing()`) actually correct?**
  _`makeTestJob()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `Context`, `EnqueueRequest`, `EnqueueResponse` to the rest of the system?**
  _25 weakly-connected nodes found - possible documentation gaps or missing edges._