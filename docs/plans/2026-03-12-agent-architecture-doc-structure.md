# Agent Architecture Docs Split Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Create a structured documentation package for the agent architecture under `docs/architecture/agents/` without moving existing source content yet.

**Architecture:** Keep `AGENT-ARCHITECTURE.md` as the current source of truth while introducing a navigable folder of focused documents. Each new file owns one concern so future edits are isolated and the existing long-form document can be migrated incrementally.

**Tech Stack:** Markdown, repository docs conventions

---

### Task 1: Create the architecture docs index

**Files:**
- Create: `docs/architecture/agents/README.md`

**Step 1: Write the index structure**

Add:
- scope and intent
- reading order
- document map
- status legend

**Step 2: Keep migration non-destructive**

State that detailed content still lives in `AGENT-ARCHITECTURE.md` until migrated.

### Task 2: Create focused architecture documents

**Files:**
- Create: `docs/architecture/agents/orchestrator-overview.md`
- Create: `docs/architecture/agents/sub-agent-registry.md`
- Create: `docs/architecture/agents/request-lifecycle.md`
- Create: `docs/architecture/agents/access-control.md`
- Create: `docs/architecture/agents/tenant-isolation.md`
- Create: `docs/architecture/agents/voice-workflows.md`
- Create: `docs/architecture/agents/escalation-and-safety.md`
- Create: `docs/architecture/agents/security-and-compliance.md`
- Create: `docs/architecture/agents/observability-and-resilience.md`
- Create: `docs/architecture/agents/model-governance.md`
- Create: `docs/architecture/agents/implementation-status.md`

**Step 1: Define ownership per file**

Each file should include:
- purpose
- in-scope topics
- out-of-scope topics
- section headings for future migration

**Step 2: Add migration markers**

Each file should explicitly label current content state as one of:
- `Implemented`
- `Planned`
- `Target`

### Task 3: Preserve a clean migration path

**Files:**
- Create: `docs/architecture/agents/*.md`

**Step 1: Add source references**

Each scaffold should reference the corresponding concern in `AGENT-ARCHITECTURE.md`.

**Step 2: Avoid duplicate truth**

Do not copy the detailed architecture content yet. Keep the new docs as structure-first scaffolds.
