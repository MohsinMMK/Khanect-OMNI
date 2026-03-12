# Agent Architecture Content Migration Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Move the architecture content from `AGENT-ARCHITECTURE.md` into the focused docs under `docs/architecture/agents/` without changing the original source document yet.

**Architecture:** Reorganize one large architecture document into concern-based documents so ownership, review, and future edits are clearer. Keep `AGENT-ARCHITECTURE.md` untouched during migration to avoid a split-brain source-of-truth problem.

**Tech Stack:** Markdown, repository docs conventions

---

### Task 1: Migrate platform overview content

**Files:**
- Modify: `docs/architecture/agents/README.md`
- Modify: `docs/architecture/agents/orchestrator-overview.md`
- Modify: `docs/architecture/agents/sub-agent-registry.md`

**Step 1:** Rewrite the scaffold files with extracted content grouped by concern.

**Step 2:** Preserve status markers such as `Implemented`, `Planned`, and `Target`.

### Task 2: Migrate flow and control content

**Files:**
- Modify: `docs/architecture/agents/request-lifecycle.md`
- Modify: `docs/architecture/agents/access-control.md`
- Modify: `docs/architecture/agents/tenant-isolation.md`

**Step 1:** Move request, context, access, and isolation details into the matching files.

**Step 2:** Keep examples and matrices where they clarify behavior.

### Task 3: Migrate operational and governance content

**Files:**
- Modify: `docs/architecture/agents/voice-workflows.md`
- Modify: `docs/architecture/agents/escalation-and-safety.md`
- Modify: `docs/architecture/agents/security-and-compliance.md`
- Modify: `docs/architecture/agents/observability-and-resilience.md`
- Modify: `docs/architecture/agents/model-governance.md`
- Modify: `docs/architecture/agents/implementation-status.md`

**Step 1:** Move the remaining operational, compliance, rollout, and model content into the focused docs.

**Step 2:** Leave `AGENT-ARCHITECTURE.md` intact for the next cleanup pass.
