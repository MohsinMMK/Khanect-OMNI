# Project: Stack Migration Program

> Full cutover migration from current architecture to the new TECH_STACK target.
>
> Timeline: 6-month enterprise track
>
> Data Strategy: Greenfield
>
> Rollout: Pilot then scale
>
> Fallback: Fix-forward

## Goals
- Full web + mobile parity across personas.
- Encore.go backend + FastAPI/Agno AI services in production.
- Self-hosted Supabase BLR1 operational with security controls.
- ABDM mandatory flows live in v1.
- Legacy platform shutdown after final rollout.

## Structure
- 01-discuss/: requirements and compliance.
- 02-plan/: architecture and workstreams.
- 03-execute/: tracker and execution logs.
- 04-verify/: verification matrix and sign-off artifacts.
- phases/: detailed phase specs (01-30).
- evidence/: phase evidence bundles and closure packs.
- services/: project-local service snapshots and references.

## Active Now
- [Program Tracker](./03-execute/program-tracker.md)
- [Verification Matrix](./04-verify/verification-matrix.md)
- [Project Status Summary](./PROJECT-STATUS-SUMMARY.md)
- [Detailed Completion Analysis](./docs/DETAILED-COMPLETION-ANALYSIS-20260228.md)
- [Program Closeout Addendum](./docs/PROGRAM-CLOSEOUT-20260228.md)
- [Runtime Rerun Schedule](./docs/RUNTIME-RERUN-SCHEDULE.md)

## Phase Index
| # | Phase | Window | Status | File |
|---|---|---|---|---|
| 01 | Program Charter And Governance Lock | Week 1 | Complete | [phase-01.md](./phases/phase-01.md) |
| 02 | Compliance And Regulatory Baseline | Week 1-2 | Complete | [phase-02.md](./phases/phase-02.md) |
| 03 | Current-State Inventory And Gap Matrix | Week 2 | Complete | [phase-03.md](./phases/phase-03.md) |
| 04 | Target Architecture ADR Pack | Week 2-3 | Complete | [phase-04.md](./phases/phase-04.md) |
| 05 | Contract-First API Program Setup | Week 3 | Complete | [phase-05.md](./phases/phase-05.md) |
| 06 | DigitalOcean BLR1 Foundation | Week 4 | Complete | [phase-06.md](./phases/phase-06.md) |
| 07 | Self-Hosted Supabase Platform Build | Week 4-5 | Complete | [phase-07.md](./phases/phase-07.md) |
| 08 | Redis And Temporal Workflow Platform | Week 5 | Complete | [phase-08.md](./phases/phase-08.md) |
| 09 | Observability And Incident Baseline | Week 5-6 | Complete | [phase-09.md](./phases/phase-09.md) |
| 10 | Security Baseline And Secrets Program | Week 6 | Complete | [phase-10.md](./phases/phase-10.md) |
| 11 | Auth Integration And JWT Gateway | Week 7 | Complete | [phase-11.md](./phases/phase-11.md) |
| 12 | Tenant Context And RLS Enforcement | Week 7-8 | Complete | [phase-12.md](./phases/phase-12.md) |
| 13 | Patients Domain Service Migration | Week 8-9 | Complete | [phase-13.md](./phases/phase-13.md) |
| 14 | Appointments Domain Service Migration | Week 9-10 | Complete | [phase-14.md](./phases/phase-14.md) |
| 15 | Billing Domain Service Migration | Week 10-11 | Complete | [phase-15.md](./phases/phase-15.md) |
| 16 | Inventory And Reporting Services | Week 11-12 | Complete | [phase-16.md](./phases/phase-16.md) |
| 17 | ABDM Adapter Core Implementation | Week 12-13 | Complete | [phase-17.md](./phases/phase-17.md) |
| 18 | FHIR Mapping And Immutable Audit Trails | Week 13-14 | Complete | [phase-18.md](./phases/phase-18.md) |
| 19 | AI Service Platform Bootstrap | Week 14 | Complete | [phase-19.md](./phases/phase-19.md) |
| 20 | Triage And Booking Agent Delivery | Week 14-15 | Complete | [phase-20.md](./phases/phase-20.md) |
| 21 | Billing, Clinical, And Compliance Agents | Week 15-16 | Complete | [phase-21.md](./phases/phase-21.md) |
| 22 | Web Shell Refactor And Client Contract Pivot | Week 16-17 | Complete | [phase-22.md](./phases/phase-22.md) |
| 23 | Web Persona Parity: Admin And Provider | Week 17-18 | Complete (Documentation) | [phase-23.md](./phases/phase-23.md) |
| 24 | Web Persona Parity: Fulfillment And Facilities | Week 18-19 | Complete (Documentation) | [phase-24.md](./phases/phase-24.md) |
| 25 | Mobile Patient App Migration | Week 19-20 | Complete (Documentation) | [phase-25.md](./phases/phase-25.md) |
| 26 | Mobile Staff App Migration | Week 20-21 | Complete (Documentation) | [phase-26.md](./phases/phase-26.md) |
| 27 | Mobile New-Binary Release Readiness | Week 21-22 | Complete (Documentation) | [phase-27.md](./phases/phase-27.md) |
| 28 | Enterprise Hardening: Performance, Security, Operations | Week 22-24 | Complete (Documentation) | [phase-28.md](./phases/phase-28.md) |
| 29 | Pilot Rollout And Fix-Forward Stabilization | Week 24-25 | Complete (Documentation) | [phase-29.md](./phases/phase-29.md) |
| 30 | Scale Rollout And Legacy Platform Shutdown | Week 26 | Complete (Documentation) | [phase-30.md](./phases/phase-30.md) |

## Current Status
- 30 of 30 phases closed in tracker (100%).
- 22 of 30 phases implementation-complete (73%).
- 8 of 30 phases closed as documentation completion.
- 294 evidence files indexed under `./evidence`.
- Runtime refresh rerun (phases 23-30) executed on 2026-02-28 with PASS outcome: 5 PASS, 0 FAIL, 0 BLOCKED.

## Service Implementation Reference
Primary implementation artifacts for backend domain phases are tracked in root workspace service paths and mapped in evidence:
- `D:\Khanect OMNI\services\backend\patients`
- `D:\Khanect OMNI\services\backend\appointments`
- `D:\Khanect OMNI\services\backend\billing`
- `D:\Khanect OMNI\services\backend\inventory`
- `D:\Khanect OMNI\services\backend\reports`
- `D:\Khanect OMNI\services\backend\abdm`

## Documentation
- [Project Status Summary](./PROJECT-STATUS-SUMMARY.md)
- [Detailed Completion Analysis](./docs/DETAILED-COMPLETION-ANALYSIS-20260228.md)
- [Implementation Mapping (13-17)](./docs/IMPLEMENTATION-MAPPING-13-17-20260228.md)
- [Program Closeout Addendum](./docs/PROGRAM-CLOSEOUT-20260228.md)
- [Runtime Rerun Schedule](./docs/RUNTIME-RERUN-SCHEDULE.md)
- [Verification Matrix](./04-verify/verification-matrix.md)
- [Program Tracker](./03-execute/program-tracker.md)
- [Decision Log](./03-execute/decision-log.md)
- [Risk Register](./03-execute/risk-register.md)

---
*Last Updated: 2026-02-28*
*Latest Update: subagent runtime refresh (23-30) + implementation mapping publication (13-17)*


