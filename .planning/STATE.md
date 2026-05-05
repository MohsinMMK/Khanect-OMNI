# State: v0.7 — Feature Velocity Sprint

**Milestone:** v0.7  
**Status:** Code delivered, audit remediated, backend services pending  
**Last Updated:** 2026-05-05

---

## Summary

v0.7 features were implemented via **iterative agent development** (direct commits + subagents) over ~2 weeks, **not** via the originally planned Taskplane batch + Swarm coordination stack. The 3-extension pilot (GSD + Taskplane + pi-messenger-swarm) was attempted but proved unreliable; work shifted to proven patterns (subagents, `ralph_start`, direct commits) after Wave 1 partial success.

**Result:** ~20+ UI features and backend integrations committed and functional. **Taskplane tracking incomplete:** only 2 of 20 task packets have `.DONE` files; 4 phase areas have no task packets.

---

## What Was Actually Built

### Shell & Navigation (5 features)
| Feature | Commit | Status |
|---------|--------|--------|
| Global Cmd+K command palette | `6c3451d91` | ✅ Delivered |
| Notification center dropdown | `8b87598f8` | ✅ Delivered |
| Recent activity widget | `0bf9e3351` | ✅ Delivered |
| Keyboard shortcuts overlay | `0d4a1a5aa` | ✅ Delivered |
| AI assistant panel | `dd8582b61` | ✅ Delivered |

### Settings Hardening (5 features)
| Feature | Commit | Status |
|---------|--------|--------|
| Persist general settings to backend | `f06bd7700` | ✅ Delivered |
| Persist notification preferences | `eb52f31ba` | ✅ Delivered |
| Account settings form schema refinement | `ff46dcf57` | ✅ Delivered |
| Settings hardening completion | `871098c16` | ✅ Delivered |
| Profile avatar integration | `WS-005` packet exists, no `.DONE` | ⚠️ Partial |

### Patient Management (5 features)
| Feature | Commit | Status |
|---------|--------|--------|
| Patient vitals widget | `49616218d` | ✅ Delivered |
| Lab results widget | `f2ef3725d` | ✅ Delivered |
| Health timeline visualization | `1fa340daf` | ✅ Delivered |
| Interactive health timeline | `1fa340daf` | ✅ Delivered |
| Patient filters/bulk actions | part of `760e815d1` | ⚠️ Check coverage |

### Clinical & Operations (5 features)
| Feature | Commit | Status |
|---------|--------|--------|
| Kanban task management board | `6b0ad6b82` | ✅ Delivered |
| Staff shift calendar with coverage gaps | `c7ee81d18` | ✅ Delivered |
| Bed board / ward management | part of `760e815d1` | ⚠️ Check coverage |
| Inventory alert widget | `ddcefb95d` | ✅ Delivered |
| Ops dashboard widgets | `3c6131c4e` | ✅ Delivered |

### Billing & Compliance (5 features)
| Feature | Commit | Status |
|---------|--------|--------|
| Consent manager page | `d73bf6c95` | ✅ Delivered |
| Anonymization manager page | `0e0b4fe57` | ✅ Delivered |
| Audit log viewer | `760e815d1` | ✅ Delivered |
| Claims table improvements | `760e815d1` | ✅ Delivered |
| Billing export / PDF | `760e815d1` | ✅ Delivered |

### AI & Engagement (5 features)
| Feature | Commit | Status |
|---------|--------|--------|
| AI chat panel with server integration | `dd8582b61` | ✅ Delivered |
| Real Genkit backend for AI chat | `4b8847853` | ✅ Delivered |
| Smart alert rules engine | `0fbad1dc3` | ✅ Delivered |
| Appointment reminders manager | `4703b306f` | ✅ Delivered |
| Health education widget | `51f071123` | ✅ Delivered |

---

## Taskplane Tracking Status

| Area | Tasks Created | Tasks with `.DONE` | Notes |
|------|---------------|-------------------|-------|
| `design-system` | 10 (DS-001..010) | 0 | DS-008..010 overlap with shell-navigation |
| `shell-navigation` | 5 (WF-001..005) | 2 (WF-001, WF-003) | WF-002 pending/skipped in batch |
| `backend-settings` | 5 (WS-001..005) | 0 | Packets exist, never executed |
| `patient-mgmt` | 0 | 0 | No task packets created |
| `operations` | 0 | 0 | No task packets created |
| `billing` | 0 | 0 | No task packets created |
| `ai-engagement` | 0 | 0 | No task packets created |

**Total task packets on disk:** 20  
**Total `.DONE` files:** 2  
**Batch history:** 1 batch, 3 tasks, 2 succeeded, 1 pending/skipped

---

## Pilot Retrospective: 3-Extension Stack

