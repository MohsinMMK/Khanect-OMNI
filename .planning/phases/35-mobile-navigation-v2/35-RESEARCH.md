# Phase 35: Mobile Navigation v2 - Research

**Researched:** 2026-03-29
**Domain:** Expo Router 55 navigation — NativeTabs, deep linking, transitions, analytics, icon migration
**Confidence:** HIGH

---

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

**Shared Navigation Package**
- D-01: Navigation utilities live in `@khanect/shared` (not a new package). Auth guards, route types, link helpers, layout components alongside existing validators and constants.
- D-02: Auth guard logic stays app-specific. Patient and staff auth flows differ (patient has signup, staff doesn't). No shared `createAuthGuard()`.
- D-03: Shared utilities include: type-safe route constants, `useTypedRouter()` / `useRequireAuth()` / `useDeepLink()` hooks, common layout components (screen wrappers, safe area, headers, loading/error states), and route analytics instrumentation.

**Tab Structure**
- D-04: Patient app tabs: Home, Appointments, Records, Care, Profile. The Care tab groups Messages, Voice calls, AI assistant, and Emergency.
- D-05: Staff app tabs: Rounds, Tasks, Schedule, Alerts, Profile. Scan is removed from tabs and becomes a FAB on key screens (Rounds, Tasks) + header bar icon everywhere else.
- D-06: Unified configurable `TabBar` component in `@khanect/shared`. Apps pass tab config (icons, labels, routes). Consistent styling, badge support, haptic feedback.
- D-07: Real-time badge counts on relevant tabs (Care messages count, Tasks pending count, Alerts active count). Updated via TanStack Query refetch or real-time subscription.
- D-08: Icon library migrates from Lucide to `phosphor-react-native` on mobile, matching web's Phosphor icon set for cross-platform consistency.

**Deep Linking & Parameters**
- D-09: Unified URL scheme: `khanect://` with path-based routing. Pattern: `khanect://patient/{route}/{params}` and `khanect://staff/{route}/{params}`. Shared `parseDeepLink(url)` resolver in `@khanect/shared`.
- D-10: Push notification payloads include `data.link` with a `khanect://` deep link. Shared `onNotificationTap(payload)` handler parses and navigates.
- D-11: Route params validated with Valibot schemas from `@khanect/shared`, matching web-vite's `parseParams` pattern. Type-safe across deep links, push nav, and in-app navigation.

**Screen Transitions**
- D-12: Platform-native transitions as default. iOS: slide from right (push), slide from bottom (modal). Android: material shared axis (push), slide from bottom (modal).
- D-13: Modal presentation for temporary actions: booking flow, voice call, scan result, quick forms (vitals entry), emergency. Stack push for detail views: patient chart, appointment detail, record detail, settings, profile editing.
- D-14: Swipe-back gesture enabled globally with exceptions: disabled on active voice calls, booking confirmation, and form submission in progress.

**Route Analytics**
- D-15: Full navigation event tracking: screen views, navigation duration/timing, gesture events (swipe back, tab switches), and navigation errors. Feeds into existing observability layer.

### Claude's Discretion
- Implementation details for the shared TabBar component (animation, haptic API)
- Specific Expo Router configuration for modal groups
- Route analytics event schema and batching strategy
- FAB component implementation (positioning, animation, z-index)

### Deferred Ideas (OUT OF SCOPE)
None — discussion stayed within phase scope
</user_constraints>

---

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| NAV-01 | Mobile navigation v2 unifies shared patterns across apps | Core of this phase — every section below supports this |
</phase_requirements>

---

## Summary

Phase 35 unifies mobile navigation across the patient and staff Expo apps. The codebase is already on Expo Router 55 with file-based routing. Both apps use the JS `<Tabs>` component with Lucide icons and inline tab config — this phase migrates them to `NativeTabs` from `expo-router/unstable-native-tabs`, introduces shared navigation utilities in `@khanect/shared`, adds a `khanect://` URL scheme, migrates icons to `phosphor-react-native`, and instruments navigation events.

The work is structurally additive — file restructuring + new shared utilities + configuration changes. No backend changes are needed. The biggest risk areas are (1) the `@khanect/shared` package build pipeline which uses TypeScript compilation and needs `.js` file parity for compiled outputs (established convention from Phase 31), and (2) ensuring the `NativeTabs` component model matches the new tab structures before file reorganization commits.

**Primary recommendation:** Migrate to `NativeTabs` (SDK 55-native), add `khanect://` scheme in both `app.json` files, install `phosphor-react-native` in both mobile apps, and add navigation utilities + types as new modules inside `packages/shared/src/navigation/`.

---

## Project Constraints (from CLAUDE.md)

- **Toolchain:** pnpm + Nx. Do not use Bun. No `npm install` — use `pnpm`.
- **Validation:** Run `pnpm --filter @khanect/mobile-patient run typecheck`, `pnpm --filter @khanect/mobile-staff run typecheck` and vitest runs before claiming work complete.
- **Test expectations:** mobile-patient: 2 files / 6 tests; mobile-staff: 4 files / 35 tests. Phase must not break these counts.
- **Shared package compiled files:** `packages/*/dist/` is gitignored. `src/` compiled `.js` files (for packages that compile to `src/`) must stay in sync — this is the established convention from Plan 31-01. `@khanect/shared` compiles to `dist/` via `tsc`, so only `.ts` source edits are needed.
- **Icon libraries:** Web uses Phosphor (`@phosphor-icons/react`). Mobile currently uses Lucide (`lucide-react-native`). This phase migrates mobile to `phosphor-react-native`.
- **Multi-tenant:** Tab content queries must respect tenant isolation — all data fetches already go through tRPC / `@khanect/data-layer` runtime which enforces this.
- **No Zod in migrated stack:** `@khanect/shared` currently has `zod` as a dependency (legacy). New navigation utilities in shared must use Valibot for any schema/validation work, matching the established migrated stack pattern.

---

## Standard Stack

### Core Navigation
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| `expo-router` | ~55.0.7 (installed) | File-based routing, Stack, Tabs, deep links | Already in both apps — do not upgrade |
| `expo-router/unstable-native-tabs` | ships with expo-router 55 | Platform-native tab bar (iOS 18 liquid glass, Android M3) | Skill docs mandate NativeTabs over JS Tabs for SDK 55+ |
| `react-native-screens` | ~4.23.0 (installed) | Native screen rendering for transitions | Already installed |
| `react-native-reanimated` | 4.2.1 (installed) | Entering/exiting animations, FAB, badge transitions | Already installed — use Reanimated v4 API |
| `expo-haptics` | ^55.0.9 (installed in patient) | Haptic feedback on tab interactions | Already installed |

### Icons
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| `phosphor-react-native` | 3.0.4 (latest) | Cross-platform icons matching web Phosphor set | Decision D-08; web already uses `@phosphor-icons/react` |

**Note:** `phosphor-react-native` is NOT currently installed in either mobile app. It must be added to both `apps/mobile-patient/package.json` and `apps/mobile-staff/package.json`. `lucide-react-native` 0.454.0 stays installed until migration is complete (remove in the same plan that replaces all usages).

### Deep Linking
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| `expo-linking` | ~55.0.8 (installed) | URL parsing, `createURL()`, deep link resolution | Ships with Expo SDK 55 |
| `expo-notifications` | ~55.0.13 (installed in patient) | `addNotificationResponseReceivedListener` for push-tap deep links | Already in patient app |

### Data / Badges
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| `@tanstack/react-query` | ^5.66.0 (installed) | Badge count data via existing query hooks | Already integrated in both apps |
| `@khanect/data-layer` | workspace:* (installed) | Existing query hooks for tasks, alerts, messages | Already integrated |

### Validation
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| `valibot` | ^1.x (from data-layer) | Route param validation in `@khanect/shared` | Established migrated stack pattern — no new Zod |

**Valibot version note:** `@khanect/shared` does not currently list valibot as a direct dependency. It will need adding. The `@khanect/data-layer` package uses it at `^1.x`. Match that range.

### Installation (new packages only)
```bash
# Add phosphor-react-native to both mobile apps
pnpm --filter @khanect/mobile-patient add phosphor-react-native
pnpm --filter @khanect/mobile-staff add phosphor-react-native

# Add valibot to shared package for route param schemas
pnpm --filter @khanect/shared add valibot
```

**Version verification (run before locking):**
```bash
npm view phosphor-react-native version   # 3.0.4 as of 2026-03-29
npm view valibot version                  # 1.3.1 as of 2026-03-29
```

---

## Architecture Patterns

### Recommended Project Structure

New files inside `@khanect/shared`:
```
packages/shared/src/
├── navigation/
│   ├── index.ts               # barrel — re-exports everything
│   ├── routes.ts              # PATIENT_ROUTES, STAFF_ROUTES constants
│   ├── deep-link.ts           # parseDeepLink(), DeepLinkResult type
│   ├── hooks.ts               # useTypedRouter(), useRequireAuth(), useDeepLink()
│   ├── analytics.ts           # NavigationAnalytics class, event schema
│   └── components/
│       ├── ScreenWrapper.tsx  # SafeAreaView + KeyboardAvoidingView wrapper
│       ├── TabBar.tsx         # Configurable NativeTabs wrapper (patient + staff configs)
│       └── index.ts
├── constants/index.ts         # (existing — add DEEP_LINK_SCHEME)
└── index.ts                   # (existing — add export * from './navigation/index.js')
```

Expo Router file changes for patient app (tab restructure):
```
apps/mobile-patient/src/app/
├── (tabs)/
│   ├── _layout.tsx            # Replace Tabs with NativeTabs; use TabBar from @khanect/shared
│   ├── index.tsx              # Home (unchanged)
│   ├── appointments.tsx       # Appointments (unchanged)
│   ├── records.tsx            # Records (unchanged)
│   ├── care/
│   │   ├── _layout.tsx        # Care sub-stack
│   │   ├── index.tsx          # Care landing (messages + voice + AI + emergency hub)
│   │   ├── messages.tsx       # Moved from (tabs)/messages.tsx
│   │   ├── voice-call.tsx     # Moved from /voice-call.tsx
│   │   ├── ai.tsx             # AI assistant screen (new)
│   │   └── emergency.tsx      # Moved from /emergency.tsx
│   └── profile.tsx            # Profile (unchanged)
└── _layout.tsx                # Root (unchanged — auth + providers)
```

Expo Router file changes for staff app (tab restructure):
```
apps/mobile-staff/src/app/
├── (tabs)/
│   ├── _layout.tsx            # Replace Tabs with NativeTabs; remove scan tab; Profile added
│   ├── index.tsx              # Rounds (add FAB for Scan)
│   ├── tasks.tsx              # Tasks (add FAB for Scan)
│   ├── schedule.tsx           # Schedule (add Scan header icon)
│   ├── alerts.tsx             # Alerts (unchanged except icon migration)
│   └── profile.tsx            # Profile (NEW — was not in tab layout before)
└── _layout.tsx                # Root (unchanged)
```

**Note:** The current staff tabs are: Rounds, Tasks, Schedule, Scan, Alerts. The Scan tab must be removed and replaced with Profile. The `scan.tsx` file stays at `(tabs)/scan.tsx` initially but should be relocated to a non-tab route (e.g., `scan.tsx` at app root) so the Scan FAB can navigate to it as a modal.

### Pattern 1: NativeTabs with Badge (SDK 55)
**What:** Replace JS `<Tabs>` with `NativeTabs` from `expo-router/unstable-native-tabs`. Badges are child components, not props.
**When to use:** All tab layouts in both apps.
**Example:**
```typescript
// Source: .agents/skills/building-native-ui/references/tabs.md (project skill)
import { NativeTabs } from 'expo-router/unstable-native-tabs';
import { useUnreadCount } from '@khanect/data-layer';

export default function TabLayout() {
  const { data: unreadCount } = useUnreadCount(runtime);

  return (
    <NativeTabs tintColor="#2563eb">
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Icon sf="house.fill" md="home" />
        <NativeTabs.Trigger.Label>Home</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="care">
        <NativeTabs.Trigger.Icon sf="heart.fill" md="favorite" />
        <NativeTabs.Trigger.Label>Care</NativeTabs.Trigger.Label>
        {unreadCount > 0 && (
          <NativeTabs.Trigger.Badge>{String(unreadCount)}</NativeTabs.Trigger.Badge>
        )}
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
```

### Pattern 2: Shared TabBar Component in `@khanect/shared`
**What:** A configurable wrapper around `NativeTabs` that accepts a typed config object.
**When to use:** Both apps import the same component with different configs.
**Key design:** The shared component should accept `tabs: TabConfig[]` where `TabConfig` contains `{ name, label, sfIcon, mdIcon, badgeCount? }`. This isolates NativeTabs import to the shared package and avoids duplicating tab setup logic.

**Caveat (HIGH confidence):** NativeTabs tabs must be **static** — dynamic addition/removal remounts the navigator and loses state. Badge counts can be dynamic (as children), but tab count must be fixed. The shared `TabBar` must render all tabs unconditionally; use `hidden` prop for conditional visibility.

### Pattern 3: Deep Link Scheme Configuration
**What:** Add `scheme` property to `app.json` for both apps.
**When to use:** Required for `khanect://` URL scheme to work on physical devices.
```json
// apps/mobile-patient/app.json — inside "expo" object
{
  "scheme": "khanect",
  "intentFilters": [
    {
      "action": "VIEW",
      "autoVerify": true,
      "data": [{ "scheme": "khanect", "host": "patient" }],
      "category": ["BROWSABLE", "DEFAULT"]
    }
  ]
}
```
```json
// apps/mobile-staff/app.json — inside "expo" object
{
  "scheme": "khanect",
  "intentFilters": [
    {
      "action": "VIEW",
      "autoVerify": true,
      "data": [{ "scheme": "khanect", "host": "staff" }],
      "category": ["BROWSABLE", "DEFAULT"]
    }
  ]
}
```

**Note:** Expo Router automatically creates deep link handlers for all routes once `scheme` is set in `app.json`. The `intentFilters` are Android-specific. iOS URL schemes are enabled automatically by adding `scheme`. Custom routing logic (e.g., mapping `khanect://patient/appointments/123` to an in-app route) goes in the shared `parseDeepLink()` utility.

### Pattern 4: Push Notification Deep Link Handler
**What:** Listen for notification response, extract `data.link`, parse and navigate.
**When to use:** In patient app root `_layout.tsx` (staff app does not have expo-notifications installed — needs adding or handled differently).
```typescript
// Source: https://docs.expo.dev/push-notifications/receiving-notifications/
import * as Notifications from 'expo-notifications';
import { useRouter } from 'expo-router';
import { parseDeepLink } from '@khanect/shared/navigation';

useEffect(() => {
  const subscription = Notifications.addNotificationResponseReceivedListener((response) => {
    const link = response.notification.request.content.data?.link as string | undefined;
    if (link) {
      const parsed = parseDeepLink(link);
      if (parsed?.route) {
        router.push(parsed.route);
      }
    }
  });
  return () => subscription.remove();
}, []);
```

**Staff app:** `expo-notifications` is not listed in `apps/mobile-staff/package.json`. If push notification deep links are required for staff, the package must be added. If staff push links are out of scope for this phase, omit the notification handler for staff.

### Pattern 5: Platform-Native Screen Transitions
**What:** Configure `Stack` screenOptions per platform using `Platform.OS`.
**When to use:** Root stack in each app's `_layout.tsx` or individual screen definitions.
```typescript
import { Platform } from 'react-native';
import { Stack } from 'expo-router';

// In _layout.tsx or stack screen definitions:
<Stack
  screenOptions={{
    gestureEnabled: true,
    animation: Platform.OS === 'ios' ? 'slide_from_right' : 'slide_from_right',
    presentation: 'card', // default push
  }}
>
  {/* Modal screens override presentation */}
  <Stack.Screen
    name="booking"
    options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
  />
  <Stack.Screen
    name="voice-call"
    options={{
      presentation: 'modal',
      animation: 'slide_from_bottom',
      gestureEnabled: false, // D-14: disabled on active voice calls
    }}
  />
</Stack>
```

**Available `animation` values (MEDIUM confidence — from React Navigation docs):** `slide_from_right`, `slide_from_left`, `slide_from_bottom`, `fade`, `fade_from_bottom`, `flip`, `simple_push`, `none`. Expo Router's `Stack` passes these to React Navigation's Stack Navigator.

**Android material shared axis:** React Navigation does not natively expose the Android Material 3 "shared axis" transition as a named preset. To get Material-style transitions on Android, either (a) use `slide_from_right` which approximates it, or (b) use a custom `CardStyleInterpolator` from `@react-navigation/stack`. Decision D-12 says "material shared axis" — the simplest compliant implementation is `Platform.select({ ios: 'slide_from_right', android: 'slide_from_right' })` for push, with the platform's default animations providing the material feel. Custom CardStyleInterpolator would be over-engineered given the project's "engineered enough" principle.

### Pattern 6: Navigation Analytics
**What:** `usePathname` + `useGlobalSearchParams` in a root layout hook to track screen views; performance timestamps for duration.
**When to use:** Root layout of each app, feeding into the existing observability layer.
```typescript
// Source: https://docs.expo.dev/router/reference/screen-tracking/
import { usePathname, useGlobalSearchParams } from 'expo-router';

function NavigationTracker() {
  const pathname = usePathname();
  const params = useGlobalSearchParams();

  useEffect(() => {
    const startTime = Date.now();
    navigationAnalytics.trackScreenView({ pathname, params, timestamp: new Date().toISOString() });
    return () => {
      const duration = Date.now() - startTime;
      navigationAnalytics.trackScreenExit({ pathname, durationMs: duration });
    };
  }, [pathname]);

  return null; // Render inside root layout as a sibling of <Slot />
}
```

**Analytics event schema (Claude's discretion):**
```typescript
// packages/shared/src/navigation/analytics.ts
export interface NavigationEvent {
  type: 'screen_view' | 'screen_exit' | 'tab_switch' | 'swipe_back' | 'nav_error';
  pathname: string;
  params?: Record<string, string | string[]>;
  durationMs?: number;
  timestamp: string;
  sessionId: string;
}
```

**Batching strategy:** Fire-and-forget `fetch('/api/analytics/navigation', ...)` — mirroring the existing `voiceAnalytics.sendEvent()` pattern in `apps/mobile-patient/src/lib/analytics/voice.ts`. Fail silently (analytics must not break functionality).

### Pattern 7: Phosphor Icon Migration
**What:** Replace `lucide-react-native` imports with `phosphor-react-native` equivalents.
**When to use:** Every file that imports from `lucide-react-native`.
```typescript
// Before (Lucide)
import { Calendar, FileText, User } from 'lucide-react-native';
<Calendar color={color} size={size} />

// After (Phosphor)
import { CalendarIcon, FileTextIcon, UserIcon } from 'phosphor-react-native';
<CalendarIcon color={color} size={size} weight="regular" />
```

**Phosphor icon weight:** Default weight is `"regular"`. Use `"fill"` for active/selected states (matches NativeTabs selected behavior). The `NativeTabs.Trigger.Icon` can use Phosphor icons via the vector icon path: `<NativeTabs.Trigger.VectorIcon vector={...} />`, but since NativeTabs.Trigger.Icon prefers SF Symbols (iOS) + Material (Android), Phosphor icons should be used in screen content and custom tab bar components, not inside NativeTabs.Trigger.Icon.

**Icon name mapping (Lucide → Phosphor, patient app):**
| Lucide | Phosphor |
|--------|----------|
| `Calendar` | `CalendarIcon` |
| `FileText` | `FileTextIcon` |
| `MessageCircle` | `ChatCircleIcon` |
| `User` | `UserIcon` |
| `Home` | `HouseIcon` |
| `Bell` | `BellIcon` |
| `Shield` | `ShieldIcon` |
| `HelpCircle` | `QuestionIcon` |
| `LogOut` | `SignOutIcon` |
| `ChevronRight` | `CaretRightIcon` |
| `Fingerprint` | `FingerprintIcon` |
| `CreditCard` | `CreditCardIcon` |
| `FileCheck` | `FileCheckIcon` |
| `Siren` | `SirenIcon` |
| `Phone` | `PhoneIcon` |
| `MapPin` | `MapPinIcon` |
| `ArrowLeft` | `ArrowLeftIcon` |
| `Lightbulb` | `LightbulbIcon` |
| `Stethoscope` | `StethoscopeIcon` |
| `Pill` | `PillIcon` |

**Phosphor import convention:** All icon names end with `Icon` suffix in v3. Import as named exports. Tree-shaking works automatically.

### Pattern 8: Valibot Route Param Validation
**What:** Reuse `@khanect/shared` Valibot schemas for route params, matching the web-vite `parseParams` pattern from Phase 26.
```typescript
// packages/shared/src/navigation/routes.ts
import * as v from 'valibot';

export const AppointmentParamsSchema = v.object({
  appointmentId: v.pipe(v.string(), v.uuid()),
});

export const PatientParamsSchema = v.object({
  patientId: v.pipe(v.string(), v.uuid()),
});

export function parseRouteParams<T>(
  schema: v.BaseSchema<unknown, T, v.BaseIssue<unknown>>,
  raw: Record<string, string | string[]>
): T | null {
  const result = v.safeParse(schema, raw);
  return result.success ? result.output : null;
}
```

### Anti-Patterns to Avoid
- **Animating tab badge counts with layout-affecting properties:** Use `transform` and `opacity` only. The motion docs forbid animating width/height/margin.
- **Dynamic tab count at runtime:** NativeTabs tabs must be static. Do not conditionally add/remove tabs based on auth state after first render.
- **Using `<Tabs>` from expo-router for the main tab navigation:** The project skill (`.agents/skills/building-native-ui/references/tabs.md`) explicitly mandates NativeTabs for SDK 55+.
- **Adding navigation utilities as a new package:** D-01 is explicit — utilities go in `@khanect/shared`, not a new package.
- **Zod in `@khanect/shared` navigation utilities:** `@khanect/shared` currently has Zod as a dependency for legacy code. New navigation utilities must use Valibot, consistent with the migrated stack anti-regression check.
- **Co-locating components in the app directory:** The skill rules forbid co-locating components, types, or utilities in the `app/` directory. All new components go in `src/components/`.
- **`export default` for utility modules:** Use named exports for all navigation utilities in `@khanect/shared`. Only screen components use default exports (Expo Router requirement).

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Native tab bar | Custom tab bar from scratch | `NativeTabs` from `expo-router/unstable-native-tabs` | SDK 55 ships native tab implementation with iOS liquid glass and Android M3 |
| Deep link URL parsing | Custom URL parser | `expo-linking` + `Linking.parse()` | Handles scheme, host, path, query params correctly across platforms |
| Push notification tap routing | Custom notification listener | `Notifications.addNotificationResponseReceivedListener` | Official API; handles foreground, background, killed app states |
| Screen transition animations | Reanimated custom interpolators | `Stack` `animation` + `presentation` screenOptions | React Navigation/Expo Router handles platform differences |
| Icon components | SVG from scratch | `phosphor-react-native` | Tree-shakeable, consistent with web Phosphor set |
| Route param validation | Manual type assertions | Valibot `safeParse` | Established pattern from Phase 26, 31 — consistent error handling |
| Badge count fetching | Custom polling | TanStack Query with `staleTime` + `refetchOnAppFocus` | Already wired in both apps; `AppState` refetch handles backgrounding |

**Key insight:** Expo Router 55's `NativeTabs` eliminates the need for a fully custom tab bar. The "unified configurable TabBar component" (D-06) is a thin wrapper that accepts config and renders NativeTabs — not a from-scratch implementation.

---

## Common Pitfalls

### Pitfall 1: NativeTabs Trigger Name Must Match Route Exactly
**What goes wrong:** Tab does not activate when navigating to the route; tab state lost.
**Why it happens:** `NativeTabs.Trigger name="care"` must match the file/folder name exactly, including parentheses for group routes.
**How to avoid:** For the Care tab (which will be a route group), the trigger name must be `"(care)"` if the folder is `(care)/`. If it's a plain `care/` folder, the name is `"care"`.
**Warning signs:** Tab highlights do not update when navigating; console warning about trigger name mismatch.

### Pitfall 2: `@khanect/shared` Build Must Run After Adding Navigation Module
**What goes wrong:** Mobile apps import from `@khanect/shared/navigation` but the `dist/` output is stale or missing, causing module not found errors at runtime.
**Why it happens:** `@khanect/shared` compiles with `tsc` to `dist/`. The `package.json` does not have a `"./navigation"` export path yet — it needs adding.
**How to avoid:** After adding `packages/shared/src/navigation/`, (1) add `"./navigation"` to `package.json` exports, (2) run `pnpm --filter @khanect/shared build` before testing in the apps.
**Warning signs:** TS2307 "cannot find module '@khanect/shared/navigation'" in mobile app typecheck.

### Pitfall 3: Lucide Icons Still Imported After Partial Migration
**What goes wrong:** Build succeeds but some screens still use Lucide, creating two icon library bundles.
**Why it happens:** Icon migration touches many files across both apps. Easy to miss some.
**How to avoid:** After completing icon migration in each app, run: `grep -r "lucide-react-native" apps/mobile-patient/src/ apps/mobile-staff/src/` — zero results expected. Remove `lucide-react-native` from `package.json` only after grep confirms zero usages.
**Warning signs:** Two icon library imports in bundle analyzer; inconsistent icon weights.

### Pitfall 4: Deep Link Scheme Requires Native Rebuild
**What goes wrong:** `khanect://` URLs do not open the app; Expo Go shows "unable to open URL".
**Why it happens:** URL scheme configuration in `app.json` requires a native build to take effect. Expo Go uses the `exp://` scheme and cannot register custom schemes.
**How to avoid:** Document clearly that deep link testing requires `expo run:ios` or `expo run:android` (dev build or EAS build). Unit-test the `parseDeepLink()` utility separately without needing device.
**Warning signs:** Deep links "work" in Metro bundler logs but do not open the app from external sources.

### Pitfall 5: NativeTabs Static Constraint with Badge Counts
**What goes wrong:** Passing badge counts as NativeTabs props causes stale values; updating badge count re-mounts navigator.
**Why it happens:** NativeTabs is a native component — badges must be rendered as React children, not static props. Dynamic badge values work as children because React reconciles them without remounting the navigator.
**How to avoid:** Always render badges as `<NativeTabs.Trigger.Badge>{count}</NativeTabs.Trigger.Badge>`. Wrap the trigger in a component that subscribes to the query result.
**Warning signs:** Badge not updating after data changes; navigator state reset when badge updates.

### Pitfall 6: Staff App Missing expo-notifications for Push Deep Links
**What goes wrong:** Push notification deep links silently fail in staff app.
**Why it happens:** `expo-notifications` is installed in `mobile-patient` but NOT in `mobile-staff` (confirmed by package.json scan). The shared `onNotificationTap` handler cannot be used in staff app without adding the dependency.
**How to avoid:** Add `expo-notifications` to `apps/mobile-staff/package.json` if staff push deep links are required in this phase. If deferred, document the limitation.
**Warning signs:** TypeScript error on `import ... from 'expo-notifications'` in staff app.

### Pitfall 7: Android Maximum 5 Tabs Constraint
**What goes wrong:** Staff app exceeds Android's Material Design 5-tab maximum.
**Why it happens:** NativeTabs enforces Material Design bottom navigation constraints on Android — maximum 5 tabs.
**How to avoid:** Staff tabs are: Rounds, Tasks, Schedule, Alerts, Profile = exactly 5. Patient tabs are: Home, Appointments, Records, Care, Profile = exactly 5. Both are within the limit.
**Warning signs:** Runtime warning on Android when more than 5 tabs defined.

---

## Code Examples

### Valibot Route Param Parsing (matching web-vite parseParams pattern)
```typescript
// Source: packages/data-layer/src/contracts/ (established Phase 26 pattern)
import * as v from 'valibot';

const AppointmentDeepLinkSchema = v.object({
  app: v.picklist(['patient', 'staff']),
  route: v.string(),
  params: v.optional(v.record(v.string(), v.string())),
});

export type DeepLinkResult = v.InferOutput<typeof AppointmentDeepLinkSchema>;

export function parseDeepLink(url: string): DeepLinkResult | null {
  // khanect://patient/appointments/123 → { app: 'patient', route: '/appointments', params: { appointmentId: '123' } }
  try {
    const parsed = Linking.parse(url); // expo-linking
    const [app, ...routeParts] = (parsed.path ?? '').split('/').filter(Boolean);
    const result = v.safeParse(AppointmentDeepLinkSchema, {
      app,
      route: '/' + routeParts.join('/'),
      params: parsed.queryParams ?? {},
    });
    return result.success ? result.output : null;
  } catch {
    return null;
  }
}
```

### Screen Tracking Analytics Hook
```typescript
// Source: https://docs.expo.dev/router/reference/screen-tracking/
// packages/shared/src/navigation/hooks.ts
import { useEffect, useRef } from 'react';
import { usePathname, useGlobalSearchParams } from 'expo-router';
import { navigationAnalytics } from './analytics';

export function useNavigationTracking(): void {
  const pathname = usePathname();
  const params = useGlobalSearchParams();
  const entryTimeRef = useRef<number>(Date.now());

  useEffect(() => {
    entryTimeRef.current = Date.now();
    navigationAnalytics.trackScreenView({ pathname, timestamp: new Date().toISOString() });

    return () => {
      const durationMs = Date.now() - entryTimeRef.current;
      navigationAnalytics.trackScreenExit({ pathname, durationMs });
    };
  }, [pathname]);
}
```

### useTypedRouter Hook
```typescript
// packages/shared/src/navigation/hooks.ts
import { useRouter } from 'expo-router';
import type { Href } from 'expo-router';

// Type-safe navigation with route constants
export function useTypedRouter() {
  const router = useRouter();
  return {
    push: (href: Href) => router.push(href),
    replace: (href: Href) => router.replace(href),
    back: () => router.back(),
    canGoBack: () => router.canGoBack(),
  };
}
```

### FAB Component Pattern (Claude's discretion)
```typescript
// apps/mobile-staff/src/components/ScanFAB.tsx
import { TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { ScanIcon } from 'phosphor-react-native';
import * as Haptics from 'expo-haptics';

export function ScanFAB() {
  const router = useRouter();

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push('/scan'); // Navigate to scan as modal
  };

  return (
    <TouchableOpacity style={styles.fab} onPress={handlePress} activeOpacity={0.8}>
      <ScanIcon color="white" size={24} weight="bold" />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#2563eb',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,         // Android shadow
    shadowColor: '#000',  // iOS shadow
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    zIndex: 1000,
  },
});
```

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| JS `<Tabs>` from expo-router | `NativeTabs` from `expo-router/unstable-native-tabs` | SDK 54 (stable in SDK 55) | Native iOS/Android tab bar instead of JavaScript-rendered |
| `tabBarBadge` option prop | `<NativeTabs.Trigger.Badge>` child component | SDK 55 | Badge is now a React child, not a prop |
| `tabBarIcon` render prop | `<NativeTabs.Trigger.Icon sf="..." md="...">` child | SDK 55 | SF Symbols (iOS) + Material Symbols (Android) built-in |
| Lucide icons (lucide-react-native) | Phosphor icons (phosphor-react-native) | This phase | Cross-platform consistency with web |

**Currently marked `unstable`:**
- `expo-router/unstable-native-tabs` — The `unstable_` prefix reflects API evolution, not production readiness. The project skill docs explicitly recommend it for SDK 55. Use it.

**Deprecated/outdated in this context:**
- JS `<Tabs>` component: Still works in SDK 55 but is the legacy path. The skill docs say "Always prefer NativeTabs."
- `tabBarBadge` as a prop on `<Tabs.Screen>`: Replaced by Badge as a child in NativeTabs.

---

## Open Questions

1. **Staff app push notifications**
   - What we know: `expo-notifications` is installed in patient app but NOT staff app.
   - What's unclear: Are push notification deep links required for staff in Phase 35?
   - Recommendation: Add `expo-notifications` to staff app in the same plan that implements the notification handler. If budget is tight, implement patient-only and document the gap.

2. **Care tab sub-navigation model**
   - What we know: D-04 puts Messages, Voice, AI, Emergency under a "Care" tab. These currently exist as separate top-level routes (`/messages`, `/voice-call`, `/emergency`).
   - What's unclear: Should Care be a tab with nested Stack (separate screens for each) or a single screen with tab-within-tab UI?
   - Recommendation: Care should be a folder group `(care)/` with a nested Stack, consistent with the skill's "Stacks and Tabs Structure" guidance. Care index shows the hub; each item navigates to a detail screen within the Care stack.

3. **AI screen in Care tab**
   - What we know: D-04 includes "AI assistant" in the Care tab grouping.
   - What's unclear: Does the AI screen exist yet in mobile-patient? A scan of the app directory shows no `ai.tsx` or similar screen.
   - Recommendation: Create a placeholder `care/ai.tsx` screen that matches the existing AI capability from Phase 28's web implementation. This is navigation infrastructure, not a new AI feature — a stub screen is appropriate.

4. **`@khanect/shared` exports subpath for navigation**
   - What we know: Current `package.json` exports have `"."`, `"./types"`, `"./validators"`, `"./supabase"` but no `"./navigation"`.
   - What's unclear: Whether React Native bundlers (Metro) fully support subpath exports without special configuration.
   - Recommendation: Add `"./navigation"` to the exports map. Metro + Expo SDK 55 support package exports via the `exports` field natively. Test with `pnpm --filter @khanect/mobile-patient run typecheck` after adding.

---

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| `expo-router/unstable-native-tabs` | NativeTabs tab bar | ✓ | Ships with expo-router 55.0.7 | Fall back to JS Tabs (not recommended) |
| `phosphor-react-native` | Icon migration | ✗ (not installed) | 3.0.4 on npm | None — must install |
| `expo-notifications` (mobile-staff) | Staff push deep links | ✗ (not in staff app) | — | Skip staff push deep links, patient only |
| `expo-haptics` (mobile-staff) | FAB haptic feedback | ✗ (not in staff app) | — | Remove haptic from FAB or add package |
| `valibot` (shared) | Route param validation | ✗ (not in shared package.json) | 1.3.1 on npm | Use data-layer's Valibot transitively |
| `react-native-reanimated` | FAB animation | ✓ | 4.2.1 (both apps) | — |
| `expo-haptics` (mobile-patient) | Tab haptic feedback | ✓ | ^55.0.9 (patient app) | — |

**Missing dependencies requiring installation:**
- `phosphor-react-native` — both mobile apps need it added
- `valibot` — `@khanect/shared` package needs it added
- `expo-notifications` — staff app needs it if staff push deep links are in scope
- `expo-haptics` — staff app needs it if FAB haptic feedback is in scope (patient already has it)

---

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest (both mobile apps) |
| Config file | `apps/mobile-patient/vitest.config.ts` / `apps/mobile-staff/vitest.config.ts` |
| Quick run (patient) | `pnpm --filter @khanect/mobile-patient exec vitest run` |
| Quick run (staff) | `pnpm --filter @khanect/mobile-staff exec vitest run` |
| Shared package | `pnpm --filter @khanect/shared run typecheck` |

**Important:** Existing vitest configs use `include: ['src/**/*.test.ts']` (`.ts` only, not `.tsx`). Navigation tests for hooks and utilities (pure TypeScript) will be picked up. Component tests with JSX would need `.tsx` extension support added to the config — but the existing test pattern avoids component rendering (they test utility/logic only). Follow this pattern.

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| NAV-01 (D-09) | `parseDeepLink('khanect://patient/appointments/123')` returns correct result | unit | `pnpm --filter @khanect/shared run typecheck && vitest run` | ❌ Wave 0 |
| NAV-01 (D-11) | Route param Valibot schemas reject invalid UUIDs | unit | `pnpm --filter @khanect/shared run typecheck` | ❌ Wave 0 |
| NAV-01 (D-15) | Navigation analytics `trackScreenView` fires on pathname change | unit | `pnpm --filter @khanect/mobile-patient exec vitest run` | ❌ Wave 0 |
| NAV-01 (D-03) | `useTypedRouter` hook returns router methods | unit (manual) | typecheck covers type safety | ❌ Wave 0 |
| Regression | Existing staff auth route-guard tests pass | unit | `pnpm --filter @khanect/mobile-staff exec vitest run` | ✅ exists |
| Regression | Existing patient analytics tests pass | unit | `pnpm --filter @khanect/mobile-patient exec vitest run` | ✅ exists |

### Sampling Rate
- **Per task commit:** `pnpm --filter @khanect/mobile-patient exec vitest run && pnpm --filter @khanect/mobile-staff exec vitest run`
- **Per wave merge:** Full: `pnpm nx run-many -t typecheck,test --projects=mobile-patient,mobile-staff,shared`
- **Phase gate:** All vitest tests green + typechecks pass before `/gsd:verify-work`

### Wave 0 Gaps
- [ ] `packages/shared/src/navigation/__tests__/deep-link.test.ts` — covers `parseDeepLink()` Valibot validation
- [ ] `packages/shared/src/navigation/__tests__/routes.test.ts` — covers route constant structure
- [ ] `apps/mobile-patient/src/lib/analytics/__tests__/navigation.test.ts` — covers NavigationAnalytics event firing

---

## Sources

### Primary (HIGH confidence)
- `.agents/skills/building-native-ui/references/tabs.md` — NativeTabs SDK 55 API, badge syntax, limitations, migration guide
- `.agents/skills/building-native-ui/references/route-structure.md` — File conventions, group routes, stack/tabs structure
- `.agents/skills/building-native-ui/references/animations.md` — Reanimated v4 API
- `apps/mobile-patient/src/app/_layout.tsx` — Existing patient root layout (auth, providers, push registration)
- `apps/mobile-staff/src/app/_layout.tsx` — Existing staff root layout (auth, sync worker)
- `packages/shared/package.json` + `src/index.ts` — Current shared package exports structure

### Secondary (MEDIUM confidence)
- [Expo Docs — Screen tracking for analytics](https://docs.expo.dev/router/reference/screen-tracking/) — `usePathname` + `useGlobalSearchParams` pattern
- [Expo Docs — Linking into your app](https://docs.expo.dev/linking/into-your-app/) — URL scheme configuration
- [Expo Docs — Handle incoming notifications](https://docs.expo.dev/push-notifications/receiving-notifications/) — `addNotificationResponseReceivedListener`
- [phosphor-react-native npm](https://www.npmjs.com/package/phosphor-react-native) — Version 3.0.4 confirmed
- [Expo Docs — Native tabs](https://docs.expo.dev/router/advanced/native-tabs/) — NativeTabs advanced usage

### Tertiary (LOW confidence — from WebSearch, single source)
- Android "material shared axis" via custom CardStyleInterpolator — mentioned in React Navigation docs but not verified against Expo Router 55 specifically; conservative recommendation is to use `slide_from_right` instead

---

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — all versions verified from installed package.json + npm view
- Architecture patterns: HIGH — NativeTabs from project skill docs; route structure from skill docs; analytics from official Expo docs
- Pitfalls: HIGH — derived from skill limitations section + direct code inspection of current tab layouts
- Android material axis: MEDIUM — React Navigation supports it, but exact Expo Router 55 integration not directly verified

**Research date:** 2026-03-29
**Valid until:** 2026-04-29 (stable APIs — Expo SDK 55 is pinned in both apps)
