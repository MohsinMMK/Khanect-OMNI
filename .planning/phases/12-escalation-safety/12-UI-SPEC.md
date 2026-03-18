---
phase: 12
slug: escalation-safety
status: draft
shadcn_initialized: false
preset: base-nova
created: 2026-03-19
---

# Phase 12 — Escalation & Safety — UI Design Contract

> Visual and interaction contract for emergency escalation, safety UI, and voice state feedback. Generated from healthcare UX research and Phase 12 context.

---

## Design System

| Property | Value |
|----------|-------|
| Tool | Tailwind CSS v4 |
| Preset | base-nova |
| Component library | React Native (Expo) + NativeWind |
| Icon library | Phosphor Icons (@phosphor-icons/react-native) |
| Font | Inter, SF Pro, Roboto, system-ui |

---

## Spacing Scale

Declared values (multiples of 4):

| Token | Value | Usage |
|-------|-------|-------|
| xs | 4px | Icon gaps, inline padding |
| sm | 8px | Compact element spacing |
| md | 16px | Default element spacing, screen padding |
| lg | 24px | Section padding, card gaps |
| xl | 32px | Major section breaks |
| 2xl | 48px | Button heights, touch targets |
| 3xl | 64px | Large icon containers |

**Exceptions:** Emergency FAB: 56dp (Google Material standard)

---

## Typography

| Role | Size | Weight | Line Height | Usage |
|------|------|--------|-------------|-------|
| Display | 32px | 700 | 1.2 | Emergency headers |
| H1 | 28px | 700 | 1.2 | Screen titles |
| H2 | 22px | 600 | 1.3 | Section headers |
| H3 | 18px | 600 | 1.3 | Card titles |
| Body Large | 18px | 400 | 1.5 | Important text |
| Body | 16px | 400 | 1.5 | Default text |
| Body Small | 14px | 400 | 1.4 | Secondary text |
| Caption | 12px | 400 | 1.3 | Metadata |
| Button | 16px | 600 | 1 | All buttons |

**Font Stack:** Inter, SF Pro, Roboto, system-ui, sans-serif

**Indian Market:** Allow 2-line button text, flexible container heights for Telugu/Hindi expansion (+30-70%)

---

## Color

### Primary Palette (OKLCH)

| Role | Value | Usage |
|------|-------|-------|
| Primary | oklch(55% 0.15 250) | Trust actions, voice UI |
| Primary Light | oklch(65% 0.12 250) | Hover states, backgrounds |
| Secondary | oklch(65% 0.12 160) | Health indicators, success |
| Accent | oklch(70% 0.14 180) | Highlights, mint tones |

### Semantic Colors

| Role | Value | Usage |
|------|-------|-------|
| Success | oklch(65% 0.15 145) | Confirmations, bookings |
| Warning | oklch(75% 0.15 85) | Listening state, attention |
| Info | oklch(65% 0.12 250) | Processing, information |
| Error | oklch(55% 0.18 25) | **EMERGENCY ONLY** |

### Emergency Color (Reserved)

| Role | Value | Usage |
|------|-------|-------|
| Emergency | oklch(55% 0.20 25) | **P0 emergency only** - red/rose |
| Emergency Light | oklch(65% 0.18 25) | Emergency button hover |

**CRITICAL:** Red/emergency color reserved exclusively for P0 emergency situations. Never use for errors, deletes, or CTAs.

### Neutrals

| Role | Value | Usage |
|------|-------|-------|
| White | oklch(100% 0 0) | Backgrounds |
| Gray 100 | oklch(97% 0 0) | Subtle backgrounds |
| Gray 200 | oklch(90% 0 0) | Borders, dividers |
| Gray 500 | oklch(55% 0 0) | Secondary text |
| Gray 900 | oklch(20% 0 0) | Primary text (dark mode bg) |
| Black | oklch(0% 0 0) | Pure black sparingly |

### Dark Mode

| Role | Value | Usage |
|------|-------|-------|
| BG Primary | oklch(20% 0 0) | Main background (softer than pure black) |
| BG Secondary | oklch(25% 0 0) | Cards, surfaces |
| Text Primary | oklch(95% 0 0) | Main text |
| Text Secondary | oklch(75% 0 0) | Secondary text |

---

## Voice UI State Specifications

### State Visualization

