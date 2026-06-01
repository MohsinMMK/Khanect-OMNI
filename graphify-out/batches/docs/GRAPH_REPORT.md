# Graph Report - docs  (2026-06-02)

## Corpus Check
- 50 files · ~98,786 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 383 nodes · 369 edges · 29 communities (28 shown, 1 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_docs 0|docs 0]]
- [[_COMMUNITY_docs 1|docs 1]]
- [[_COMMUNITY_docs 2|docs 2]]
- [[_COMMUNITY_docs 3|docs 3]]
- [[_COMMUNITY_docs 4|docs 4]]
- [[_COMMUNITY_docs 5|docs 5]]
- [[_COMMUNITY_docs 6|docs 6]]
- [[_COMMUNITY_docs 7|docs 7]]
- [[_COMMUNITY_docs 8|docs 8]]
- [[_COMMUNITY_docs 9|docs 9]]
- [[_COMMUNITY_docs 10|docs 10]]
- [[_COMMUNITY_docs 11|docs 11]]
- [[_COMMUNITY_docs 12|docs 12]]
- [[_COMMUNITY_docs 13|docs 13]]
- [[_COMMUNITY_docs 14|docs 14]]
- [[_COMMUNITY_docs 15|docs 15]]
- [[_COMMUNITY_docs 16|docs 16]]
- [[_COMMUNITY_docs 17|docs 17]]
- [[_COMMUNITY_docs 18|docs 18]]
- [[_COMMUNITY_docs 19|docs 19]]
- [[_COMMUNITY_docs 20|docs 20]]
- [[_COMMUNITY_docs 21|docs 21]]
- [[_COMMUNITY_docs 22|docs 22]]
- [[_COMMUNITY_docs 23|docs 23]]
- [[_COMMUNITY_docs 24|docs 24]]
- [[_COMMUNITY_docs 25|docs 25]]
- [[_COMMUNITY_docs 26|docs 26]]
- [[_COMMUNITY_docs 27|docs 27]]
- [[_COMMUNITY_docs 28|docs 28]]

## God Nodes (most connected - your core abstractions)
1. `New Developer Setup Guide` - 9 edges
2. `API Documentation` - 9 edges
3. `System Architecture` - 9 edges
4. `Authentication & Security` - 9 edges
5. `Database Schema Documentation` - 9 edges
6. `Research: Go Backend Testing Best Practices for Hospital Management Systems` - 9 edges
7. `Accessibility & Motion` - 9 edges
8. `Components & Patterns` - 9 edges
9. `Design System Index` - 9 edges
10. `Left Sidebar` - 9 edges

## Surprising Connections (you probably didn't know these)
- `docs/10-system` --references--> `API Documentation`  [EXTRACTED]
  docs/10-system → docs/10-system/api.md  _Bridges community 1 → community 12_
- `docs/20-design` --references--> `Accessibility & Motion`  [EXTRACTED]
  docs/20-design → docs/20-design/accessibility.md  _Bridges community 3 → community 13_
- `docs/20-design` --references--> `Design System Index`  [EXTRACTED]
  docs/20-design → docs/20-design/index.md  _Bridges community 3 → community 14_
- `docs/20-design` --references--> `Left Sidebar`  [EXTRACTED]
  docs/20-design → docs/20-design/left-sidebar.md  _Bridges community 3 → community 15_
- `docs/20-design` --references--> `Mobile Design Reference`  [EXTRACTED]
  docs/20-design → docs/20-design/mobile.md  _Bridges community 3 → community 25_

## Import Cycles
- None detected.

## Communities (29 total, 1 thin omitted)

### Community 0 - "docs 0"
Cohesion: 0.06
Nodes (35): docs/40-plans, Admin Dashboard Grid Layout Implementation Plan, Task 1: Restructure the dashboard content grid, Enterprise Test Upgrade, Source: 2026-04-20-enterprise-test-upgrade.md, Sprint 1: Foundation + Security (Weeks 1â€“2), Task 1: Diagnose Backend Compile Error, Task 2: Fix `referrals/types.go` â€” Replace `map[string]any` (+27 more)

### Community 1 - "docs 1"
Cohesion: 0.07
Nodes (28): docs/10-system, System Architecture, Architectural Rules, Core Files, Core Responsibilities, Entry Points, Failure Ownership, Orchestrator Overview (+20 more)

