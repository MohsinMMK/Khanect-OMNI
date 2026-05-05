# Expo/React Native Best Practices Research — May 2026

## Sources (40+)
1. expo.dev/blog/upgrading-to-sdk-55
2. expo.dev/changelog/sdk-55
3. rorklab.net — Expo SDK 55 performance optimization
4. docs.expo.dev/guides/new-architecture/
5. reactnativerelay.com — SDK 55 migration guide
6. databear.com — SDK 55 features
7. rapidnative.com — React Native performance optimization 2026
8. reactnative.store — UI flair trends 2026
9. hambardzumian.com — RN performance guide 2026
10. maestro.dev — Visual testing in Maestro
11. maestro.dev — Detox vs Maestro flakiness
12. drizz.dev — Detox vs Appium vs Maestro 2026
13. medium.com — Maestro Percy visual testing
14. vizzly.dev — Visual testing RN integration
15. mintlify.com — Expo E2E testing
16. reactnative.dev/docs/accessibility
17. reactnativerelay.com — RN accessibility guide
18. oneuptime.com — RN accessibility testing 2026
19. oneuptime.com — Screen reader support
20. slicker.me — State management comparison
21. oflight.co.jp — RN state management 2026
22. pkgpulse.com — Zustand vs Jotai 2026
23. zustand.docs.pmnd.rs — Comparison
24. ncctcr.com — State management 2026
25. reactnative.dev/architecture/landing-page
26. rorklab.net — New architecture migration
27. pkgpulse.com — Fabric TurboModules guide
28. jishulabs.com — New architecture 2026
29. npmjs.com — react-native-easy-biometrics
30. github.com — react-native-biometrics
31. docs.expo.dev — Local Authentication SDK
32. expo.dev/blog/universal-and-app-links
33. reactnativerelay.com — Deep linking Expo Router
34. docs.expo.dev — iOS Universal Links
35. orm.drizzle.team — Drizzle Expo SQLite
36. expo.dev/blog/modern-sqlite-for-react-native
37. reactnativerelay.com — Offline-first apps 2026
38. logrocket.com — Drizzle React Native SQLite
39. detl.ca — Offline-first production app
40. swmansion.com — Gesture Handler Swipeable Reanimated
41. logrocket.com — Gesture handler swipe actions
42. reactnativeschool.com — Swipe gestures
43. docs.swmansion.com — Skia Reanimated integration
44. blog.logrocket.com — Skia canvas animations

---

## Key Findings

### Architecture (2026)
- **New Architecture is default** since RN 0.76 — Bridgeless mode, Fabric renderer, TurboModules
- **Old bridge retired** in RN 0.82
- **Hermes V1** default JS engine since RN 0.83
- **Expo SDK 55** supports RN 0.83.2 + React 19.2
- Minimum OS: Android API 36, Xcode 16.1+

### Performance
- Use **FlashList** instead of FlatList for long lists
- Memoize expensive components with React.memo
- Code-split with dynamic imports
- Use `expo-image` for optimized image loading (priority: high)
- Lazy load non-critical screens

### Animations
- **Reanimated v3+** is the gold standard — runs on UI thread
- **Gesture Handler** + Reanimated for swipe actions, pan gestures
- **React Native Skia** for custom graphics/canvas animations
- Spring animations preferred on iOS (damping 15, stiffness 400)
- Micro-interactions: haptics on every meaningful tap

### State Management
- **Zustand** or **Jotai** are community favorites (lightweight, no boilerplate)
- **React Query / TanStack Query** for server state
- Context API for theme, auth, localization only

### Testing
- **Maestro** is the leading E2E framework (visual testing added 2026)
- Less flaky than Detox, easier syntax
- **Jest + RNTL** for unit/integration tests
- **Percy + Maestro** for visual regression

### Accessibility
- Screen reader support: VoiceOver (iOS), TalkBack (Android)
- `maxFontSizeMultiplier` on Text/TextInput for dynamic type
- Accessibility labels on ALL interactive elements
- Focus management for navigation
- Test with real screen readers, not just linting

### Database & Offline
- **Expo SQLite + Drizzle ORM** is the 2026 standard for offline-first
- WatermelonDB as heavier alternative
- Sync strategies with conflict resolution
- SQLite migrations with Drizzle

### Security
- **expo-secure-store** for encrypted key-value (keychain/keystore)
- **expo-local-authentication** for Face ID / Touch ID / Fingerprint
- Crypto keys with biometric binding
- No sensitive data in AsyncStorage

### CI/CD
- **EAS Workflows** for automated builds, tests, submissions
- **expo-updates** for OTA updates
- Channel-based deployment (production, staging, preview)

### Notifications
- **expo-notifications** for local/push
- FCM for Android, APNs for iOS
- Notification categories, actions, rich media

### Expo Ecosystem 2026
- **expo-image**: WebP, SVG, blurhash, prefetch, memory cache
- **expo-blur**: iOS vibrancy effects, Android fallback
- **expo-linear-gradient**: Subtle background gradients
- **expo-camera**: Document scanning, barcode
- **expo-media-library**: Photo access for medical uploads
- **expo-document-picker**: File import for records

---

## Recommendations for Khanect Patient App

### Immediate Implementations
1. **expo-image** — Replace all Image components for performance
2. **Swipeable lists** — Appointment/record swipe actions (reschedule, cancel)
3. **Parallax header** — Doctor profile hero
4. **Skeleton loading** — All data-driven screens
5. **Toast notifications** — Booking success, error feedback
6. **Biometric auth** — Face ID / fingerprint login
7. **Offline indicator** — Network status banner
8. **Dynamic type** — Respect system font size settings
9. **Accessibility labels** — All buttons, inputs, cards
10. **Haptic feedback** — Every meaningful interaction

### Testing Strategy
1. Maestro E2E for critical paths (login → book → confirm)
2. Jest + RNTL for component tests
3. Visual regression for design system components
4. Accessibility audit with screen readers