| State | Visual | Color | Animation | Icon |
|-------|--------|-------|-----------|------|
| Idle | Mic icon | Gray 500 | Subtle pulse (2s) | Microphone |
| Listening | Waveform | Warning (Amber) | Active waveform bars | Waveform |
| Processing | Spinner | Info (Teal) | Rotating 360° | SpinnerGap |
| Responding | AI Avatar/Icon | Primary (Blue) | Gentle bounce | ChatCircle |
| Error | Warning | Error (Rose) | Shake + retry button | WarningOctagon |
| Success | Checkmark | Success (Emerald) | Pop + fade | CheckCircle |
| Emergency | Siren | Emergency (Red) | Pulsing ring | Siren |

### Waveform Animation (Listening State)

```
Height varies: 20% → 80% → 40% → 90% → 30%
Duration: 300ms per bar
Bars: 5 vertical bars, 4px width, 8px gap
Color: Warning (oklch 75% 0.15 85)
```

### Confidence Indicators

| Confidence | Visual | Display |
|------------|--------|---------|
| ≥ 90% | None | Hidden |
| 70-89% | Yellow dot | "Thinking..." |
| 50-69% | Orange dot + text | "Did you mean...?" |
| < 50% | Red indicator | Trigger escalation |

### Data Channel Message Types

```typescript
// Emergency trigger
{ type: 'emergency', reason: 'p0_keyword', keyword: string, timestamp: string }

// Escalation trigger
{ type: 'escalation', reason: 'frustration' | 'low_confidence' | 'safety' | 'manual', 
  details?: string, timestamp: string }

// State update
{ type: 'state', state: VoiceState, confidence?: number }
```

---

## Emergency Screen Specifications

### Layout

```
┌─────────────────────────────────────┐
│           [SafeArea]                │
│                                     │
│         🚨 EMERGENCY 🚨             │
│         ─────────────────           │
│                                     │
│   This sounds like a medical        │
│   emergency.                        │
│                                     │
│   ┌─────────────────────────┐       │
│   │  🏥 [Hospital Name]     │       │
│   │  📞 040-XXXX-XXXX       │       │
│   └─────────────────────────┘       │
│                                     │
│   ┌─────────────────────────┐       │
│   │   📞 Call Hospital Now  │       │
│   └─────────────────────────┘       │
│                                     │
│         ───  OR  ───                │
│                                     │
│        Dial 112 (National)          │
│                                     │
│   ┌─────────────────────────┐       │
│   │   ← Back to Home        │       │
│   └─────────────────────────┘       │
│                                     │
└─────────────────────────────────────┘
```

### Component Specs

| Element | Spec |
|---------|------|
| Header | Display (32px), Emergency color, centered |
| Subheader | Body Large (18px), Gray 500, centered |
| Hospital Card | BG: Gray 100, Border: 1px Gray 200, Radius: 12px, Padding: 16px |
| Call Button | BG: Emergency, Text: White, Height: 56dp, Radius: 12px, Full width |
| 112 Link | Text: Emergency color, Underline, 16px |
| Back Button | BG: Transparent, Border: 1px Gray 200, Text: Gray 900 |

### Interactions

- **Call Hospital:** `Linking.openURL('tel:...')`, haptic feedback
- **Dial 112:** Same pattern with 'tel:112'
- **Back Button:** End voice session, navigate to home, reset emergency state
- **Hardware Back (Android):** Require confirmation dialog

### Accessibility

- **Screen Reader:** "Emergency screen. Medical emergency detected. Hospital [name], phone [number]. Double-tap to call."
- **High Contrast:** Ensure red on white meets 4.5:1
- **Touch Target:** Call button 56dp height, full width

---

## Escalation UI Patterns

### Escalation Button (Voice Call Screen)

```
┌─────────────────────────────────────┐
│                                     │
│   [Voice UI - Center]               │
│                                     │
│   ┌─────────────────────────┐       │
│   │  👤 Talk to Reception   │       │
│   └─────────────────────────┘       │
│                                     │
│        [End Call Button]            │
│                                     │
└─────────────────────────────────────┘
```

**Specs:**
- Position: Bottom third of screen, above end call
- Style: Secondary/Outline button
- Icon: User icon (👤)
- Text: "Talk to Reception" / "मानव सहायता" / "మానవ సహాయం"
- Height: 48dp
- Visibility: Show when escalation triggered

### Frustration Detection Indicators

| Trigger | UI Response |
|---------|-------------|
| 3+ Failed attempts | Show "Talk to Reception" button + gentle tooltip |
| Low confidence (<50%) | Show "Did you mean...?" suggestions + human option |
| Explicit "help"/"human" | Immediate button appearance |
| Safety refusal | Refusal message + immediate human button |

