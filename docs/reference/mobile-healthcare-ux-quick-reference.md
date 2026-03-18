# Mobile Healthcare UX Quick Reference
## Khanect OMNI - Implementation Cheat Sheet

---

## 🎨 Color Palette (OKLCH)

```css
/* PRIMARY - Trust & Calm */
--color-primary: oklch(55% 0.15 250);      /* Deep Blue */
--color-primary-light: oklch(65% 0.12 250); /* Sky Blue */

/* SECONDARY - Health & Healing */
--color-secondary: oklch(65% 0.12 160);     /* Teal */
--color-accent: oklch(70% 0.14 180);        /* Mint */

/* SEMANTIC */
--color-success: oklch(65% 0.15 145);       /* Emerald */
--color-warning: oklch(75% 0.15 85);        /* Amber */
--color-error: oklch(55% 0.18 25);          /* Rose - Emergency ONLY */
--color-info: oklch(65% 0.12 250);          /* Sky */

/* EMERGENCY - Reserved for SOS */
--color-emergency: oklch(55% 0.20 25);      /* Bold Red */

/* NEUTRALS */
--color-white: oklch(100% 0 0);
--color-gray-100: oklch(97% 0 0);
--color-gray-200: oklch(90% 0 0);
--color-gray-500: oklch(55% 0 0);
--color-gray-900: oklch(20% 0 0);
--color-black: oklch(0% 0 0);
```

**🚨 CRITICAL:** Never use red for non-emergency buttons or CTAs.

---

## 📐 Spacing & Touch Targets

| Element | Size | Notes |
|---------|------|-------|
| Minimum Touch Target | 48×48dp | WCAG compliance |
| Primary Button | 56×56dp | High-priority actions |
| Icon Button | 48×48dp | Navigation, actions |
| Card Padding | 16px | Internal spacing |
| Screen Padding | 16px (p-4) | Layout standard |
| Between Elements | 16px (gap-4) | Use gap, not space-y |
| Section Spacing | 24px (gap-6) | Major sections |

---

## 🔤 Typography Scale

| Element | Size | Weight | Line Height | Usage |
|---------|------|--------|-------------|-------|
| H1 | 28px | 700 | 1.2 | Screen titles |
| H2 | 22px | 600 | 1.3 | Section headers |
| H3 | 18px | 600 | 1.3 | Card titles |
| Body Large | 18px | 400 | 1.5 | Important text |
| Body | 16px | 400 | 1.5 | Default text |
| Body Small | 14px | 400 | 1.4 | Secondary text |
| Caption | 12px | 400 | 1.3 | Metadata |
| Button | 16px | 600 | 1 | All buttons |

**Font Stack:** Inter, SF Pro, Roboto, system-ui, sans-serif

---

## 🧭 Navigation Structure

### Patient App Bottom Tabs:
```
┌─────────────────────────────────────┐
│  🏠    📅    🎤    💊    👤        │
│ Home  Book  Voice  Meds  Profile   │
└─────────────────────────────────────┘
```

- **Voice tab centered** (primary differentiator)
- **Emergency FAB** floating above bottom nav OR in tab
- **3-5 tabs maximum** (odd numbers work best)
- Always show labels (not just icons)

### Staff App Bottom Tabs:
```
┌─────────────────────────────────────┐
│  🏠    🔍    🎤    📋    👤        │
│ Home  Search Voice Tasks Profile   │
└─────────────────────────────────────┘
```

---

## 🎙️ Voice UI State Components

### State Indicators:

| State | Visual | Color | Animation |
|-------|--------|-------|-----------|
| Idle | Mic icon | Gray | Subtle pulse |
| Listening | Waveform | Amber | Active waveform |
| Processing | Spinner | Teal | Rotating |
| Responding | AI Avatar | Blue | Text typing |
| Error | Warning | Rose | Shake + retry |
| Success | Checkmark | Emerald | Pop + fade |

### React Native Implementation Pattern:
```tsx
<VoiceInterface
  state="listening" // idle | listening | processing | responding | error
  onStart={handleStart}
  onStop={handleStop}
  confidence={0.85} // 0-1, display if < 0.9
  transcript="Book appointment with Dr. Sharma"
/>
```

---

## 🚨 Emergency UI Pattern

### Emergency Button:
```tsx
// Placement: Center of bottom nav OR floating FAB
<EmergencyButton
  size={56}
  color="emergency" // Red, distinct from primary
  confirmationType="longPress" // 2-second hold
  // OR confirmationType="slideToConfirm"
  onTrigger={handleEmergency}
/>
```

### Emergency Screen:
```
┌─────────────────────────────────────┐
│                                     │
│         🚨 EMERGENCY 🚨             │
│                                     │
│   Help is on the way!               │
│                                     │
│   📍 Ward 3B, Room 302              │
│   ⏱️ ETA: 2 minutes                 │
│                                     │
│   [Cancel - PIN Required]           │
│                                     │
│   Emergency: +91 XXXXX XXXXX       │
│                                     │
└─────────────────────────────────────┘
```

