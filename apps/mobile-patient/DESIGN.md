---
version: alpha
name: Khanect Patient Mobile
description: A calm, premium mobile healthcare booking design system for the Khanect patient app, inspired by a white-card appointment flow with black CTAs, soft neutral backgrounds, compact doctor cards, rounded specialty icons, and clear booking actions.
colors:
  background: "#F7F7F5"
  surface: "#FFFFFF"
  surface-muted: "#F2F2EF"
  surface-raised: "#FFFFFF"
  primary: "#111111"
  on-primary: "#FFFFFF"
  secondary: "#6F767E"
  on-secondary: "#FFFFFF"
  accent: "#F5C542"
  accent-soft: "#FFF4C7"
  success: "#1F9D55"
  success-soft: "#E8F7EF"
  warning: "#E9A100"
  warning-soft: "#FFF6D8"
  error: "#D92D20"
  error-soft: "#FEE4E2"
  info: "#2563EB"
  info-soft: "#EAF1FF"
  border: "#E6E6E2"
  border-strong: "#D6D6D0"
  text: "#101828"
  text-muted: "#667085"
  text-subtle: "#98A2B3"
  icon: "#3F454B"
  icon-muted: "#9AA1A9"
  input: "#FAFAF9"
  overlay: "#111111"
  dark-background: "#0B0D10"
  dark-surface: "#12161B"
  dark-surface-muted: "#1B2027"
  dark-surface-raised: "#171B21"
  dark-primary: "#FFFFFF"
  dark-on-primary: "#111111"
  dark-secondary: "#A7B0BA"
  dark-border: "#2A3038"
  dark-border-strong: "#3A424D"
  dark-text: "#F5F7FA"
  dark-text-muted: "#B3BBC5"
  dark-text-subtle: "#7D8792"
  dark-icon: "#D0D5DD"
  dark-icon-muted: "#8A94A1"
  dark-input: "#151A20"
  dark-accent: "#FFD75A"
  dark-accent-soft: "#3A300B"
  dark-success-soft: "#10291C"
  dark-warning-soft: "#33270A"
  dark-error-soft: "#351412"
  dark-info-soft: "#101D35"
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
  app-screen:
    backgroundColor: "{colors.background}"
    textColor: "{colors.text}"
    padding: "{spacing.screen-padding}"
  phone-shell:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.screen}"
    padding: "{spacing.lg}"
  card-default:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.lg}"
    padding: "{spacing.card-padding}"
  card-selected:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.lg}"
    padding: "{spacing.card-padding}"
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label-md}"
    rounded: "{rounded.pill}"
    height: "{spacing.button-height}"
    padding: "{spacing.lg}"
  button-primary-pressed:
    backgroundColor: "#2A2A2A"
    textColor: "{colors.on-primary}"
  input-field:
    backgroundColor: "{colors.input}"
    textColor: "{colors.text}"
    typography: "{typography.body-md}"
    rounded: "{rounded.md}"
    height: "{spacing.field-height}"
    padding: "{spacing.md}"
  specialty-tile:
    backgroundColor: "{colors.surface-muted}"
    textColor: "{colors.icon}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.lg}"
    padding: "{spacing.md}"
  date-chip:
    backgroundColor: "{colors.surface-muted}"
    textColor: "{colors.text}"
    typography: "{typography.micro}"
    rounded: "{rounded.pill}"
    padding: "{spacing.sm}"
  date-chip-selected:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.micro}"
    rounded: "{rounded.pill}"
    padding: "{spacing.sm}"
  rating-badge:
    backgroundColor: "{colors.accent-soft}"
    textColor: "{colors.text}"
    typography: "{typography.micro}"
    rounded: "{rounded.pill}"
    padding: "{spacing.xs}"
  profile-stat:
    backgroundColor: "{colors.surface-muted}"
    textColor: "{colors.text}"
    typography: "{typography.micro}"
    rounded: "{rounded.md}"
    padding: "{spacing.sm}"
---

## Overview

Khanect Patient Mobile is a calm, premium appointment-booking experience for patients. The target visual language is **clinical minimalism with warm white cards**: lots of white space, highly legible black CTAs, compact medical metadata, and rounded specialty icons.

The reference flow contains three core screens:

1. **Find Care** — patient chooses specialty, location, and date.
2. **Find Doctor** — patient compares available doctors and day/time chips.
3. **Doctor Profile** — patient reviews expertise, ratings, details, and books.

The interface should feel quiet, trustworthy, and fast. Avoid decorative gradients, glassmorphism, heavy shadows, saturated color blocks, or noisy dashboards. The patient should always know the next action.

## Colors

The palette is intentionally restrained and supports both light and dark mode.

### Light mode

- **Background (`#F7F7F5`)** creates a warm off-white canvas behind phone screens and page content.
- **Surface (`#FFFFFF`)** is the default screen and card color.
- **Primary (`#111111`)** is reserved for decisive CTAs, selected doctor cards, selected date chips, and primary text emphasis.
- **Accent (`#F5C542`)** is used only for ratings, stars, and small quality indicators.
- **Muted neutrals** support inputs, specialty tiles, disabled metadata, and borders.
- **Semantic colors** are available for healthcare feedback but should remain soft and low-noise.

### Dark mode

Dark mode must preserve the same calm appointment-booking hierarchy rather than becoming high-contrast neon.

