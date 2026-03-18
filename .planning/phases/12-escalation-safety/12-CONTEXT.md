# Phase 12: Escalation & Safety - Context

**Gathered:** 2026-03-19
**Status:** Ready for planning

<domain>
## Phase Boundary

Implement escalation system for human handoff, emergency P0 fast-path, and enhanced safety controls for in-app voice interactions.

**In scope:**
- Emergency keyword detection and fast-path handling
- Escalation trigger logic (frustration, low confidence, safety ambiguity)
- Safety enhancements (jailbreak detection, input sanitization, bounded refusal)
- Mobile emergency screen UI
- Queue notification system for non-emergency escalations

**Out of scope:**
- Phone/SMS escalation (Exotel deferred to Phase 14)
- Clinical decision support (Phase 15+)
- Billing agent safety (Phase 15+)

</domain>

<decisions>
## Implementation Decisions

### Emergency Trigger Flow (P0)
- **Approach:** Hybrid - keyword-based immediate trigger + LLM verification
- **Keywords:** chest pain, heart attack, can't breathe, unconscious, seizure, stroke, severe bleeding, suicide, self-harm
- **Behavior:** 
  1. Keyword match immediately sends `emergency` data channel message to mobile
  2. Mobile immediately navigates to emergency screen
  3. LLM runs in background to verify and log classification
- **Rationale:** Balance speed (patient safety) with accuracy (reduce false positives)

### Escalation Targets (Non-Emergency)
- **Approach:** Queue notification + in-app button
- **Behavior:**
  1. Escalation triggers → notification added to staff queue
  2. Patient sees "Talk to Reception" button
  3. Tapping ends voice session and shows callback/chat options
- **Staff notification:** Via existing notification queue system (notification_queue.go)

### Frustration Detection Triggers
- **All of the following trigger escalation:**
  1. 3+ failed attempts (consecutive tool failures or unfulfilled requests)
  2. Low confidence classification (< 0.5)
  3. Explicit "human", "help", "reception", "talk to someone" intent
  4. Repeated "I don't understand" or similar confusion signals
- **Threshold:** 3 consecutive failures OR any explicit request

### Safety Refusal Behavior
- **Pattern:** Refuse + explain + offer human
- **Message template:** "I cannot help with [specific topic]. For [topic], I can connect you with reception."
- **Topics requiring refusal:**
  - Clinical uncertainty (triage ambiguity, medication advice)
  - Billing/consent ambiguity
  - Safety-flagged content that's uncertain
- **Always offer:** "Talk to Reception" button after refusal

### Versioned Prompts
- **Location:** `prompts/` directory with versioned artifacts
- **Files needed:**
  - `triage_v1.go` - symptom assessment prompts
  - `booking_v1.go` - appointment booking prompts
  - `escalation_v1.go` - escalation trigger prompts
- **Pattern:** Go files with exported string constants

### Mobile Emergency Screen
- **Route:** `/emergency` screen in mobile app
- **Content:**
  - Warning header: "This sounds like a medical emergency"
  - Hospital name and phone number (from tenant config)
  - "Call Hospital Now" button (uses `Linking.openURL('tel:...')`)
  - "Dial 112" option (national emergency number)
  - "Back to Home" button
- **Back button behavior:** Ends voice session, returns to home

### Claude's Discretion
- Emergency UI styling (follow existing color system - red/danger tokens)
- Exact keyword list expansion (start with 9 core terms, can expand)
- Queue notification message format
- Frustration detection heuristics (beyond the 3+ threshold)
- Prompt versioning strategy (v1 now, semantic versioning later)

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Architecture
- `.planning/ROADMAP.md` §Phase 12 — Full phase specification
- `.planning/REQUIREMENTS.md` §AGENT-06, AGENT-07 — Acceptance criteria
- `.planning/STATE.md` — Architecture decisions (LiveKit, in-app voice)

### Existing Code
- `services/backend/agent/safety.go` — Existing safety functions (PII redaction, sanitization)
- `services/backend/agent/livekit_agent.go` — Voice processing loop, data channel usage
- `services/backend/agent/notification_queue.go` — Staff notification system
- `apps/mobile-patient/src/app/voice-call.tsx` — Voice call screen patterns
- `apps/mobile-patient/src/components/voice/BookingConfirmation.tsx` — Overlay component pattern

### Dependencies
- `github.com/livekit/server-sdk-go/v2` — Data channel messaging
- `github.com/sony/gobreaker` — Circuit breaker (for escalation API calls)

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- **safety.go** — `SanitizeInput()`, `DetectSensitiveContent()`, `RedactPII()` — extend for jailbreak detection
- **notification_queue.go** — `NotificationQueue` interface — use for staff escalation notifications
- **livekit_agent.go** — Data channel publishing pattern — send `emergency` and `escalation` messages
- **VoiceContext.tsx** — Global voice state — add `emergency` state and `escalate()` function
- **BookingConfirmation.tsx** — Overlay pattern — reuse for escalation UI

### Established Patterns
- **State management:** VoiceSession with state machine (listening → processing → responding)
- **Mobile navigation:** Expo Router with `useRouter()`
- **Data channel:** JSON messages with `type` field (booking, transcript, etc.)
- **Safety:** Regex-based detection + string sanitization
- **Error handling:** SafeMessage pattern — never expose internal errors

### Integration Points
- **Backend:** Extend `livekit_agent.go` `handleUtterance()` to check for escalation triggers
- **Mobile:** Add `emergency.tsx` route, extend `useVoice()` hook with emergency state
- **Database:** Use existing `notification_queue` table for staff notifications
- **Config:** Add to `audio.ts` or new `escalation.ts` config

</code_context>

<specifics>
## Specific Ideas

### P0 Keyword List (Initial)
```
chest pain, heart attack, can't breathe, unconscious, 
seizure, stroke, severe bleeding, suicide, self-harm
```

### Data Channel Messages
```typescript
// Emergency
{ type: 'emergency', reason: 'p0_keyword', keyword: 'chest pain', timestamp: '...' }

// Escalation
{ type: 'escalation', reason: 'frustration|low_confidence|safety|manual', 
  details: '...', timestamp: '...' }
```

### Emergency Screen Layout
```
┌─────────────────────────┐
│     ⚠️ EMERGENCY        │
├─────────────────────────┤
│ This sounds like a      │
│ medical emergency.      │
│                         │
│ [Hospital Name]         │
│ [Phone: 040-XXXX-XXXX]  │
│                         │
│ [📞 Call Hospital Now]  │
│                         │
│ OR dial 112             │
│                         │
│ [← Back to Home]        │
└─────────────────────────┘
```

</specifics>

<deferred>
## Deferred Ideas

- **Phone-based escalation** — Phase 14 (Exotel integration)
- **WhatsApp/SMS escalation** — Phase 14
- **Automatic 112 dialing** — Requires regulatory review, deferred
- **Location sharing with emergency services** — Requires privacy review
- **Emergency audio recording** — Legal/compliance review needed

</deferred>

---

*Phase: 12-escalation-safety*
*Context gathered: 2026-03-19*
