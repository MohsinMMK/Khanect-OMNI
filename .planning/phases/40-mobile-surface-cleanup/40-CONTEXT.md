---
phase: 40
slug: mobile-surface-cleanup
status: discussion-complete
discussion_date: 2026-03-30
mode: auto
---

# Phase 40 Context: Mobile Surface Cleanup

**Phase Goal:** Remove dead mobile wrappers, screens, and services while preserving shipped patient and staff app behavior.

---

## Domain Boundary

Clean up mobile apps by removing dead code while preserving all shipped patient/staff functionality.

**Protected Surfaces:**
- `apps/mobile-patient` - Patient Expo app (FULLY PRESERVED)
- `apps/mobile-staff` - Staff Expo app (FULLY PRESERVED)
- Authentication flows (login, signup, token management)
- Core navigation (tabs, routing)
- Working screens: home, appointments, records, profile, booking, billing, compliance, emergency, voice-call, care hub

**Cleanup Candidates:**
- Mixed icon libraries (standardization opportunity)
- Placeholder screens without API integration
- Legacy API URL fallback wiring
- Unused voice component wrappers

---

## Implementation Decisions (AUTO Mode)

### D-01: Standardize Icon Library
**Decision:** Migrate mobile-patient from `lucide-react-native` to `phosphor-react-native`

**Rationale:**
- mobile-staff already uses phosphor exclusively (cleaner dependency tree)
- Care tab screens (ai.tsx, index.tsx, messages.tsx, _layout.tsx) already standardized on phosphor
- 12 files in mobile-patient still use lucide-react-native

**Files to Update:**
| File | Current Icons |
|------|---------------|
| `app/(tabs)/index.tsx` | Calendar, FileText, Pill, Stethoscope, Clock, MapPin, Lightbulb |
| `app/(tabs)/appointments.tsx` | Calendar, Clock, MapPin, ChevronRight |
| `app/(tabs)/records.tsx` | FileText, ChevronRight |
| `app/(tabs)/profile.tsx` | User, Bell, Shield, HelpCircle, LogOut, ChevronRight, Fingerprint, CreditCard, FileCheck |
| `app/emergency.tsx` | Phone, MapPin, ArrowLeft, Siren |
| `app/compliance.tsx` | Shield, ChevronRight, FileCheck, Eye, Download |
| `app/voice-call.tsx` | (to be verified) |
| `components/voice/BookingConfirmation.tsx` | (to be verified) |
| `components/voice/EmergencyButton.tsx` | (to be verified) |
| `components/voice/EscalationButton.tsx` | (to be verified) |
| `components/voice/VoiceButton.tsx` | (to be verified) |

**Verification:** `pnpm --filter @khanect/mobile-patient run typecheck`

---

### D-02: Remove Placeholder Screens
**Decision:** Remove or consolidate placeholder screens that have no backend integration

**Candidates Identified:**

| Screen | Location | Issue | Action |
|--------|----------|-------|--------|
| Voice History | `app/voice-history.tsx` | TODO comment: "Fetch from API", empty sessions array | Either implement API integration or remove screen and navigation |
| AI Assistant | `app/(tabs)/care/ai.tsx` | Documented as "placeholder" | Keep as navigation target but document; full implementation deferred |
| Care Tab Badge | `app/(tabs)/_layout.tsx` | Placeholder function useCareTabBadge | Remove badge or implement real unread count |

**Rationale:**
- voice-history.tsx has been a placeholder since early phases
- No API endpoint exists for voice session history
- Screen is navigable but shows empty state always

---

### D-03: Clean Up Legacy API Fallback Wiring
**Decision:** Remove legacy `EXPO_PUBLIC_API_URL` fallback from tRPC clients

**Files Affected:**
- `apps/mobile-patient/src/lib/trpc/client.ts`
- `apps/mobile-staff/src/lib/trpc/client.ts`

**Current Code:**
```typescript
function resolveTrpcBaseUrl(): string {
  const explicitTrpcUrl = process.env.EXPO_PUBLIC_TRPC_URL
  if (explicitTrpcUrl && explicitTrpcUrl.length > 0) {
    return explicitTrpcUrl
  }

  const legacyMobileApiUrl = process.env.EXPO_PUBLIC_API_URL
  if (legacyMobileApiUrl && legacyMobileApiUrl.length > 0) {
    return legacyMobileApiUrl.replace(/\/api\/v1\/mobile\/?$/, '')
  }

  return 'http://localhost:3000'
}
```

**Proposed Change:**
Remove the `legacyMobileApiUrl` fallback block. All environments should use `EXPO_PUBLIC_TRPC_URL`.

**Impact:**
- Requires verification that all deployment configs use `EXPO_PUBLIC_TRPC_URL`
- auth-client.ts still uses `EXPO_PUBLIC_API_URL` for REST API - this is SEPARATE and should remain

