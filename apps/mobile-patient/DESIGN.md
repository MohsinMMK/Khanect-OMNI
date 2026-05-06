---
version: beta
name: Khanect Patient Mobile
description: A premium mobile healthcare UI system using soft grey canvases, elevated white glass cards, blue/purple/cyan liquid gradients, frosted bottom docks, pill controls, compact healthcare cards, and accessible motion-first interactions.
colors:
  background: "#F7FAFF"
  background-soft: "#EEF4FF"
  surface: "#FFFFFF"
  surface-muted: "#EEF4FF"
  surface-raised: "#FFFFFF"
  glass: "rgba(255,255,255,0.72)"
  glass-strong: "rgba(255,255,255,0.88)"
  glass-border: "rgba(255,255,255,0.72)"
  primary: "#2D90FF"
  primary-active: "#6B5BFF"
  primary-foreground: "#FFFFFF"
  gradient-start: "#2D90FF"
  gradient-mid: "#6B5BFF"
  gradient-end: "#6CE2FF"
  accent: "#6CE2FF"
  accent-soft: "#EAFBFF"
  success: "#12B76A"
  success-soft: "#E8F7EF"
  warning: "#E9A100"
  warning-soft: "#FFF6D8"
  error: "#D92D20"
  error-soft: "#FEE4E2"
  info: "#2D90FF"
  info-soft: "#EAF1FF"
  border: "#E6ECF5"
  border-strong: "#D6E0EF"
  text: "#101828"
  text-muted: "#667085"
  text-subtle: "#98A2B3"
  icon: "#3F454B"
  icon-muted: "#9AA1A9"
  input: "rgba(255,255,255,0.78)"
  overlay: "#111111"
  dark-background: "#0B0D10"
  dark-surface: "#12161B"
  dark-surface-muted: "#1B2027"
  dark-primary: "#6CE2FF"
  dark-primary-foreground: "#071018"
  dark-border: "#2A3038"
  dark-text: "#F5F7FA"
  dark-text-muted: "#B3BBC5"
typography:
  display:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: "700"
    lineHeight: 40px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: "700"
    lineHeight: 32px
    letterSpacing: -0.015em
  headline-md:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: "700"
    lineHeight: 28px
    letterSpacing: -0.01em
  title-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: "700"
    lineHeight: 24px
  title-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: "600"
    lineHeight: 22px
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: "400"
    lineHeight: 24px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: "400"
    lineHeight: 20px
  body-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: "400"
    lineHeight: 16px
  label-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: "600"
    lineHeight: 20px
  label-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: "600"
    lineHeight: 16px
  micro:
    fontFamily: Inter
    fontSize: 10px
    fontWeight: "600"
    lineHeight: 14px
rounded:
  xs: 6px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 22px
  screen: 28px
  pill: 9999px
spacing:
  xxs: 2px
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  2xl: 32px
  3xl: 40px
  screen-padding: 20px
  card-padding: 16px
  field-height: 44px
  button-height: 52px
  tab-height: 36px
components:
  gradient-screen:
    background: "linear-gradient(135deg, #F7FAFF 0%, #EEF4FF 34%, #F8F8F5 72%, #FFFFFF 100%)"
    decorativeBlobs: true
    textColor: "{colors.text}"
  glass-card:
    backgroundColor: "{colors.glass}"
    borderColor: "{colors.glass-border}"
    rounded: "{rounded.xl}"
    shadow: "0 18px 28px rgba(142,165,201,0.22)"
    blur: 36
    padding: "{spacing.card-padding}"
  liquid-gradient-card:
    background: "linear-gradient(135deg, #2D90FF 0%, #6B5BFF 52%, #6CE2FF 100%)"
    textColor: "{colors.primary-foreground}"
    rounded: "{rounded.xl}"
    shadow: "0 18px 30px rgba(45,144,255,0.28)"
    padding: "{spacing.card-padding}"
  button-primary:
    background: "linear-gradient(135deg, #2D90FF 0%, #6B5BFF 52%, #6CE2FF 100%)"
    textColor: "{colors.primary-foreground}"
    typography: "{typography.label-md}"
    rounded: "{rounded.pill}"
    height: "{spacing.button-height}"
  input-glass:
    backgroundColor: "{colors.input}"
    borderColor: "{colors.glass-border}"
    rounded: "{rounded.xl}"
    height: 64px
  floating-dock:
    backgroundColor: "{colors.glass-strong}"
    borderColor: "{colors.glass-border}"
    blur: 36
    rounded: "{rounded.pill}"
    activeTabBackground: "linear-gradient(135deg, #2D90FF, #6B5BFF, #6CE2FF)"
  profile-section-card:
    backgroundColor: "{colors.glass}"
    rounded: "{rounded.xl}"
    groupedRows: true
---

# Khanect Patient Mobile Design System

## Overview

The patient app now follows a **liquid glass healthcare aesthetic** inspired by the provided references: soft grey-blue canvas, white frosted cards, compact rounded rows, blue/purple/cyan gradient CTAs, and a floating translucent dock. The system should feel premium, calm, and medical-grade while staying readable and accessible.

## Visual Direction

- **Canvas:** soft off-white/blue-grey gradient, never flat pure white.
- **Cards:** frosted glass surfaces with white translucent fills, hairline white borders, large radii, and soft elevation.
- **Primary actions:** liquid blue → purple → cyan gradient pills.
- **Navigation:** floating glass dock with gradient active pill and separate circular search action.
- **Profile/settings:** grouped glass sections with compact rows and subtle dividers.
- **Healthcare content:** appointment cards can use the liquid gradient for high-priority upcoming events.

## Do

- Use `GradientScreen` as the root background for polished screens.
- Use `Card variant="glass"` for elevated white glass content.
- Use `Card variant="gradient"` for hero appointment or high-value CTA cards.
- Keep touch targets at least 44px.
- Keep text dark on glass; use white text only on gradient surfaces.
- Use haptic spring feedback through `AnimatedPressable`.

## Don't

- Don't use heavy black blocks except for destructive/confirmation contrast.
- Don't add hard shadows; use soft blue-grey elevation.
- Don't overuse gradients on every card — reserve them for CTAs and hero cards.
- Don't place low-contrast grey text on gradient backgrounds.

## Implementation Notes

- `expo-linear-gradient` powers liquid gradients.
- `expo-blur` powers native frosted surfaces on iOS/Android; web falls back to translucent gradients.
- NativeWind remains the styling system.
- Components added: `GradientScreen`, `GlassSurface`, updated `Card`, updated `Button`, updated `FloatingDock`.
