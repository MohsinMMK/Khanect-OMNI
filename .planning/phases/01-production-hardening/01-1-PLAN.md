---
plan_id: 01-1
phase: 1
phase_name: Production Hardening
gap_closure: false
objective: Add meaningful automated coverage for the Go job queue so core transitions stop shipping unverified.
req_ids: [HARDEN-01, DOC-01]
---

<context>
Dependencies: None
Blocks: 01-3
Autonomous: true
</context>

<execution>

## Files To Read

- `services/backend/jobs/service.go`
- `services/backend/jobs/repository.go`
- `services/backend/jobs/worker.go`
- `services/backend/jobs/types.go`
- `services/backend/jobs/migrations/001_jobs_tables.up.sql`
- representative backend tests such as `services/backend/agent/notification_queue_test.go`

## Task 1: Choose The Smallest Testable Seam

Prompt:
Inspect the jobs package and decide whether the fastest reliable coverage should be:
- repository-focused integration tests against the jobs database,
- worker-focused unit tests with a fake repository seam,
- or a hybrid that adds a small internal interface for dispatch and state transitions.

Output:
- a brief implementation note inside the summary explaining the chosen seam and why it is the lowest-risk option.

## Task 2: Add High-Value Queue Coverage

Prompt:
Implement tests that cover the highest-value production transitions rather than trying to prove every SQL branch at once.

Minimum target coverage:
- enqueue persists sane defaults or expected payload behavior
- dequeue claims a pending job correctly
- fail transitions to retry or terminal failed state depending on attempts
- missing handler path marks a job failed
- successful handler path marks a job completed

Notes:
- Prefer table-driven tests where it improves clarity.
- If a seam is introduced, keep it narrow and internal to the jobs package.
- Do not broaden this into a queue redesign.

## Task 3: Verify The Package Through Repo-Standard Commands

Prompt:
Run the relevant Go verification commands and confirm the new coverage works through the existing backend toolchain.

Preferred commands:
- `cd services/backend && go test ./...`
- if needed, a narrower package-level test command while iterating

</execution>

<verification>
- [ ] `services/backend/jobs/` contains real automated tests
- [ ] Core queue transitions are covered by tests, not only indirect coverage from other packages
- [ ] `go test ./...` passes from `services/backend`
- [ ] Any seam introduced stays narrow and does not redesign the jobs package
</verification>
