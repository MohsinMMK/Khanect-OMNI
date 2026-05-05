# Phase 06 Context: AI & Engagement

**Phase:** 06 — AI & Engagement  
**Milestone:** v0.7 — Feature Velocity Sprint  
**Created:** 2026-05-05  
**Status:** Ready for execution

---

## Scope

Replace AI placeholders with real integration, add smart alerts, health education, reminders manager, and health timeline.

---

## Current State

- **AI Assistant**: Placeholder with `setTimeout` simulated response
- **Smart Alerts**: No UI exists
- **Health Education**: No UI exists
- **Reminders Manager**: No UI exists
- **Health Timeline**: No UI exists
- **Engagement**: Has `AppointmentReminders`, `HealthEducation`, `HealthTimeline` components but they're basic

---

## Key Decisions

1. **Real AI chat calls Genkit backend** — `services/backend/agent/` via server functions
2. **Smart alerts are rule-based** — threshold config per tenant, mock engine
3. **Health education widget** — mock articles with category filtering
4. **Reminders manager** — template + schedule + delivery log UI
5. **Health timeline** — chronological event visualization with zoom/filter
