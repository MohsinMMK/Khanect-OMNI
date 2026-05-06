---
version: beta
name: Khanect Patient Mobile
description: A premium mobile healthcare UI system using a calm off-white canvas, raised white cards, black primary controls, soft grey chips, compact rounded rows, subtle mint status accents, and a floating capsule dock inspired by clean fintech mobile UI.
colors:
  background: "#F3F4F2"
  background-soft: "#ECEEEC"
  surface: "#FFFFFF"
  surface-muted: "#F7F8F6"
  surface-raised: "#FFFFFF"
  surface-pressed: "#EEF0EE"
  primary: "#111111"
  primary-active: "#111111"
  primary-foreground: "#FFFFFF"
  accent: "#19C58F"
  accent-soft: "#E8F8F2"
  success: "#12B76A"
  success-soft: "#E8F7EF"
  warning: "#E9A100"
  warning-soft: "#FFF6D8"
  error: "#D92D20"
  error-soft: "#FEE4E2"
  info: "#2D90FF"
  info-soft: "#EAF1FF"
  border: "#E6E8E4"
  border-strong: "#D8DCD6"
  text: "#101211"
  text-muted: "#667085"
  text-subtle: "#98A2B3"
  icon: "#303332"
  icon-muted: "#9AA1A9"
  input: "#FFFFFF"
  overlay: "#111111"
  dark-background: "#0B0D10"
  dark-surface: "#12161B"
  dark-surface-muted: "#1B2027"
  dark-primary: "#F5F7FA"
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
  calm-screen:
    backgroundColor: "{colors.background}"
    textColor: "{colors.text}"
    decorativeBlobs: false
  raised-card:
    backgroundColor: "{colors.surface}"
    borderColor: "{colors.border}"
    rounded: "{rounded.xl}"
    shadow: "0 16px 26px rgba(16,18,17,0.08)"
    padding: "{spacing.card-padding}"
  hero-summary-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.xl}"
    shadow: "0 18px 28px rgba(16,18,17,0.09)"
    padding: "{spacing.card-padding}"
    statusBadgeBackground: "{colors.accent}"
    statusBadgeText: "{colors.primary-foreground}"
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    typography: "{typography.label-md}"
    rounded: "{rounded.pill}"
    height: "{spacing.button-height}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    borderColor: "{colors.border}"
    typography: "{typography.label-md}"
    rounded: "{rounded.pill}"
    height: "{spacing.button-height}"
  input-soft:
    backgroundColor: "{colors.input}"
    borderColor: "{colors.border}"
    rounded: "{rounded.xl}"
    height: 64px
  floating-dock:
    backgroundColor: "{colors.surface}"
    borderColor: "{colors.border}"
    rounded: "{rounded.pill}"
    shadow: "0 14px 24px rgba(16,18,17,0.12)"
    activeTabBackground: "{colors.primary}"
    activeTabText: "{colors.primary-foreground}"
  circular-action:
    backgroundColor: "{colors.surface}"
    borderColor: "{colors.border}"
    rounded: "{rounded.pill}"
    shadow: "0 12px 22px rgba(16,18,17,0.10)"
  profile-section-card:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.xl}"
    groupedRows: true
---

# Khanect Patient Mobile Design System

## Overview

The patient app should follow a **minimal premium healthcare aesthetic** inspired by the provided reference: a soft warm-grey canvas, elevated white cards, black capsule primary actions, small rounded utility buttons, mint status badges, compact list rows, and a floating pill navigation dock. The result should feel calm, trustworthy, and modern without decorative color washes or overly glossy effects.

## Visual Direction

- **Canvas:** use a flat warm off-white or light grey background; avoid pure white full-screen backgrounds.
- **Cards:** use solid white raised surfaces with large radii, subtle borders, and soft neutral shadows.
- **Primary actions:** use black filled pills for the main action, with white text/icons.
- **Secondary actions:** use white or light-grey pills with dark text and subtle borders.
- **Status accents:** use small mint/green badges for positive states such as confirmed, improving, paid, or available.
- **Navigation:** use a floating white capsule dock with a black active pill and separate circular search/action button when needed.
- **Profile/settings:** use grouped solid-white sections with compact rows, muted metadata, and subtle dividers.
- **Healthcare content:** appointment, wallet, vitals, and care-plan cards should prioritize hierarchy, whitespace, and readable numbers over decorative backgrounds.

## Do

- Use a flat `CalmScreen` root background for polished screens.
- Use solid raised cards for summaries, appointments, vitals, and lists.
- Use one black primary button per card or section when a clear main action exists.
- Use compact rounded chips for filters, categories, and quick actions.
- Keep touch targets at least 44px.
- Keep text dark on light surfaces; reserve white text for black primary pills only.
- Use mint badges sparingly for positive status or trend indicators.
- Use haptic spring feedback through `AnimatedPressable`.

## Don't

- Don't use decorative color washes, multi-color fills, or glossy hero backgrounds.
- Don't make every card colorful; keep the interface mostly neutral.
- Don't use heavy black blocks outside primary actions and active navigation.
- Don't add hard shadows; use soft neutral elevation.
- Don't place low-contrast grey text on tinted backgrounds.
- Don't rely on color alone for medical state; pair color with text labels.

## Implementation Notes

- Prefer solid `backgroundColor` tokens over image-like backgrounds.
- `expo-blur` is optional and should be limited to the floating dock only if native performance remains smooth; otherwise use solid white.
- NativeWind remains the styling system.
- Components should map to: `CalmScreen`, `RaisedCard`, `HeroSummaryCard`, updated `Card`, updated `Button`, updated `FloatingDock`, and `CircularAction`.
- Use `boxShadow`-style neutral elevation where supported; keep shadow opacity low and avoid platform-specific heavy elevation.