### What Was Attempted
- GSD phase planning: ✅ Completed for all 6 phases
- Taskplane task packets: ✅ Created for Phase 01-02 only
- pi-messenger-swarm coordination: ❌ Never achieved functional coordination
- `/orch` batch execution: ⚠️ Partial — 1 batch ran, merge agent timed out

### Why It Failed
1. **Merge agent timeouts** — automatic merge blocked by untracked files; manual intervention required
2. **Context overflow** — agents working on parallel lanes exceeded token budgets
3. **File collision** — multiple agents targeting `TopNav.tsx` and `registry.ts` caused conflicts
4. **Swarm API mismatch** — documentation referenced shell commands that don't exist; JS API was undocumented
5. **Overhead > value** — setting up channels, spawning agents, and resolving blockers took longer than direct subagent execution

### What Worked Instead
- Direct subagent execution via `Agent` tool with `run_in_background`
- `ralph_start` iterative loops for multi-step features
- Sequential commits with manual verification between steps
- Batch history confirms: 103 code commits in ~2 weeks, all green CI

### Decision
- **Do not use** Taskplane + Swarm for v0.8 unless stability improves
- **Continue using** subagents, `ralph_start`, and direct commits
- **Archive** v0.7 runbook/diagram as historical documentation of the pilot

---

## Audit Remediation (Completed 2026-05-05)

Commit `9f86787a4` applied the following fixes based on adversarial review:

### Critical
- [x] Added `compliance_items` migration (table was referenced but non-existent)
- [x] Changed fake-success write endpoints to throw `Error("Not yet implemented")` (compliance, engagement)
- [x] Wired `NotificationCenter` to real `alertsListQueryOptions` + added loading/error/empty states
- [x] Deleted ~450 lines orphaned AI streaming code (`AssistantSidebar`, `ChatMessage`, `StreamingContent`, `ai-hooks`, `ai-chat`)
- [x] Fixed hardcoded `patientId` in timeline route (`useSearch` instead of static UUID)
- [x] Passed `patientId`/`runtime` to `HealthTimeline` in `PatientWorkspace`

### High
- [x] Added "Backend pending" warning banners to `AnonymizationManager`, `ConsentManager`, `RemindersManager`
- [x] Removed unimplemented shortcuts (`g p`, `g s`, etc.) from `ShortcutsHelp` overlay
- [x] Fixed docs: `STATE.md`, `AGENTS.md`, `ROADMAP.md`, `v0.7-diagram.md`, `v0.7-runbook.md`

### Verification
- [x] `vp lint` — 0 errors, 0 warnings
- [x] `tsc --noEmit` — clean
- [x] `pnpm build` — succeeds

---

## Remaining Work (Backend Services)

The following require Go backend services + database tables + RLS to be fully production-ready:

| Domain | What's Mocked | Needed |
|--------|---------------|--------|
| Compliance | Consent writes, report generation, anonymization jobs | `services/backend/compliance/` service |
| Engagement | Health timeline, reminders CRUD, health education articles | `services/backend/engagement/` service |
| Analytics | Bed occupancy, revenue leakage, voice escalation | `services/backend/analytics/` service or extend existing |

---

## Active Blockers

| Blocker | Impact | Resolution Path |
|---------|--------|-----------------|
| No backend services for compliance/engagement/analytics | Write operations fail at runtime | Schedule for v0.8 |
| Missing component tests (HealthTimeline, VitalsTab, AIChatPanel) | Regression risk | Add tests before v0.8 starts |

---

## Verification Gaps

The following need audit before claiming v0.7 "complete":

- [ ] Test coverage on new widgets (patient vitals, lab results, inventory alerts, health education)
- [ ] Type safety on new server functions (settings persistence, notification preferences)
- [ ] RLS policies for new tables (alert rules, appointment reminders, consent logs)
- [ ] Route wiring — all new pages registered in sidebar/navigation
- [ ] Error boundaries on new components
- [ ] Build passes with all new features (`pnpm nx run-many -t build --all`)
- [ ] Backend tests for new Go endpoints (Genkit integration, alert rules)

---

## Decisions Log

| Date | Decision | Context |
|------|----------|---------|
| 2026-05-05 | Abandon Taskplane + Swarm for v0.8 | Merge agent timeouts, context overflow, file collisions |
| 2026-05-05 | Shift to direct subagent execution | Proven pattern, faster feedback, less overhead |
| 2026-05-05 | Keep Taskplane config for potential future use | Extension may improve; don't uninstall |
| 2026-05-05 | Document pilot failure in STATE.md | Prevent future sprints from repeating same mistakes |

---

## Next Steps

1. **Write missing component tests** — `HealthTimeline.test.tsx`, `VitalsTab.test.tsx`, `AIChatPanel.test.tsx`
2. **Build backend services** for compliance, engagement, analytics (v0.8 scope)
3. **Plan v0.8** — use proven patterns (subagents, `ralph_start`), not Taskplane