- **Dark background (`#0B0D10`)** replaces warm off-white with near-black charcoal.
- **Dark surface (`#12161B`)** is the default screen/card surface.
- **Dark surface muted (`#1B2027`)** is used for inputs, specialty tiles, chips, and inactive tabs.
- **Dark primary (`#FFFFFF`)** is used for decisive CTAs in dark mode, with black text via `dark-on-primary`.
- **Dark selected cards** may invert to white surface with black text, or use `dark-surface-muted` with a strong border if a full inversion feels too bright.
- **Dark accent (`#FFD75A`)** remains only for ratings/stars.
- **Dark borders** should be visible but quiet: use `dark-border` for hairlines and `dark-border-strong` only for selected/focused controls.

Do not use blue as the primary booking color in this mobile patient flow. Blue can appear for informational states only.

## Typography

Use **Inter** for all patient mobile UI. It is neutral, legible at small sizes, and matches the clean healthcare appointment aesthetic.

- **Headlines** are compact and confident, usually 20–24px.
- **Doctor names and screen titles** use 16–20px semibold/bold weights.
- **Metadata** such as specialty, location, experience, and date labels uses 10–12px.
- **Buttons** use 14px semibold text.
- Avoid all-caps except for very small status labels where needed.

## Layout

Design mobile-first for a 360–430px viewport.

- Use a single-column screen with `20px` horizontal padding.
- Keep primary CTAs full width and pinned near the bottom when the task is transactional.
- Maintain generous vertical rhythm; avoid dense admin-style tables.
- Use compact cards for doctor search results, but preserve breathing room between image, name, rating, specialty, and chips.
- Specialty selection uses a 3-column icon grid on standard phones.
- Doctor profile stats use 3 compact columns: experience, patients, operations/procedures.

Recommended screen structure:

- Header row with back affordance and title.
- Search/filter fields or profile hero.
- Primary content cards.
- Persistent or final CTA.

## Elevation & Depth

Depth should be subtle and mostly expressed through spacing, soft tonal surfaces, and hairline borders.

- Cards sit on white surfaces with light borders.
- Shadows, if used, must be very soft and low opacity.
- Avoid glass blur, floating neon effects, and strong drop shadows.
- Selected cards may invert to black with white text instead of increasing elevation.

The UI should feel like a premium printed medical appointment card, not a social media feed.

## Shapes

Rounded geometry is a key part of the patient-friendly tone.

- Screen mockups and large panels use `28px` radius.
- Cards use `16px` radius.
- Inputs use `12px` radius.
- CTAs and compact chips use pill radius.
- Specialty icon tiles should be circular or softly rounded squares depending on platform icon constraints.

Use consistent radii. Do not mix sharp corners with heavily rounded CTAs in the same component group.

## Components

### Find Care screen

Purpose: let patients define care intent quickly.

Required elements:

- Screen title: `Find Care`
- Specialty/search input, example: `Psychologist - Anxiety`
- Location input, example: `California`
- Date input, example: `20/09/2026`
- Primary CTA: `Continue`
- Specialty grid: Dental, Cardiology, Lungs, Brain, Ear, Optometry

Behavior:

- Inputs should look tappable, not form-heavy.
- Specialty tiles use simple line icons and muted circular containers.
- Continue button is black, full-width, pill-shaped.

### Find Doctor screen

Purpose: compare available doctors without overwhelming the patient.

Required elements:

- Back affordance
- Title: `Find Doctor`
- Search input
- Result count, example: `267 Doctors found`
- Doctor cards with image, name, specialty, rating, match/availability indicator, and day chips
- View/filter icons in the result toolbar

Behavior:

- Use a white card for normal doctors.
- Use a black selected card for the currently focused doctor.
- Day chips should be horizontally scrollable if needed.
- Keep doctor image small and circular/rounded.

### Doctor Profile screen

Purpose: build confidence and convert to booking.

Required elements:

- Back affordance
- Title: `Doctor Profile`
- Doctor image
- Doctor name, example: `Dr. Adam Max`
- Specialty, example: `Psychologist`
- Message affordance
- Stats: experience, patients, operations/procedures
- Tabs: About, Reviews, Availability
- About text with truncation affordance
- Review summary: `4.5`, star row, total reviews
- Primary CTA: `Book Now`

Behavior:

- Keep the profile image high in the hierarchy but not oversized.
- Stats should be compact, scannable, and aligned.
- Tabs are low-contrast; active tab uses darker text and underline or tonal fill.
- Book Now remains the dominant action.

## Do's and Don'ts

### Do

- Use black primary CTAs for patient booking actions in light mode.
- Use white primary CTAs with black text in dark mode.
- Use warm off-white backgrounds and white cards in light mode.
- Use charcoal backgrounds and dark raised cards in dark mode.
- Use line icons with simple medical metaphors.
- Keep text short and patient-friendly.
- Preserve large tap targets: minimum 44px height.
- Use yellow only for ratings/stars.
- Prefer selected-state inversion over adding more decoration.

### Don't

- Do not use glassmorphism, blur panels, neon gradients, or heavy shadows.
- Do not overcrowd doctor cards with admin metrics.
- Do not use red/orange as default CTAs for booking unless representing an alert.
- Do not hide the primary booking action below excessive text.
- Do not introduce complex table layouts on mobile.
- Do not mix multiple accent colors in the same screen.
