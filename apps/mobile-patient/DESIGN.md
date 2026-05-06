---
version: 1.0.0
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
  success: "#1F9D55"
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
  # 2026 Glassmorphism Tokens
  glass-surface-light: "rgba(255, 255, 255, 0.45)"
  glass-surface-dark: "rgba(17, 17, 17, 0.45)"
  glass-tint: "rgba(243, 244, 242, 0.3)"
  glass-border-light: "rgba(255, 255, 255, 0.5)"
  glass-border-dark: "rgba(255, 255, 255, 0.15)"
  # Dark Mode overrides
  dark-background: "#0B0D10"
  dark-surface: "#12161B"
  dark-surface-muted: "#1B2027"
  dark-primary: "#F5F7FA"
  dark-primary-foreground: "#071018"
  dark-border: "#2A3038"
  dark-text: "#F5F7FA"
  dark-text-muted: "#B3BBC5"
  dark-accent: "#FFD75A"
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
    shadowIOS:
      shadowColor: "#101211"
      shadowOffset: { width: 0, height: 16 }
      shadowRadius: 26
      shadowOpacity: 0.08
    shadowAndroid:
      elevation: 8
    padding: "{spacing.card-padding}"
  hero-summary-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.xl}"
    shadowIOS:
      shadowColor: "#101211"
      shadowOffset: { width: 0, height: 18 }
      shadowRadius: 28
      shadowOpacity: 0.09
    shadowAndroid:
      elevation: 9
    padding: "{spacing.card-padding}"
    statusBadgeBackground: "{colors.accent-soft}"
    statusBadgeText: "{colors.text}"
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
  # iOS 26 Liquid Glass Dock Target
  # Visual target: native floating capsule tab bar.
  # Implementation: Use expo-router/unstable-native-tabs (NativeTabs).
  # Do NOT set background, shadow, or radius manually on iOS;
  # the OS renders Liquid Glass automatically.
  # For Android, NativeTabs renders Material 3 natively.
  floating-dock:
    type: "native-tabs-target"
    indicatorColor: "{colors.primary}"
    blurEffect: "systemChromeMaterial"
  circular-action:
    backgroundColor: "{colors.surface}"
    borderColor: "{colors.border}"
    rounded: "{rounded.pill}"
    shadowIOS:
      shadowColor: "#101211"
      shadowOffset: { width: 0, height: 12 }
      shadowRadius: 22
      shadowOpacity: 0.10
    shadowAndroid:
      elevation: 7
  profile-section-card:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.xl}"
    # Implementation: render child rows with no vertical gap
    # and optional hairline dividers between rows.
  # Frosted Glass Contextual Overlay
  # Use ONLY for short-form elements overlapping changing context:
  # map overlays, sticky sub-headers, contextual modals/bottom sheets.
  # Never use for body text, forms, or long-form medical data.
  glass-contextual:
    backgroundColor: "{colors.glass-surface-light}"
    overlayTint: "{colors.glass-tint}"
    borderColor: "{colors.glass-border-light}"
    borderWidth: 1
    rounded: "{rounded.xl}"
    blurLibrary: "expo-blur"
    blurMethod: "dimezisBlurView"
    intensity: 20
    fallbackColor: "{colors.surface}"
---

# Khanect Patient Mobile Design System

## Overview

The patient app follows a **minimal premium healthcare aesthetic** inspired by clean fintech mobile UI: a soft warm-grey canvas, elevated white cards, black capsule primary actions, small rounded utility buttons, mint status badges, compact list rows, and a floating pill navigation dock. The result feels calm, trustworthy, and modern without decorative color washes or overly glossy effects.

Elevated layers — such as floating navigation, contextual alerts, and modals — utilise strict, heavily tinted frosted glass to establish a z-axis hierarchy without sacrificing accessibility.

## Visual Direction & Glass Usage

- **Canvas:** use a flat warm off-white or light grey background; avoid pure white full-screen backgrounds.
- **Cards & Healthcare Content:** use **solid white** raised surfaces with large radii, subtle borders, and soft neutral shadows. Appointments, wallets, vitals, and long-form medical text **must strictly use solid cards**. Never use glass for primary reading surfaces or forms.
- **Liquid Glass Navigation (iOS 26 Style):** the bottom tab bar floats as a detached capsule above the bezels. It dynamically adapts, refracting background content lightly.
- **Frosted Glass (Contextual):** use heavily tinted frosted glass *only* for short-form elements overlapping changing context — map overlays, sticky sub-headers / toolbars, and contextual modals / bottom sheets.
- **Primary actions:** use solid black filled pills for the main action, with white text/icons. Ensure buttons contrast sharply against blurs.
- **Secondary actions:** use white or light-grey pills with dark text and subtle borders.
- **Status accents:** use small mint/green badges for positive states such as confirmed, improving, paid, or available.
- **Profile/settings:** use grouped solid-white sections with compact rows, muted metadata, and subtle dividers.
- **Healthcare content:** appointment, wallet, vitals, and care-plan cards should prioritise hierarchy, whitespace, and readable numbers over decorative backgrounds.