---

## ♿ Accessibility Checklist

### Required:
- [ ] 48dp minimum touch targets
- [ ] 4.5:1 contrast ratio for text
- [ ] Screen reader labels on all interactive elements
- [ ] Dynamic text size support
- [ ] Focus indicators visible
- [ ] Error messages clear and actionable

### Recommended:
- [ ] VoiceOver/TalkBack testing
- [ ] Keyboard navigation support
- [ ] Reduced motion respect
- [ ] Color-blind friendly indicators (not just color)

### Testing:
```bash
# iOS
Settings > Accessibility > VoiceOver

# Android
Settings > Accessibility > TalkBack

# Automated
npm run test:accessibility
```

---

## 🇮🇳 Indian Market Specifics

### Language Support Priority:
1. **English** (Primary)
2. **Telugu** (Hyderabad market)
3. **Hindi** (Pan-India)

### Text Expansion:
| English | Hindi | Telugu | Adjustment |
|---------|-------|--------|------------|
| Book Appointment | अपॉइंटमेंट बुक करें | అపాయింట్మెంట్ బుక్ చేయండి | +30-70% width |

### UI Adaptations:
- Allow 2-line button text
- Flexible height containers
- Icons + text (not text alone)
- Test with longest translations

### Trust Elements:
- "DPDP Act 2023 Compliant" badge
- "Data stays in India" indicator
- Doctor verification badges
- Patient review counts
- Hospital brand logos

---

## 🧩 Component Patterns

### Trust Card:
```tsx
<TrustCard
  icon="shield-check"
  title="Your data is secure"
  description="End-to-end encrypted and DPDP compliant"
  badge="Verified"
/>
```

### Quick Action Grid:
```tsx
<QuickActions>
  <Action icon="calendar-plus" label="Book Visit" primary />
  <Action icon="file-text" label="Reports" />
  <Action icon="pill" label="Order Meds" />
  <Action icon="siren" label="Emergency" danger />
</QuickActions>
```

### Appointment Card:
```tsx
<AppointmentCard
  doctor={{ name: "Dr. A. Sharma", specialty: "Cardiology" }}
  hospital="Apollo Hospital"
  datetime="18 Mar, 10:00 AM"
  fee="₹800"
  status="confirmed"
/>
```

---

## 🌙 Dark Mode Considerations

### Color Adjustments:
```css
/* Light Mode */
--bg-primary: oklch(100% 0 0);
--text-primary: oklch(20% 0 0);

/* Dark Mode - Softer than pure black */
--bg-primary: oklch(20% 0 0);
--bg-secondary: oklch(25% 0 0);
--text-primary: oklch(95% 0 0);
--text-secondary: oklch(75% 0 0);
```

### Healthcare-Specific:
- Test medical image visibility
- Ensure vital sign colors remain clear
- Emergency red must stay alarming
- Charts/graphs need alternative palettes

---

## ⚡ Performance Guidelines

### Critical:
- Implement offline mode for patient data
- Lazy load non-critical components
- Optimize images (WebP format)
- Minimize animation frame drops

### Loading States:
```tsx
// Skeleton for lists
<Skeleton count={3} height={80} />

// Spinner for actions
<LoadingSpinner size="large" text="Processing..." />

// Progressive loading
<ProgressiveImage thumbnail={lowRes} full={highRes} />
```

---

## 📱 Platform Differences

### iOS:
- Bottom nav height: 49pt
- Use SF Symbols
- Swipe-back gesture support
- iOS-style switches

### Android:
- Bottom nav height: 56dp
- Use Material Icons
- Elevated shadows
- Ripple effects on touch

### Cross-Platform:
- Respect platform conventions
- Consistent behavior, native appearance
- Test on both platforms

---

## ✅ Pre-Launch Checklist

### Design:
- [ ] All touch targets 48dp+
- [ ] Color contrast 4.5:1+
- [ ] Typography hierarchy clear
- [ ] Emergency button distinct

### Voice:
- [ ] Visual feedback for all states
- [ ] Confidence indicators
- [ ] Error recovery paths
- [ ] Fallback to touch

### Accessibility:
- [ ] Screen reader tested
- [ ] Keyboard navigation works
- [ ] Reduced motion respected
- [ ] Color-blind friendly

### Localization:
- [ ] English + Telugu + Hindi
- [ ] Text expansion handled
- [ ] RTL support (if needed)
- [ ] Date/number formatting

---

## 🔗 Quick Links

- Full Research: `mobile-healthcare-ux-research.md`
- Design Tokens: `apps/mobile/src/theme/tokens.ts`
- Component Library: Use React Native Paper or NativeBase
- Icons: Phosphor Icons (consistent with web)

---

*Keep this reference handy during implementation!*
