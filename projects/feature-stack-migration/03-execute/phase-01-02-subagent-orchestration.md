# Phase 01-02 Subagent Orchestration

> Execution Mode: Parallel Waves
>
> Constraint: Runtime supports max 6 concurrent agents
>
> Topology Target: 1 orchestrator + 5 subagents per phase

## Orchestrators
- Phase 01 Orchestrator
- Phase 02 Orchestrator

## Phase 01 Subagents
1. Governance charter and RACI
2. Risk register, escalation SLA, and change control
3. ADR governance and architecture gate model
4. Security governance and no-bypass policy
5. Execution cadence and evidence plumbing

## Phase 02 Subagents
1. DPDP control mapping
2. ABDM mandatory v1 obligations and evidence
3. Encryption, key management, and secrets baseline
4. PHI/PII logging redaction policy
5. Compliance verification suite and pass thresholds

## Parallel Wave Strategy
1. Keep 2 orchestrators active at all times.
2. Fill remaining worker slots with highest-priority subagents.
3. Close completed workers immediately and launch pending workers.
4. Continue until 5 outputs per phase are collected.

## Dependency Enforcement
- Phase 02 may execute preparation in parallel.
- Phase 02 cannot be marked complete before Phase 01 exit-gate sign-off.

## Output Mapping
- Phase 01 synthesized output: `phase-01-execution-packet.md`
- Phase 02 synthesized output: `phase-02-execution-packet.md`