## Do

- Use a flat `CalmScreen` root background for polished screens.
- Use solid raised cards for summaries, appointments, vitals, and lists.
- Use one black primary button per card or section when a clear main action exists.
- Use compact rounded chips for filters, categories, and quick actions.
- Keep touch targets at least 44px.
- Keep text dark on light surfaces; reserve white text for black primary pills only.
- Use mint badges sparingly for positive status or trend indicators.
- Use haptic spring feedback through `AnimatedPressable`.
- **Do use Tint with Blur:** modern frosted glass must combine Expo `BlurView` `tint="light"` with a solid tint overlay (`{colors.glass-tint}`) to ensure text readability across light/dark dynamic backgrounds.
- **Do add Edge Highlights:** all glass elements must have a 1px subtle border (`{colors.glass-border-light}`) so UI boundaries remain clearly defined.
- **Do provide Fallbacks:** use a solid `{colors.surface}` fallback when Android blur support or runtime performance is not acceptable.

## Don't

- Don't use decorative color washes, multi-color fills, or glossy hero backgrounds.
- Don't make every card colorful; keep the interface mostly neutral.
- Don't use heavy black blocks outside primary actions and active navigation.
- Don't add hard shadows; use soft neutral elevation.
- Don't place low-contrast grey text on tinted backgrounds.
- Don't rely on color alone for medical state; pair color with text labels.
- **Don't use overlapping blurs:** avoid stacking more than 2 blurred layers; it creates visual noise and tanks performance.
- **Don't use glass behind body text:** do not place long-form medical data, paragraphs, or form inputs on transparent or frosted surfaces.
- **Don't use soft gradients:** keep the UI grounded in solid healthcare reliability; no decorative ambient background colour washes.

## Expo Implementation Directives

1. **Font Loading:** Load `Inter` via `expo-font` before rendering any text. React Native 0.72+ gracefully falls back to the system font if a custom font is unavailable, but preloading ensures consistent typography across platforms.

2. **Native Liquid Glass (Tabs):**
   - Use `NativeTabs` from `expo-router/unstable-native-tabs`. This delegates rendering to the OS, granting automatic native Liquid Glass styling on iOS 26, standard iOS styling on older versions, and Material 3 on Android without custom UI hacking.
   - The `floating-dock` component above is a **visual target**, not an API prop map. The OS controls background, shadow, and geometry automatically. Do not attempt to pass `rounded`, `shadow`, `detached`, or `activeTabBackground` to `NativeTabs`.

3. **Frosted Glass Components:**
   - For contextual glass overlays (map overlays, sticky headers, modals), use `expo-blur`:

     ```jsx
     <BlurView
       intensity={20}
       tint="light"
       blurMethod="dimezisBlurView"
       style={styles.glass}
     >
       <View>{/* interactive content goes here */}</View>
     </BlurView>
     ```

   - Wrap interactive content in `View` elements *inside* the `BlurView` to maintain a single render layer.
   - On Android, follow Expo BlurView's Android support requirements and fall back to a solid `{colors.surface}` background if blur quality or performance is unacceptable.

4. **Shadows (React Native):**
   - iOS: use `shadowColor`, `shadowOffset`, `shadowRadius`, and `shadowOpacity` with low opacity (<= 0.12).
   - Android: use low `elevation` values (typically 6–10).
   - The YAML `shadowIOS` / `shadowAndroid` blocks are the authoritative spec; CSS-style shadow strings in comments are for designer reference only.

5. **Icon System:**
   - Use Phosphor icons (`phosphor-react-native`) for all in-screen UI elements (cards, lists, buttons, headers).
   - `NativeTabs` tab bar icons require platform-native symbols: use `sf` (SF Symbols) on iOS and `md` (Material Symbols) on Android via `NativeTabs.Trigger.Icon`. Phosphor icons cannot be used inside `NativeTabs.Trigger.Icon`.

6. **Styling System:**
   - Continue using `NativeWind` for atomic utility classes, mapping standard components to the definitions defined in the YAML structure above.

6. **Performance:**
   - Never stack more than 2 blurred layers.
   - If glass surfaces drop rendering below 60fps, immediately fall back to a solid `surface` background.
