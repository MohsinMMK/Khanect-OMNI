# Phase 40 Discussion Log

**Phase:** 40 - Mobile Surface Cleanup  
**Date:** 2026-03-30  
**Mode:** AUTO (auto-select all decisions)  
**Initialized by:** gsd-tools.cjs init phase-op 40

---

## Discussion Summary

Phase 40 discussion executed in AUTO mode with no interactive prompts. All decisions were auto-selected based on codebase analysis and established patterns from Phases 38-39.

---

## Auto-Selected Decisions

### D-01: Icon Library Standardization
**Status:** APPROVED (auto)

**Decision:** Migrate mobile-patient from `lucide-react-native` to `phosphor-react-native` to match mobile-staff standard.

**Evidence:**
- mobile-staff uses phosphor exclusively (clean, consistent)
- mobile-patient has mixed usage: 12 files lucide, 4 files phosphor
- Care tab already standardized on phosphor (ai.tsx, index.tsx, messages.tsx, _layout.tsx)
- Phosphor provides better weight variants (fill, bold, etc.)

**Files Requiring Migration:**
1. `app/(tabs)/index.tsx` - Home screen (7 lucide icons)
2. `app/(tabs)/appointments.tsx` - Appointments (4 lucide icons)
3. `app/(tabs)/records.tsx` - Records (2 lucide icons)
4. `app/(tabs)/profile.tsx` - Profile (9 lucide icons)
5. `app/emergency.tsx` - Emergency (4 lucide icons)
6. `app/compliance.tsx` - Compliance (5 lucide icons)
7. `app/voice-call.tsx` - Voice call (to verify)
8. `components/voice/*.tsx` - Voice components (to verify)

---

### D-02: Placeholder Screen Cleanup
**Status:** APPROVED (auto)

**Decision:** Remove voice-history.tsx placeholder screen; keep ai.tsx with documentation.

**Evidence:**
- voice-history.tsx contains TODO comment "Fetch from API" and empty placeholder data
- No backend endpoint exists for voice session history
- Screen always shows empty state
- ai.tsx is documented as intentional navigation target linking to voice call

**Actions:**
1. Remove `app/voice-history.tsx`
2. Remove any navigation links to voice-history
3. Document ai.tsx as intentional placeholder
4. Clean up useCareTabBadge placeholder in `(tabs)/_layout.tsx`

---

### D-03: Legacy API Fallback Removal
**Status:** APPROVED (auto)

**Decision:** Remove `EXPO_PUBLIC_API_URL` fallback from tRPC clients.

**Evidence:**
- Both mobile-patient and mobile-staff trpc/client.ts contain legacy fallback
- Modern config uses `EXPO_PUBLIC_TRPC_URL` exclusively
- Fallback code is dead code path in production

**Files to Modify:**
- `apps/mobile-patient/src/lib/trpc/client.ts`
- `apps/mobile-staff/src/lib/trpc/client.ts`

**Note:** auth-client.ts uses `EXPO_PUBLIC_API_URL` for REST API - this is INTENTIONAL and separate from tRPC URL.

---

### D-04: Unused Wrapper Audit
**Status:** APPROVED (auto)

**Decision:** Audit voice components for actual usage before removal.

**Evidence:**
- 4 components in `components/voice/` directory
- Need to verify imports across the app
- Some may be used by voice-call.tsx

**Audit Required:**
- `BookingConfirmation.tsx`
- `EmergencyButton.tsx`
- `EscalationButton.tsx`
- `VoiceButton.tsx`

---

### D-05: Preserve Working Flows
**Status:** CONFIRMED (auto)

**Decision:** All working patient and staff functionality preserved.

**Preserved Surfaces:**
- Authentication: login, signup, token storage, auth-client
- Patient flows: home, appointments, records, profile, booking, billing, compliance, emergency, voice-call, care hub
- Staff flows: home, schedule, tasks, alerts, profile, patient detail, scan
- Navigation: all tab layouts, routing, deep links
- Data layer: trpc clients, query providers, sync, database

---

## Context Sources

| Source | Findings |
|--------|----------|
| `.planning/STATE.md` | Phase 40 ready, Phase 39 completed, mobile cleanup targets identified |
| `.planning/codebase/cleanup/MASTER-AUDIT.md` | Mobile section shows lucide as simplification candidate, legacy API as review item |
| `.planning/codebase/cleanup/sections/mobile.md` | Explicit list of mobile candidates including lucide and placeholder screens |
| `.planning/phases/39-web-surface-cleanup/39-SUMMARY.md` | Pattern for aggressive cleanup with verification |
| `apps/mobile-patient/src` scout | 12 files with lucide, voice-history placeholder, legacy tRPC fallback |
| `apps/mobile-staff/src` scout | All phosphor, legacy tRPC fallback only issue |

---

## Risk Assessment

| Risk | Mitigation |
|------|------------|
| Icon migration breaks UI | Phosphor has equivalent icons for all lucide icons used; test visually |
| Removing voice-history breaks navigation | Check all router.push('/voice-history') calls |
| Legacy API removal breaks dev environments | Ensure EXPO_PUBLIC_TRPC_URL is set in all env configs |
| Voice component removal breaks voice-call | Verify usage before deletion |

---

## Commit Record

```
docs(40): capture phase context

- Created 40-CONTEXT.md with domain boundary and decisions D-01 through D-05
- Created 40-DISCUSSION-LOG.md with auto-selected decision audit trail
- Phase ready for planning via /gsd:plan-phase 40
```

---

## Next Action

**Command:** `/gsd:plan-phase 40`

This will generate the implementation plan with specific waves for:
1. Icon library standardization (D-01)
2. Placeholder screen removal (D-02)
3. Legacy API cleanup (D-03)
4. Unused component audit (D-04)
5. Verification and closeout
