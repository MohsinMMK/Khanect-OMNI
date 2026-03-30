# Cleanup Audit Schema

This directory holds the evidence used by milestone `v3.1 Codebase Simplification`.

## Purpose

The cleanup audit exists to prevent unsafe deletion. Every later cleanup phase should start from these inventories instead of guessing what is dead.

## Evidence Tiers

| Evidence Tier | Meaning |
|---------------|---------|
| `runtime-backed` | The section is referenced by a supported runtime path, deployment path, or operator wrapper |
| `build-backed` | The section is referenced by package manifests, verification scripts, or alternate task entrypoints, but is not yet proven to be the primary runtime path |
| `candidate-only` | No meaningful root script, package-consumer, or deployment evidence was found yet; deeper review required before deletion |

## Status Values

| Status | Meaning |
|--------|---------|
| `supported` | Active and intentionally retained |
| `keep` | Not a cleanup candidate based on current evidence |
| `review` | Needs more section-level analysis before any action |
| `ambiguous` | Conflicting evidence exists; preserve until the supported path is proven |
| `candidate` | Plausible cleanup target, but still requires verification before removal |
| `blocked` | Cannot be removed because a protected dependency or unresolved ambiguity still exists |
| `protected` | Tied to compliance, deployment, auth, carryover, or another no-regression surface |

## Required Columns For Section Inventories

Every section report should use a table with these columns:

| Path or Group | Current Role | Evidence Tier | Status | Reason / Dependency | Verification |
|---------------|--------------|---------------|--------|---------------------|--------------|

## Section Order

Cleanup proceeds in this order:

1. shared packages and workspace tooling
2. web surfaces
3. mobile surfaces
4. backend and AI services

## Rules

- Import reachability alone is not enough to delete a path.
- If milestone history and current runtime wiring disagree, the path is `ambiguous` until proven otherwise.
- Auth, tenant isolation, deploy, compliance, external callback, and carryover-related paths are `protected` unless a replacement path is verified first.
- A `candidate` row must always include a concrete verification command.
