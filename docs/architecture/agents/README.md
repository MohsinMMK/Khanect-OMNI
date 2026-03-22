# Agent Architecture Docs

This folder is the concern-based home for Omni Health agent architecture. It replaces the single-document reading experience with focused documents that map more directly to code ownership and review boundaries.

## What this set documents

The docs describe the central orchestrator model, specialized sub-agents, request routing, tenant isolation, authorization, voice workflows, escalation rules, compliance controls, observability, resilience, model governance, and implementation status for the Omni Health multi-tenant hospital platform.

## Current status (2026-03-23)

- Milestone v2.16 complete (all 18 phases). All 5 agent types implemented with role-based access control.
- LiveKit voice gateway deployed to staging. Full pipeline: STT (Sarvam) -> LLM (Genkit/Anthropic/Google) -> TTS (Sarvam).
- Original `AGENT-ARCHITECTURE.md` is preserved as the long-form reference; these focused docs are the primary reference.
- Future edits should prefer the focused docs in this folder.

## Status legend

- `Implemented`: exists in code today
- `Planned`: intended next work already described by the architecture
- `Target`: desired steady-state architecture for the full agent platform

## Suggested reading order

1. `orchestrator-overview.md`
2. `sub-agent-registry.md`
3. `request-lifecycle.md`
4. `access-control.md`
5. `tenant-isolation.md`
6. `voice-workflows.md`
7. `escalation-and-safety.md`
8. `security-and-compliance.md`
9. `observability-and-resilience.md`
10. `model-governance.md`
11. `implementation-status.md`

## Document map

| File | Purpose |
|------|---------|
| `orchestrator-overview.md` | Central orchestrator responsibilities, boundaries, entry points, and core files |
| `sub-agent-registry.md` | Agent catalog, outputs, dispatch rules, and adapter dependencies |
| `request-lifecycle.md` | End-to-end request flow, aggregation, context retention, and async side effects |
| `access-control.md` | Identity, authorization, permission semantics, and role-based access |
| `tenant-isolation.md` | Tenant scoping, claim propagation, adapter validation, and RLS defense-in-depth |
| `voice-workflows.md` | Mobile voice flow, session lifecycle, language routing, and booking through voice |
| `escalation-and-safety.md` | Human handoff, emergency path, safety screening, and prompt-injection controls |
| `security-and-compliance.md` | PII handling, consent, ABDM/DPDP obligations, audit, and retention |
| `observability-and-resilience.md` | Metrics, alerts, logging, fallbacks, scaling, and failure handling |
| `model-governance.md` | Model selection, version pinning, prompts, rollout, and evaluation |
| `implementation-status.md` | Implemented files, planned files, feature flags, deployment notes, and testing |

## Editing rules

1. Keep architecture decisions in the focused file that owns the concern.
2. Mark uncertain or future behavior as `Planned` or `Target`, not `Implemented`.
3. Avoid duplicating the same normative rule in multiple files unless one file links to the other as the authority.
4. When a section becomes implementation-specific enough to deserve its own ADR, link the ADR and keep this folder as the architecture overview layer.