### Community 2 - "docs 2"
Cohesion: 0.07
Nodes (28): docs/30-runbooks, Deployment & Infra Operations, 1. Start Gotenberg (Docker), 2. Apply Supabase Storage Migrations, 3. Verify Backend Env, Environment Variables, File Path Conventions, Local Development (+20 more)

### Community 3 - "docs 3"
Cohesion: 0.08
Nodes (26): docs/20-design, Components & Patterns, Card and Surface Composition, Common Checks, Composition Rules, Current Inventory, Form Composition, Icon Contract (+18 more)

### Community 4 - "docs 4"
Cohesion: 0.09
Nodes (23): docs/_archive, Auth/Session Compatibility Checklist — web-vite Migration, Authentication Flows, Authorization, Cookie Configuration, Pre-Cutover Verification, Security Headers, Session Handling (+15 more)

### Community 5 - "docs 5"
Cohesion: 0.11
Nodes (19): docs/40-plans/reviews, Phase Review Artifacts, Review: v0.16 Patient Portal (commit 0a65f37c), Blocker, Correct (with evidence), Fixed (issues already present in codebase pattern but still worth noting), Note, Review Findings (+11 more)

### Community 6 - "docs 6"
Cohesion: 0.11
Nodes (19): docs/50-audits, Dependency Audit — 2026-05-30, Executive Summary, Go Backend, JS/Web/Packages, Mobile / Expo, Priority 0 — Fix Before Production Changes, Priority 1 — Dependency Cleanup (+11 more)

### Community 7 - "docs 7"
Cohesion: 0.13
Nodes (15): docs/coverage, Backend Coverage Baseline — v0.8, Current Snapshot (2026-05-08), Running Coverage Locally, Target, Dependency Audit — Khanect OMNI, Backend Go (services/backend), Commands to Apply (+7 more)

### Community 8 - "docs 8"
Cohesion: 0.13
Nodes (15): docs/security, BYPASSRLS Gap Analysis, Remediation Plan (Post-v0.8), Risk, Status, Step 1: Connection-level tenant context middleware, Step 2: Separate DB role for background workers, Step 3: Remove BYPASSRLS from application role (+7 more)

### Community 9 - "docs 9"
Cohesion: 0.18
Nodes (11): docs/10-system/testing, Testing Reference, Research: Go Backend Testing Best Practices for Hospital Management Systems, 1. Go Test Coverage Tools, 2. Table-Driven Test Patterns for Go APIs, 3. Mocking SQL / Database in Go Tests, 4. Encore.go Testing Patterns, 5. Achieving 80%+ Coverage on Critical Paths (+3 more)

### Community 10 - "docs 10"
Cohesion: 0.20
Nodes (10): docs/00-start, New Developer Setup Guide, 1. Clone the Repository, 2. Install Dependencies, Optional but Recommended, Prerequisites, Required Software, Step-by-Step Setup (+2 more)

### Community 11 - "docs 11"
Cohesion: 0.20
Nodes (10): docs/40-plans/retrospectives, Progress Report — Khanect OMNI Autonomous Delivery, Date: 2026-05-10, Final Status: v0.8 → v0.50 COMPLETE, Next Steps, Project Statistics, Status: **ALL MILESTONES COMPLETE** 🎉, v0.50 Deliverables (+2 more)

### Community 12 - "docs 12"
Cohesion: 0.22
Nodes (9): API Documentation, Appointments Service, Auth Service Endpoints, Authentication, Create Appointment, Create Patient, List Patients, Patients Service (+1 more)

### Community 13 - "docs 13"
Cohesion: 0.22
Nodes (9): Accessibility & Motion, Key Principles (POUR), Operable, Overview, Perceivable, Quick Links, Source: README.md, Understandable (+1 more)

### Community 14 - "docs 14"
Cohesion: 0.22
Nodes (9): Design System Index, Core Source Files, Current Shell Constants, Current Shell Model, Next Docs To Open, Quick Jump, Route and Persona Notes, Semantic UI Contract (+1 more)

### Community 15 - "docs 15"
Cohesion: 0.22
Nodes (9): Left Sidebar, Current Behavior, Current Structure, Overview, Persona Nav Summary, Persona Relationship, Route-Level Integration, Verified Against (+1 more)

### Community 16 - "docs 16"
Cohesion: 0.22
Nodes (9): Facilities Screen Specs, Active Alerts Section, Empty State, Header, Page Composition, Purpose, Resolved Section, Source: alerts.md (+1 more)

