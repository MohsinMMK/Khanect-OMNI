# Phase 01 Context: Shell & Navigation Foundation

**Phase:** 01 — Shell & Navigation Foundation  
**Milestone:** v0.7 — Feature Velocity Sprint  
**Created:** 2026-05-05  
**Status:** Ready for execution

---

## Scope

Complete the shell UX with keyboard-driven navigation, notifications, activity feeds, shortcuts help, and AI panel. All features are additive (no breaking changes to existing routes or components).

---

## Source of Truth

| Doc | Purpose |
|-----|---------|
| `docs/20-design/08-design-system-quick-reference.md` | Semantic tokens, spacing rules |
| `docs/20-design/10-shadcn-compliance.md` | shadcn composition rules |
| `apps/web-vite/app/components/shell/AppShell.tsx` | Shell integration point, GLOBAL_SHORTCUTS |
| `apps/web-vite/app/components/shell/TopNav.tsx` | Bell icon integration point |
| `apps/web-vite/app/components/dashboard/widgets/registry.ts` | Widget registration pattern |
| `apps/web-vite/app/components/dashboard/widgets/AlertsFeedWidget.tsx` | Closest existing feed widget |
| `apps/web-vite/app/routes/_authenticated._admin.settings.tsx` | Notification preferences reference |

---

## Key Decisions

1. **Command Palette uses existing shadcn `Command` component** — already installed, no new deps
2. **Notification Center uses mock data** — backend integration in v0.8
3. **Recent Activity widget uses WidgetDef registry pattern** — proven safe for parallel execution
4. **Keyboard Shortcuts overlay is a Dialog** — uses existing `Dialog` + `Kbd` components
5. **AI Panel replaces placeholder in right drawer** — calls server functions if available, mock fallback

---

## Risk Register

| Risk | Likelihood | Mitigation |
|------|------------|------------|
| TopNav.tsx merge conflict between WF-002 and other tasks | Medium | File scope serializes WF-002 with any other TopNav modifier |
| AppShell.tsx integration conflicts | Medium | WF-001 and WF-005 both touch AppShell → same lane |
| Command component API mismatch | Low | Read `packages/ui/src/components/command.tsx` before implementing |
| AI backend unavailable | Medium | Mock responses with `setTimeout`, wire server functions as TODO |

---

## Pilot Tasks Reuse

Three tasks from the Pilot-3 are already created and map directly to Phase 01 features:

| Pilot ID | Phase ID | Feature | Status |
|----------|----------|---------|--------|
| DS-008 | WF-001 | Global Command Palette | ✅ Packet ready |
| DS-009 | WF-002 | Notification Center | ✅ Packet ready |
| DS-010 | WF-003 | Recent Activity Widget | ✅ Packet ready |

These will be moved from `taskplane-tasks/design-system/` to `taskplane-tasks/shell-navigation/` during execution.