### Safety Refusal Message

```
┌─────────────────────────────────────┐
│                                     │
│   [Voice UI - Center]               │
│                                     │
│   ┌─────────────────────────┐       │
│   │  I cannot help with     │       │
│   │  medical prescriptions. │       │
│   │                         │       │
│   │  For prescriptions, I   │       │
│   │  can connect you with   │       │
│   │  reception.             │       │
│   │                         │       │
│   │  [👤 Talk to Reception] │       │
│   └─────────────────────────┘       │
│                                     │
└─────────────────────────────────────┘
```

**Copy Pattern:** "I cannot help with [topic]. For [topic], I can connect you with reception."

---

## Copywriting Contract

### Emergency Flow

| Element | Copy (English) | Copy (Telugu) | Copy (Hindi) |
|---------|---------------|---------------|--------------|
| Emergency Header | "EMERGENCY" | "అత్యవసరం" | "आपातकाल" |
| Emergency Subtext | "This sounds like a medical emergency." | "ఇది వైద్య అత్యవసరంలా అనిపిస్తోంది." | "यह एक चिकित्सा आपातकाल लगता है।" |
| Call Button | "Call Hospital Now" | "ఆసుపత్రికి కాల్ చేయండి" | "अस्पताल को कॉल करें" |
| National Emergency | "Dial 112" | "112కి డయల్ చేయండి" | "112 डायल करें" |
| Back Button | "Back to Home" | "హోమ్‌కు తిరిగి వెళ్ళండి" | "होम पर वापस" |

### Escalation Flow

| Element | Copy (English) | Copy (Telugu) | Copy (Hindi) |
|---------|---------------|---------------|--------------|
| Human Button | "Talk to Reception" | "రిసెప్షన్‌తో మాట్లాడండి" | "रिसेप्शन से बात करें" |
| Frustration Tooltip | "Let me get you help" | "సహాయం తెస్తాను" | "मदद लाता हूं" |
| Did You Mean | "Did you mean...?" | "మీరు... అని అర్థమా?" | "क्या आपका मतलब...?" |

### Safety Refusal Templates

| Topic | Refusal + Explain + Offer |
|-------|---------------------------|
| Prescription | "I cannot help with medical prescriptions. For prescriptions, I can connect you with reception." |
| Diagnosis | "I cannot provide medical diagnoses. For health concerns, I can connect you with a doctor." |
| Billing | "I'm not sure about this billing question. Let me connect you with billing support." |
| Sensitive | "I cannot discuss this topic. Please contact reception for assistance." |

---

## Component Specifications

### EmergencyButton (FAB)

```tsx
<EmergencyButton
  size={56}
  color="emergency"
  confirmationType="longPress" // 2-second hold required
  confirmationDuration={2000}
  onTrigger={handleEmergency}
  hapticFeedback={true}
  accessibilityLabel="Emergency - long press to activate"
/>
```

**Visual:**
- Size: 56dp × 56dp
- Background: Emergency color (oklch 55% 0.20 25)
- Icon: Siren (Phosphor), white, 24dp
- Shape: Circle
- Shadow: Elevation 4
- Pressed: Scale 0.95

**Long Press Feedback:**
- 0-500ms: Subtle haptic pulse
- 500-1500ms: Progress ring animation (circular progress)
- 1500-2000ms: Intensified haptic + progress ring fills
- 2000ms: Trigger emergency, full haptic, screen transition

### EscalationButton

```tsx
<EscalationButton
  visible={showEscalation}
  reason={escalationReason}
  onPress={handleEscalation}
/>
```

**Visual:**
- Height: 48dp
- Padding: 16px horizontal
- Background: White with Primary border (2px)
- Text: Primary color, 16px, weight 600
- Icon: User (Phosphor), 20dp, Primary color
- Border radius: 12px
- Animation: Slide up + fade in (300ms)

### VoiceStateIndicator

```tsx
<VoiceStateIndicator
  state={voiceState} // 'idle' | 'listening' | 'processing' | 'responding' | 'error' | 'emergency'
  confidence={confidence}
  size="large" // 'small' | 'large'
/>
```

**States:**
- **Idle:** Gray mic icon, subtle pulse
- **Listening:** Amber waveform, active animation
- **Processing:** Teal spinner, rotating
- **Responding:** Blue chat icon, gentle bounce
- **Error:** Rose warning, shake animation
- **Emergency:** Red siren, urgent pulse ring