### Community 17 - "docs 17"
Cohesion: 0.22
Nodes (9): Fulfillment Screen Specs, Actions, Alert List, Header, Page Composition, Purpose, Screen States, Source: alerts.md (+1 more)

### Community 18 - "docs 18"
Cohesion: 0.22
Nodes (9): Patient Mobile Screen Specs, Appointment Card, Composition, Key Dependencies, Navigation Notes, Platform Considerations, Purpose, Source: appointments.md (+1 more)

### Community 19 - "docs 19"
Cohesion: 0.22
Nodes (9): Provider Screen Specs, Data Queries, Implementation, Inline Sub-Components, Key Behaviors, Layout Structure, Purpose, Related Docs (+1 more)

### Community 20 - "docs 20"
Cohesion: 0.22
Nodes (9): Staff Mobile Screen Specs, Alert Card, Composition, Key Dependencies, Navigation Notes, Platform Considerations, Purpose, Severity Colors (+1 more)

### Community 21 - "docs 21"
Cohesion: 0.22
Nodes (9): ABDM Operations, Commands, Evidence Locations, Goal, Production, Required Environment, Source: phase-21-callback-smoke.md, Staging (+1 more)

### Community 22 - "docs 22"
Cohesion: 0.22
Nodes (9): ABDM Sandbox Setup Runbook, Health Check, Prerequisites, Run E2E Tests, Step 1: Obtain Sandbox Credentials, Step 2: Configure Environment Variables, Step 3: Expose Callback URLs, Step 4: Verify Configuration (+1 more)

### Community 23 - "docs 23"
Cohesion: 0.22
Nodes (9): Mobile E2E Testing with Maestro, CI Workflow, Debugging, Patient App, Prerequisites, Running Tests, Single Flow, Staff App (+1 more)

### Community 24 - "docs 24"
Cohesion: 0.22
Nodes (9): Docs Reference Refresh Plan, Source: 2026-03-23-docs-reference-refresh.md, Task 1: Create the New `reference-map/` Scaffolding, Task 2: Refresh the Top-Level Entry Docs, Task 3: Rewrite `screen-specs/README.md` Around the Persona Matrix, Task 4: Refresh the Admin Persona Index and Missing High-Value Admin Coverage, Task 5: Refresh Provider, Facilities, and Fulfillment Persona Coverage, Task 6: Add Platform Persona Coverage (+1 more)

### Community 25 - "docs 25"
Cohesion: 0.25
Nodes (8): Mobile Design Reference, Current Mobile Shape, Important Boundary, Open First, Related Docs, Source: quick-reference.md, Source: README.md, Verified Against

### Community 26 - "docs 26"
Cohesion: 0.25
Nodes (8): Frontend Patterns & Reference Maps, Current Status, Practical Rules, Related Docs, Source: configuration.md, Source: README.md, Verified Against, What This Folder Owns

### Community 27 - "docs 27"
Cohesion: 0.25
Nodes (8): docs/mobile, Mobile Error Handling, Adding Error Handling to New Screens, Error Boundary, Global Handler, Offline Queue, Overview, Sentry Configuration

## Knowledge Gaps
- **4 isolated node(s):** `Testing Reference`, `Plan Retrospectives`, `Phase Review Artifacts`, `Coverage & Audit Snapshot`
  These have ≤1 connection - possible missing edges or undocumented components.
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Accessibility & Motion` connect `docs 13` to `docs 3`?**
  _High betweenness centrality (0.012) - this node is a cross-community bridge._
- **Why does `Design System Index` connect `docs 14` to `docs 3`?**
  _High betweenness centrality (0.012) - this node is a cross-community bridge._
- **What connects `Use This When`, `Prerequisites`, `Required Software` to the rest of the system?**
  _323 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `docs 0` be split into smaller, more focused modules?**
  _Cohesion score 0.05714285714285714 - nodes in this community are weakly interconnected._
- **Should `docs 1` be split into smaller, more focused modules?**
  _Cohesion score 0.07142857142857142 - nodes in this community are weakly interconnected._
- **Should `docs 2` be split into smaller, more focused modules?**
  _Cohesion score 0.07142857142857142 - nodes in this community are weakly interconnected._
- **Should `docs 3` be split into smaller, more focused modules?**
  _Cohesion score 0.07692307692307693 - nodes in this community are weakly interconnected._