---

### D-04: Remove Unused Mobile Service Wrappers
**Decision:** Audit and remove unused voice component wrappers

**Candidates to Audit:**
- `components/voice/BookingConfirmation.tsx`
- `components/voice/EmergencyButton.tsx`
- `components/voice/EscalationButton.tsx`
- `components/voice/VoiceButton.tsx`

**Action:** Verify actual usage before removal. If components are imported and used, preserve them. If truly orphaned, remove.

---

### D-05: Preserve All Working Patient/Staff Flows
**Decision:** All working functionality remains untouched

**Preserved Flows:**
- Patient: login → signup → home → booking → appointments → records → profile → billing → compliance → emergency → voice-call
- Staff: login → home → schedule → tasks → alerts → profile → patient/[id] → scan
- All navigation and tab structures
- All working API integrations (trpc, auth-client)
- All database and sync functionality

---

## Canonical References

| Document | Purpose |
|----------|---------|
| `.planning/codebase/cleanup/MASTER-AUDIT.md` | Root audit with mobile section |
| `.planning/codebase/cleanup/sections/mobile.md` | Mobile-specific inventory |
| `.planning/phases/39-web-surface-cleanup/39-SUMMARY.md` | Previous phase pattern |
| `AGENTS.md` | Mobile verification commands |

---

## Code Context from Scout

### Mobile Patient App Structure
```
apps/mobile-patient/src/
├── app/
│   ├── _layout.tsx              # Root layout
│   ├── login.tsx                # Auth (PRESERVE)
│   ├── signup.tsx               # Auth (PRESERVE)
│   ├── booking.tsx              # Working booking (PRESERVE)
│   ├── billing.tsx              # Working billing (PRESERVE)
│   ├── compliance.tsx           # Working compliance (PRESERVE)
│   ├── emergency.tsx            # Working emergency (PRESERVE)
│   ├── voice-call.tsx           # Working voice call (PRESERVE)
│   ├── voice-history.tsx        # PLACEHOLDER - candidate for removal
│   ├── (tabs)/
│   │   ├── _layout.tsx          # Tab nav - has placeholder badge
│   │   ├── index.tsx            # Home - uses lucide icons
│   │   ├── appointments.tsx     # Uses lucide icons
│   │   ├── records.tsx          # Uses lucide icons
│   │   ├── profile.tsx          # Uses lucide icons
│   │   └── care/
│   │       ├── _layout.tsx      # Care stack (PRESERVE)
│   │       ├── index.tsx        # Care hub - uses phosphor
│   │       ├── ai.tsx           # AI placeholder (deferred)
│   │       └── messages.tsx     # Uses phosphor
│   └── ...
├── components/
│   ├── voice/                   # Audit for unused components
│   ├── patient-screen-shell.tsx # (PRESERVE)
│   └── providers/               # (PRESERVE)
├── lib/
│   ├── trpc/client.ts           # Has legacy API fallback
│   ├── auth/auth-client.ts      # Uses EXPO_PUBLIC_API_URL (keep)
│   └── ...
└── ...
```

### Mobile Staff App Structure
```
apps/mobile-staff/src/
├── app/
│   ├── _layout.tsx              # Root layout
│   ├── login.tsx                # Auth (PRESERVE)
│   ├── scan.tsx                 # QR scanning (PRESERVE)
│   ├── (tabs)/                  # All tabs use phosphor
│   └── patient/[id].tsx         # Patient detail (PRESERVE)
├── lib/
│   ├── trpc/client.ts           # Has legacy API fallback
│   └── ...
└── ...
```

### Icon Usage Summary
| App | lucide-react-native | phosphor-react-native |
|-----|--------------------|-----------------------|
| mobile-patient | 12 files | 4 files |
| mobile-staff | 0 files | all screens |

---

## Deferred Ideas

1. **Full AI Chat Implementation:** `care/ai.tsx` currently links to voice call; full chat UI deferred to future milestone
2. **Voice Session History API:** Backend endpoint for voice history not yet implemented
3. **Real-time Notifications:** Care tab badge placeholder needs backend unread count endpoint
4. **Component Library Consolidation:** Long-term goal to share more components between patient/staff apps

---

## Verification Requirements

Before claiming Phase 40 complete:

```bash
# Type checking
pnpm --filter @khanect/mobile-patient run typecheck
pnpm --filter @khanect/mobile-staff run typecheck

# Testing
pnpm --filter @khanect/mobile-patient test
pnpm --filter @khanect/mobile-staff test

# Build verification
pnpm --filter @khanect/mobile-patient run build
pnpm --filter @khanect/mobile-staff run build
```

---

## Next Step

Run: `/gsd:plan-phase 40`

This will create the implementation plan for Phase 40 based on the decisions captured in this context.