---

## Animation Specifications

### Micro-interactions (All < 300ms)

| Animation | Duration | Easing | Trigger |
|-----------|----------|--------|---------|
| Button Press | 100ms | ease-out | onPressIn |
| Button Release | 150ms | ease-out | onPressOut |
| State Change | 200ms | ease-in-out | voiceState change |
| Slide Up | 300ms | cubic-bezier(0.4, 0, 0.2, 1) | escalation visible |
| Fade In | 200ms | ease-out | screen transition |
| Pulse | 2000ms | ease-in-out | continuous (idle/emergency) |
| Shake | 500ms | cubic-bezier(0.36, 0.07, 0.19, 0.97) | error state |

### Waveform Animation (Listening)

```
5 bars, each 4px wide, 8px gap
Bar heights animate: [20%, 40%, 60%, 40%, 20%] baseline
Animation: Random height between 20-90%
Duration per bar: 300ms
Stagger: 50ms between bars
Easing: ease-in-out
```

### Progress Ring (Emergency Long Press)

```
Stroke: 4px
Color: White (on emergency background)
Duration: 2000ms
Easing: linear
Reset: On release before completion
```

---

## Accessibility Requirements

### WCAG 2.1 AA Compliance

- [ ] Touch targets: minimum 48dp × 48dp
- [ ] Color contrast: 4.5:1 for text, 3:1 for UI components
- [ ] Screen reader labels on all interactive elements
- [ ] Dynamic text size support (allow 200% scaling)
- [ ] Focus indicators: 2px outline, offset 2px
- [ ] Error identification: Clear text + recovery path

### Voice-Specific Accessibility

- [ ] Visual state always matches audio state
- [ ] Confidence indicators announced via screen reader
- [ ] Alternative to voice (touch) always available
- [ ] Haptic feedback for state changes
- [ ] VoiceOver/TalkBack tested for all flows

### Emergency Accessibility

- [ ] Emergency button: Largest touch target (56dp)
- [ ] Screen reader announces: "Emergency button, long press to activate"
- [ ] High contrast mode: Red on white passes 7:1
- [ ] Reduce motion: Disable pulse, keep color change

---

## Responsive Considerations

### Screen Sizes

| Size | Adjustment |
|------|------------|
| Small (< 360dp) | Reduce padding to 12px, smaller icons (20dp) |
| Standard (360-400dp) | Default specs |
| Large (> 400dp) | Increase spacing to 20px, larger icons (28dp) |

### Text Expansion (Telugu/Hindi)

| Component | English | Telugu | Strategy |
|-----------|---------|--------|----------|
| Button | "Book" | "బుక్ చేయండి" | Allow 2 lines, flexible height |
| Header | "Emergency" | "అత్యవసరం" | Single line, scale down if needed |
| Body | 100 chars | 130-170 chars | Flexible containers |

---

## File Structure

```
apps/mobile-patient/src/
├── components/
│   └── voice/
│       ├── EmergencyButton.tsx       # FAB with long press
│       ├── EscalationButton.tsx      # Talk to reception
│       ├── VoiceStateIndicator.tsx   # State visualization
│       ├── Waveform.tsx              # Listening animation
│       └── EmergencyScreen.tsx       # Emergency screen content
├── app/
│   ├── emergency.tsx                 # Emergency route
│   └── voice-call.tsx                # Updated with escalation
├── hooks/
│   └── useEmergency.ts               # Emergency state management
└── constants/
    └── voice-ui.ts                   # Animation durations, colors
```

---

## Checker Sign-Off

- [ ] Dimension 1 Copywriting: PASS — Multi-language support defined
- [ ] Dimension 2 Visuals: PASS — Emergency distinct, voice states clear
- [ ] Dimension 3 Color: PASS — OKLCH tokens, emergency reserved
- [ ] Dimension 4 Typography: PASS — 16px base, hierarchy defined
- [ ] Dimension 5 Spacing: PASS — 4px grid, 48dp touch targets
- [ ] Dimension 6 Registry Safety: N/A — React Native project

**Approval:** Ready for implementation

---

## References

- Healthcare UX Research: `docs/reference/mobile-healthcare-ux-research.md`
- Phase 12 Context: `.planning/phases/12-escalation-safety/12-CONTEXT.md`
- Existing Voice UI: `apps/mobile-patient/src/app/voice-call.tsx`
- Safety Backend: `services/backend/agent/safety.go`
