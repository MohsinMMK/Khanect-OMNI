# Patient Mobile Screen Specs

> App: mobile-patient | Shell: patient-screen-shell | Navigation: Tab bar 5 tabs + Stack


---

## Source: appointments.md

# Patient Appointments Screen

- Route: `/(tabs)/appointments`
- App: mobile-patient
- Wrapper file: `apps/mobile-patient/src/app/(tabs)/appointments.tsx`
- Layout file: `apps/mobile-patient/src/app/(tabs)/_layout.tsx`
- Navigation type: `tabs`
- Owning feature: schedule

## Purpose

Displays patient's appointment history with upcoming and past sections. Allows booking new appointments.

## Composition

- Header with title "Appointments"
- FAB button (+) to book new appointment
- Error banner (conditional)
- Loading state with ActivityIndicator
- FlatList with sections:
  - "Upcoming" header
  - Upcoming appointments list (or empty state)
  - "Past" header
  - Past appointments list (or empty state)

## Appointment Card

- Provider name (bold)
- Status badge (colored by status)
- Specialty
- Date/Time row (Calendar icon + date, Clock icon + time)
- Chevron right (decorative)

## Key Dependencies

- `expo-router` - Navigation
- `date-fns` - Date formatting
- `phosphor-react-native` - Icons (Plus, Calendar, Clock, CaretRight)
- `react-native-safe-area-context` - SafeAreaView
- `@khanect/data-layer` - `useScheduleWindowQuery`, `useSetScheduleEventStatusMutation`, `ScheduleEvent`

## Status Colors

| Status | Background | Text |
|--------|------------|------|
| scheduled | yellow-100 | yellow-800 |
| confirmed | green-100 | green-800 |
| completed | gray-100 | gray-800 |
| cancelled | red-100 | red-800 |
| no_show | orange-100 | orange-800 |

## Navigation Notes

- Tab screen (part of main navigation)
- FAB (+) â†’ `/booking`
- Appointment cards are tappable (triggers status confirmation mutation)

## Platform Considerations

- Uses FlatList for performance with long lists
- Pull-to-refresh via RefreshControl
- SafeAreaView for notch handling

## Implementation Notes

- Appointments split into upcoming/past based on status and time
- Sorted by date (upcoming ascending, past descending)
- Uses `PAST_STATUSES` array to determine category
- Date formatting uses `date-fns` with patterns: 'EEE, MMM d' and 'h:mm a'
- Data fetched via `@khanect/data-layer` TanStack Query hooks with a mobile patient runtime

## Related Docs

- [`./booking.md`](./booking.md) - Book appointment flow
- [`./home.md`](./home.md) - Home screen with upcoming preview


---

## Source: billing.md

# Patient Billing Screen

- Route: `/billing`
- App: mobile-patient
- Wrapper file: `apps/mobile-patient/src/app/billing.tsx`
- Layout file: `apps/mobile-patient/src/app/_layout.tsx` (root layout)
- Navigation type: `stack`
- Owning feature: billing

## Purpose

Displays patient's billing summary, current balance, and invoice history.

## Composition

- Header with back button and title "Billing & Payments"
- Loading state (ActivityIndicator)
- Error state with retry
- Balance Card (blue gradient):
  - Current Balance (large)
  - Total Invoiced / Total Paid stats
- Info box with summary text
- Recent Invoices list
- Disclaimer text

## Invoice Card

- Invoice number with Receipt icon
- Status badge (colored)
- Date, Due date, Total, Balance Due (if applicable)

## Key Dependencies

- `expo-router` - Navigation
- `phosphor-react-native` - Icons (CreditCard, CaretLeft, Receipt)
- `react-native-safe-area-context` - SafeAreaView
- `../stores/authStore` - User data (patient_id)
- `@khanect/data-layer` - `useBillingSummaryQuery`, `BillingInvoice`, `BillingSummary`

## Status Colors

| Status | Color |
|--------|-------|
| paid, completed | green (#22c55e) |
| pending, partial, sent | amber (#f59e0b) |
| overdue, failed | red (#ef4444) |
| draft, cancelled, refunded | gray (#6b7280) |

## Navigation Notes

- Stack screen (no tab bar)
- Accessed from Profile â†’ Billing & Payments
- Back button returns to Profile
- Pull-to-refresh supported

## Platform Considerations

- Uses StyleSheet for complex styling (balance card, invoice cards)
- SafeAreaView for notch handling
- ScrollView with RefreshControl

## Implementation Notes

- Currency formatted using `Intl.NumberFormat('en-IN')` for INR
- Amounts stored in paise (divide by 100 for rupees)
- Patient ID from `user?.user_metadata?.patient_id` or `app_metadata`
- Shows error if patient record not linked
- Data fetched via `@khanect/data-layer` TanStack Query hooks

## Related Docs

- [`./profile.md`](./profile.md) - Profile screen (access point)
- [`../../admin/billing.md`](../admin/billing.md) - Admin billing view


---

## Source: booking.md

# Patient Booking Screen

- Route: `/booking`
- App: mobile-patient
- Wrapper file: `apps/mobile-patient/src/app/booking.tsx`
- Layout file: `apps/mobile-patient/src/app/_layout.tsx` (root layout)
- Navigation type: `stack`
- Owning feature: schedule

## Purpose

Allows patients to book new appointments by entering provider ID, date, time, and reason.

## Composition

- Header with title "Book Appointment"
- Subtitle "Create a new schedule event"
- Error banner (conditional)
- Form fields (in card):
  - Provider ID (text input)
  - Date YYYY-MM-DD (text input)
  - Time HH:mm (text input)
  - Reason optional (multiline text input)
- Book button (primary)
- Cancel button (text)

## Key Dependencies

- `expo-router` - Navigation (`useRouter`)
- `date-fns` - Date formatting (for defaults)
- `react-native-safe-area-context` - SafeAreaView
- `../lib/api` - `createScheduleEvent`

## Validation Rules

- Provider ID required (trimmed)
- Date format: `YYYY-MM-DD`
- Time format: `HH:mm`
- Combined date/time must be valid Date

## Navigation Notes

- Stack screen (no tab bar)
- Accessed from Home quick action or Appointments FAB
- Success â†’ `router.replace('/appointments')`
- Cancel â†’ `router.back()`

## Platform Considerations

- `keyboardShouldPersistTaps="handled"` on ScrollView
- SafeAreaView for notch handling
- Form in card with border styling

## Implementation Notes

- Default date/time is tomorrow at current hour
- Uses inline styles for inputs (border, rounded, padding)
- Loading state shows ActivityIndicator in button
- Error shown in red banner above form

## Related Docs

- [`./appointments.md`](./appointments.md) - Appointments list (destination)
- [`./home.md`](./home.md) - Home with book quick action


---

## Source: care.md

# Patient Care Screen

- Route: `/(tabs)/care`
- App: mobile-patient
- Wrapper file: `apps/mobile-patient/src/app/(tabs)/care/index.tsx`
- Layout file: `apps/mobile-patient/src/app/(tabs)/care/_layout.tsx`
- Navigation type: `tabs` (Care tab stack)
- Owning feature: care

## Purpose

Unified entry point for all care interactions. Groups messages, AI assistant, voice call, and emergency under a single tab.

## Composition

- Header with title "Care" and subtitle
- Primary CTA card: "Start Care Session" (Phone icon) â†’ `/voice-call`
- Care actions list:
  - Messages (ChatCircle icon) â†’ `/care/messages`
  - AI Assistant (Robot icon) â†’ `/care/ai`
  - Voice Call (Phone icon) â†’ `/voice-call`
  - Emergency (FirstAid icon, destructive variant) â†’ `/emergency`
- Empty state hint card

## Care Action Row

- Icon in a rounded gray circle
- Title (bold)
- Description (gray, smaller)
- Chevron right (`CaretRight`)
- Destructive variant uses red border for Emergency

## Key Dependencies

- `expo-router` - Navigation (`useRouter`)
- `phosphor-react-native` - Icons (ChatCircle, Phone, Robot, FirstAid, CaretRight)
- `react-native-safe-area-context` - SafeAreaView
- `@khanect/shared` - `SurfaceCard`
- `../../../components/patient-screen-shell` - `PatientScreenShell`

## Navigation Notes

- Tab screen (part of main navigation)
- Care hub routes to nested stack screens within the Care tab
- Voice call and emergency are app-root modals accessed via `router.push()`

## Platform Considerations

- Uses ScrollView with `showsVerticalScrollIndicator={false}`
- SafeAreaView for notch handling
- Each care action is a `TouchableOpacity` with `accessibilityRole="button"`

## Implementation Notes

- Care tab stack layout (`care/_layout.tsx`) uses `Stack` with `headerShown: false`
- Messages screen was migrated from `(tabs)/messages.tsx` into this stack
- AI assistant screen is a placeholder linking to voice call

## Related Docs

- [`./messages.md`](./messages.md) - Messages / notifications screen
- [`./voice-call.md`](./voice-call.md) - Voice call screen
- [`./emergency.md`](./emergency.md) - Emergency screen


---

## Source: compliance.md

# Patient Compliance Screen

- Route: `/compliance`
- App: mobile-patient
- Wrapper file: `apps/mobile-patient/src/app/compliance.tsx`
- Layout file: `apps/mobile-patient/src/app/_layout.tsx` (root layout)
- Navigation type: `stack`
- Owning feature: compliance

## Purpose

Displays patient's data compliance status including DPDP Act compliance and ABDM integration status.

## Composition

- Header with back button and title "Compliance & Data"
- Loading state (ActivityIndicator)
- Error state with retry
- Info box (DPDP Act rights explanation)
- Primary Consent Card
- DPDP Act Compliance Card
- ABDM Integration Card
- Timestamp (last updated)

## Card Structure

Each card has:
- Icon + Title header
- Status badge (colored)
- Details rows (label + value)

## Key Dependencies

- `expo-router` - Navigation
- `phosphor-react-native` - Icons (Shield, Database, Pulse, CaretLeft)
- `react-native-safe-area-context` - SafeAreaView
- `../stores/authStore` - User data (patient_id)
- `@khanect/data-layer` - `useComplianceSummaryQuery`

## Status Colors

| Status | Color |
|--------|-------|
| granted, compliant, active | green (#22c55e) |
| pending, partial | amber (#f59e0b) |
| revoked, non_compliant, inactive, expired | red (#ef4444) |
| default | gray (#6b7280) |

## Navigation Notes

- Stack screen (no tab bar)
- Accessed from Profile â†’ Compliance & Data
- Back button returns to Profile
- Pull-to-refresh supported

## Platform Considerations

- Uses StyleSheet for card styling
- SafeAreaView for notch handling
- ScrollView with RefreshControl

## Implementation Notes

- DPDP = Digital Personal Data Protection Act 2023 (India)
- ABDM = Ayushman Bharat Digital Mission
- Shows consent purpose, last updated date
- FHIR compliance indicator for ABDM
- Last audit date displayed if available
- Data fetched via `@khanect/data-layer` TanStack Query hooks

## Related Docs

- [`./profile.md`](./profile.md) - Profile screen (access point)
- [`../../admin/compliance.md`](../admin/compliance.md) - Admin compliance dashboard


---

## Source: components/tab-bar.md

# Patient Tab Bar

- Location: `apps/mobile-patient/src/app/(tabs)/_layout.tsx`
- Type: Expo Router `NativeTabs` component (`expo-router/unstable-native-tabs`)
- Owning feature: navigation

## Purpose

Primary navigation for the patient mobile app. Provides persistent access to the 5 main sections of the app using native-style tabs with Phosphor icons and haptic feedback.

## Tab Configuration

| Tab Name | Route | Icon (default) | Icon (selected) | Description |
|----------|-------|----------------|-----------------|-------------|
| Home | `index` | `House` | `House` (fill) | Dashboard with quick actions |
| Appointments | `appointments` | `CalendarBlank` | `CalendarBlank` (fill) | Upcoming/past appointments |
| Records | `records` | `FolderOpen` | `FolderOpen` (fill) | Medical records & clinical summary |
| Care | `care` | `Heart` | `Heart` (fill) | Care hub (messages, AI, voice, emergency) |
| Profile | `profile` | `UserCircle` | `UserCircle` (fill) | Settings, billing, compliance |

## Visual Design

- **Active tint**: `patientPersona.accent` (primary brand color)
- **Inactive tint**: `mobileColorTokens.mutedForeground` (gray)
- **Label style**: 12px, font-weight 600
- Icons sourced from `phosphor-react-native` with `weight="fill"` when selected
- Light haptic feedback on tab press via `expo-haptics`

## Code Reference

```tsx
import { NativeTabs } from 'expo-router/unstable-native-tabs';
import { House, CalendarBlank, FolderOpen, Heart, UserCircle } from 'phosphor-react-native';

<NativeTabs
  tintColor={patientPersona.accent}
  iconColor={{
    default: mobileColorTokens.mutedForeground,
    selected: patientPersona.accent,
  }}
  labelStyle={{ default: { fontSize: 12, fontWeight: '600', ... }, selected: { ... } }}
  screenListeners={{ tabPress: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light) }}
>
  <NativeTabs.Trigger name={PATIENT_ROUTES.HOME}>...</NativeTabs.Trigger>
  <NativeTabs.Trigger name={PATIENT_ROUTES.APPOINTMENTS}>...</NativeTabs.Trigger>
  <NativeTabs.Trigger name={PATIENT_ROUTES.RECORDS}>...</NativeTabs.Trigger>
  <NativeTabs.Trigger name={PATIENT_ROUTES.CARE}>...</NativeTabs.Trigger>
  <NativeTabs.Trigger name={PATIENT_ROUTES.PROFILE}>...</NativeTabs.Trigger>
</NativeTabs>
```

## Platform Considerations

- `NativeTabs` provides native iOS tab bar appearance and behavior
- Tab bar respects safe areas automatically via `SafeAreaView` context
- Haptics gracefully degrade on simulator (swallowed silently)
- No custom Android/iOS differences beyond `NativeTabs` defaults

## Navigation State

- Tab state persists during navigation within the app
- Stack screens (booking, billing, etc.) push over the tab bar (tab bar hidden)
- Return to tabs via `router.back()` or hardware back button
- Care tab contains its own stack (messages, AI) while keeping the tab bar visible

## Related Docs

- [`../README.md`](../README.md) - Patient persona overview
- [`../../mobile-shared.md`](../../mobile-shared.md) - Mobile navigation patterns


---

## Source: emergency.md

# Patient Emergency Screen

- Route: `/emergency`
- App: mobile-patient
- Wrapper file: `apps/mobile-patient/src/app/emergency.tsx`
- Layout file: `apps/mobile-patient/src/app/_layout.tsx` (root layout)
- Navigation type: `stack` (modal-like)
- Owning feature: emergency

## Purpose

Emergency assistance screen triggered from voice call or Care hub. Provides quick access to call hospital or emergency services.

## Composition

- Red emergency header with siren icon
- Title "EMERGENCY"
- Subtitle "This sounds like a medical emergency"
- Hospital Info Card:
  - Hospital name
  - Phone number
  - Address
- Call Hospital Now button (red, primary CTA)
- Divider with "OR"
- Dial 112 link (National Emergency)
- Back to Home button

## Key Dependencies

- `expo-router` - Navigation
- `phosphor-react-native` - Icons (Phone, MapPin, ArrowLeft, Siren)
- `expo-haptics` - Haptic feedback
- `react-native` - Linking (for tel: URLs)
- `react-native-safe-area-context` - SafeAreaView

## Hardcoded Values (TODO)

```ts
const HOSPITAL_NAME = 'Apollo Hospital';
const HOSPITAL_PHONE = '040-1234-5678';
const HOSPITAL_ADDRESS = 'Jubilee Hills, Hyderabad';
```

> These should come from tenant config or environment.

## Navigation Notes

- Triggered from VoiceCall screen via emergency long-press or from Care hub
- No tab bar (full-screen modal style)
- Back to Home â†’ `router.replace('/')`

## Platform Considerations

- Uses `Linking.openURL()` for phone calls
- Haptic feedback on button press (`Haptics.impactAsync`)
- SafeAreaView for notch handling
- Red color scheme for urgency

## Implementation Notes

- Emergency triggered by 3-second long-press on VoiceCall screen
- Phone numbers formatted with `replace(/-/g, '')` for tel: links
- 112 is India's national emergency number
- UI uses inline styles for red color consistency

## Related Docs

- [`./voice-call.md`](./voice-call.md) - Voice call screen (trigger source)
- [`./care.md`](./care.md) - Care hub (alternative access point)


---

## Source: home.md

# Patient Home Screen

- Route: `/(tabs)/index`
- App: mobile-patient
- Wrapper file: `apps/mobile-patient/src/app/(tabs)/index.tsx`
- Layout file: `apps/mobile-patient/src/app/(tabs)/_layout.tsx`
- Navigation type: `tabs`
- Owning feature: dashboard

## Purpose

Primary landing surface for patients after authentication. Provides quick actions, upcoming appointment preview, health stats, and access to voice assistant.

## Composition

- Welcome header with user's name
- Quick Actions (2-column grid):
  - Book Appointment (primary CTA, blue bg)
  - View Records (secondary, gray bg)
- Upcoming Appointment card (if any)
- Stats row (2-column):
  - Visits this month
  - Active prescriptions
- Health Tip card
- Floating VoiceButton (fixed position)

## Key Dependencies

- `expo-router` - Navigation (`useRouter`)
- `phosphor-react-native` - Icons (Calendar, FileText, Pill, Stethoscope, Clock, MapPin, Lightbulb)
- `react-native-safe-area-context` - SafeAreaView
- `../../stores/authStore` - User data
- `../../components/voice/VoiceButton` - Voice assistant FAB

## Navigation Notes

- Default route after login
- Quick action "Book" â†’ `/booking`
- Quick action "View Records" â†’ `/records`
- Upcoming appointment card is display-only (no tap action)
- VoiceButton floats above all content, opens `/voice-call`

## Platform Considerations

- Uses `SafeAreaView` for notch handling
- ScrollView with `showsVerticalScrollIndicator={false}`
- Pull-to-refresh enabled (placeholder implementation)
- VoiceButton positioned with absolute positioning

## Implementation Notes

- User name pulled from `user?.user_metadata?.full_name`
- Upcoming appointment is hardcoded/mock data
- Stats are static (3 visits, 5 prescriptions)
- Health tip is static content
- VoiceButton uses dynamic import to gate LiveKit on web

## Related Docs

- [`./appointments.md`](./appointments.md) - Appointments list
- [`./records.md`](./records.md) - Medical records
- [`./booking.md`](./booking.md) - Book appointment flow
- [`./voice-call.md`](./voice-call.md) - Voice call screen


---

## Source: login.md

# Patient Login Screen

- Route: `/login`
- App: mobile-patient
- Wrapper file: `apps/mobile-patient/src/app/login.tsx`
- Layout file: `apps/mobile-patient/src/app/_layout.tsx` (root layout)
- Navigation type: `stack` (auth)
- Owning feature: auth

## Purpose

Authentication screen for patients to sign in with email and password.

## Composition

- Title "Welcome back"
- Subtitle "Sign in to your healthcare account"
- Error banner (conditional)
- Email input
- Password input
- Sign In button
- Sign Up link

## Key Dependencies

- `expo-router` - Navigation (`useRouter`)
- `react-native` - KeyboardAvoidingView, Platform, ScrollView
- `react-native-safe-area-context` - SafeAreaView
- `../lib/supabase` - `supabase` client

## Validation

- Email and password required
- Error shown inline if fields empty

## Navigation Notes

- Auth gate screen
- Not accessible when logged in (redirected by layout)
- Success â†’ `router.replace('/')` (Home)
- Sign Up link â†’ `/signup`

## Platform Considerations

- `KeyboardAvoidingView` with `behavior={Platform.OS === 'ios' ? 'padding' : 'height'}`
- ScrollView with `contentContainerStyle={{ flexGrow: 1 }}`
- SafeAreaView for notch handling

## Implementation Notes

- Uses Supabase Auth `signInWithPassword`
- Loading state disables button and shows "Signing in..."
- Error from Supabase displayed in red banner
- White background with gray-50 input backgrounds

## Related Docs

- [`./signup.md`](./signup.md) - Sign up screen
- [`./home.md`](./home.md) - Home (destination after login)


---

## Source: messages.md

# Patient Messages Screen

- Route: `/(tabs)/care/messages`
- App: mobile-patient
- Wrapper file: `apps/mobile-patient/src/app/(tabs)/care/messages.tsx`
- Layout file: `apps/mobile-patient/src/app/(tabs)/care/_layout.tsx`
- Navigation type: `stack` (within Care tab)
- Owning feature: notifications

## Purpose

Displays patient notifications and messages from the healthcare system.

## Composition

- Header with title "Notifications" and subtitle
- Notification list (ScrollView)
- Empty state (when no notifications)

## Notification Card

- Bell icon (colored by read status)
- Title (bold)
- Message text
- Timestamp
- Unread indicator (left border accent)

## Key Dependencies

- `phosphor-react-native` - Icons (Bell)
- `react-native-safe-area-context` - SafeAreaView
- `../../lib/api` - `fetchNotifications`, `NotificationMessage`

## Navigation Notes

- Stack screen inside the Care tab
- Accessed from Care hub â†’ Messages
- Notification cards currently display-only
- No detail view or action buttons

## Platform Considerations

- Uses ScrollView (not FlatList, typical notification volume is low)
- Pull-to-refresh via RefreshControl
- SafeAreaView for notch handling

## Implementation Notes

- Migrated from `(tabs)/messages.tsx` into the Care stack
- Currently uses placeholder/empty state in production
- Unread notifications have:
  - `border-l-4 border-l-primary-600` left border
  - Blue bell icon on `bg-primary-100`
- Read notifications have:
  - No left border
  - Gray bell icon on `bg-gray-100`
- Date formatting uses `toLocaleDateString()`

## Related Docs

- [`./care.md`](./care.md) - Care hub (access point)
- [`./profile.md`](./profile.md) - Profile with notification settings link
- [`../../staff/alerts.md`](../../staff/alerts.md) - Staff alerts screen


---

## Source: profile.md

# Patient Profile Screen

- Route: `/(tabs)/profile`
- App: mobile-patient
- Wrapper file: `apps/mobile-patient/src/app/(tabs)/profile.tsx`
- Layout file: `apps/mobile-patient/src/app/(tabs)/_layout.tsx`
- Navigation type: `tabs`
- Owning feature: settings

## Purpose

Patient profile and settings hub. Displays user info and provides access to billing, compliance, and app settings.

## Composition

- Header with title "Profile"
- Profile Card:
  - User avatar (initials)
  - Full name
  - Email address
- Settings Section:
  - Billing & Payments
  - Compliance & Data
  - Notifications
  - Biometric Login
  - Privacy & Security
  - Help & Support
- Sign Out button (red, bottom)

## Key Dependencies

- `expo-router` - Navigation
- `phosphor-react-native` - Icons (User, Bell, Shield, Question, SignOut, CaretRight, Fingerprint, CreditCard, SealCheck)
- `react-native-safe-area-context` - SafeAreaView
- `../../stores/authStore` - User data, signOut

## Navigation Notes

- Tab screen (part of main navigation)
- Billing & Payments â†’ `/billing`
- Compliance & Data â†’ `/compliance`
- Other settings items currently placeholder (no action)
- Sign Out triggers confirmation alert, then calls `signOut()`

## Platform Considerations

- Uses ScrollView for scrollable content
- SafeAreaView for notch handling
- Sign Out uses `Alert.alert` for iOS/Android native confirmation

## Implementation Notes

- User data from `user?.user_metadata?.full_name` and `user?.email`
- `SettingItem` component defined inline
- Settings rows show chevron for navigable items
- Sign Out is destructive action (red styling, confirmation)

## Related Docs

- [`./billing.md`](./billing.md) - Billing & payments screen
- [`./compliance.md`](./compliance.md) - DPDP compliance screen
- [`./login.md`](./login.md) - Login (destination after sign out)


---

## Source: README.md

# Patient Mobile Screens

Verified against `apps/mobile-patient/src/app/` and the shared patient shell files.

## Persona Scope

- app: mobile-patient
- default layout: `apps/mobile-patient/src/app/(tabs)/_layout.tsx`
- shell pattern: `SafeAreaView` + scrollable content
- tab bar config: `NativeTabs` from `expo-router/unstable-native-tabs`
- voice integration: LiveKit (native-only, gated for web)

## Route Inventory

### Tab Screens (Primary Navigation)

| Route | Wrapper file | Primary screen entry | Owning feature | Tab Icon | Doc status |
| --- | --- | --- | --- | --- | --- |
| `/(tabs)/index` | `src/app/(tabs)/index.tsx` | inline `HomeScreen` | dashboard | House | documented |
| `/(tabs)/appointments` | `src/app/(tabs)/appointments.tsx` | inline `AppointmentsScreen` | schedule | CalendarBlank | documented |
| `/(tabs)/records` | `src/app/(tabs)/records.tsx` | inline `RecordsScreen` | clinical | FolderOpen | documented |
| `/(tabs)/care` | `src/app/(tabs)/care/index.tsx` | inline `CareHubScreen` | care | Heart | documented |
| `/(tabs)/profile` | `src/app/(tabs)/profile.tsx` | inline `ProfileScreen` | settings | UserCircle | documented |

### Care Stack Screens (Nested within Care Tab)

| Route | Wrapper file | Primary screen entry | Owning feature | Navigation | Doc status |
| --- | --- | --- | --- | --- | --- |
| `/(tabs)/care/messages` | `src/app/(tabs)/care/messages.tsx` | inline `MessagesScreen` | notifications | push from Care hub | documented |
| `/(tabs)/care/ai` | `src/app/(tabs)/care/ai.tsx` | inline `AIScreen` | ai | push from Care hub | documented |

### Stack Screens (Secondary Navigation)

| Route | Wrapper file | Primary screen entry | Owning feature | Navigation | Doc status |
| --- | --- | --- | --- | --- | --- |
| `/booking` | `src/app/booking.tsx` | inline `BookingScreen` | schedule | push from Home/Appointments | documented |
| `/billing` | `src/app/billing.tsx` | inline `BillingScreen` | billing | push from Profile | documented |
| `/compliance` | `src/app/compliance.tsx` | inline `ComplianceScreen` | compliance | push from Profile | documented |
| `/emergency` | `src/app/emergency.tsx` | inline `EmergencyScreen` | emergency | push from Voice Call / Care hub | documented |
| `/voice-call` | `src/app/voice-call.tsx` | inline `VoiceCallScreen` | voice | push from VoiceButton / Care hub | documented |
| `/login` | `src/app/login.tsx` | inline `LoginScreen` | auth | auth gate | documented |
| `/signup` | `src/app/signup.tsx` | inline `SignupScreen` | auth | auth gate | documented |

## Navigation Notes

- Tab bar has 5 items: Home, Appointments, Records, Care, Profile
- Tab bar uses `NativeTabs` from `expo-router/unstable-native-tabs` with Phosphor icons
- Messages and AI Assistant live inside the Care tab stack (`/(tabs)/care/*`)
- Tab bar is hidden on stack screens (booking, billing, etc.)
- Voice call is accessed via floating `VoiceButton` on Home screen or from the Care hub
- Emergency screen is triggered by long-press on VoiceCall screen or from the Care hub

## Platform Considerations

- All screens use `SafeAreaView` for notch/dynamic island handling
- `KeyboardAvoidingView` used on login/signup for keyboard handling
- Voice features use LiveKit (native-only, gated via `Platform.OS` checks)
- Camera/scan features not present in patient app (staff-only)

## Screen Docs

### Tab Screens
- [`home.md`](./home.md)
- [`appointments.md`](./appointments.md)
- [`records.md`](./records.md)
- [`care.md`](./care.md)
- [`profile.md`](./profile.md)

### Care Stack Screens
- [`messages.md`](./messages.md)

### Stack Screens
- [`booking.md`](./booking.md)
- [`billing.md`](./billing.md)
- [`compliance.md`](./compliance.md)
- [`emergency.md`](./emergency.md)
- [`voice-call.md`](./voice-call.md)
- [`login.md`](./login.md)
- [`signup.md`](./signup.md)

## Component Docs
- [`components/tab-bar.md`](./components/tab-bar.md)


---

## Source: records.md

# Patient Records Screen

- Route: `/(tabs)/records`
- App: mobile-patient
- Wrapper file: `apps/mobile-patient/src/app/(tabs)/records.tsx`
- Layout file: `apps/mobile-patient/src/app/(tabs)/_layout.tsx`
- Navigation type: `tabs`
- Owning feature: clinical

## Purpose

Displays patient's medical records with AI-generated clinical summary and categorized record list.

## Composition

- Header with title "Medical Records"
- FAB button (+) to upload records
- Clinical Summary Card (AI-generated)
- Category filter pills (All, Lab Results, Prescription, Imaging)
- Records list (filtered by category)

## Clinical Summary Card States

| State | Visual | Description |
|-------|--------|-------------|
| loading | Blue border/bg | Loading summary... |
| ready | Green border/bg | Summary with highlights |
| consent-required | Amber border/bg | Consent needed |
| unavailable | Gray border | No summary available |
| error | Rose border/bg | Error loading |

## Record Card

- Category icon (LAB, RX, IMG, DOC)
- Record title
- Category + date row
- Chevron right

## Key Dependencies

- `expo-router` - Navigation
- `date-fns` - Date formatting
- `phosphor-react-native` - Icons (Plus, CaretRight)
- `react-native-safe-area-context` - SafeAreaView
- `../../lib/api` - `fetchMedicalRecords`, `fetchPatientClinicalSummary`
- `../../lib/clinical-summary` - `loadClinicalSummaryCardState`, `resolvePatientRecordId`
- `../../stores/authStore` - User data

## Navigation Notes

- Tab screen (part of main navigation)
- FAB (+) â†’ `/records/upload` (not yet implemented)
- Record cards are tappable (no detail screen yet)

## Platform Considerations

- ScrollView with RefreshControl for pull-to-refresh
- SafeAreaView for notch handling
- Horizontal scroll for filter pills

## Implementation Notes

- Records categorized: Lab Results, Prescription, Imaging, Report
- Category icons: LAB, RX, IMG, DOC
- Clinical summary loads via `loadClinicalSummaryCardState` helper
- Patient ID resolved from user metadata
- Upload route exists but implementation pending

## Related Docs

- [`./home.md`](./home.md) - Home screen with quick records access
- [`../../staff/patient-detail.md`](../../staff/patient-detail.md) - Staff view of patient records


---

## Source: signup.md

# Patient Signup Screen

- Route: `/signup`
- App: mobile-patient
- Wrapper file: `apps/mobile-patient/src/app/signup.tsx`
- Layout file: `apps/mobile-patient/src/app/_layout.tsx` (root layout)
- Navigation type: `stack` (auth)
- Owning feature: auth

## Purpose

Registration screen for new patients. Collects full name, email, password, and assigns to a healthcare provider (tenant).

## Composition

- Title "Create account"
- Subtitle "Join Khanect for better healthcare"
- Error banner (conditional)
- Healthcare provider selection (info box)
- Full Name input
- Email input
- Password input
- Confirm Password input
- Create Account button
- Sign In link

## Key Dependencies

- `expo-router` - Navigation (`useRouter`)
- `react-native` - KeyboardAvoidingView, Platform, ScrollView, Alert, ActivityIndicator
- `react-native-safe-area-context` - SafeAreaView
- `../lib/supabase` - `supabase` client

## Tenant Selection

On mount, fetches available tenants via RPC:
```sql
SELECT * FROM public.list_signup_tenants()
```

Auto-selects the tenant only when one provider is available. If multiple providers are returned, the patient must choose one before signup is enabled.

## Validation

- Full name, email, password required
- Password must be â‰¥ 8 characters
- Passwords must match
- Tenant must be selected

## Navigation Notes

- Auth gate screen
- Success shows alert: "Account Created", then â†’ `/login`
- Sign In link â†’ `/login`

## Platform Considerations

- `KeyboardAvoidingView` with platform-specific behavior
- ScrollView with `flexGrow: 1`
- SafeAreaView for notch handling
- Alert for success confirmation (native dialog)

## Implementation Notes

- Signup includes metadata:
  - `full_name`
  - `tenant_id` (from selection)
- Profile role is assigned by the database trigger, not the client
- Loading states:
  - Tenants loading: shows spinner
  - Submitting: button disabled, shows "Creating account..."
- Supabase trigger `handle_new_user()` creates profile

## Related Docs

- [`./login.md`](./login.md) - Login screen
- Signup flow troubleshooting (see `docs/30-runbooks/troubleshooting.md`)


---

## Source: voice-call.md

# Patient Voice Call Screen

- Route: `/voice-call`
- App: mobile-patient
- Wrapper file: `apps/mobile-patient/src/app/voice-call.tsx`
- Layout file: `apps/mobile-patient/src/app/_layout.tsx` (root layout)
- Navigation type: `stack` (full-screen)
- Owning feature: voice

## Purpose

AI voice assistant interface for patients. Handles voice connection, session state, emergency escalation, and booking confirmations.

## Composition

- Full-screen dark theme (bg-gray-900)
- Dynamic content based on connection state:
  - Unavailable state (service down)
  - Reconnecting state
  - Handoff state (human agent needed)
  - Connecting state
  - Active session (mic indicator, transcript)
- Escalation button (when triggered)
- Emergency button (hold for 3s)
- End call button (red)
- Back button (when inactive)

## Session States

| State | Color | Icon | Label |
|-------|-------|------|-------|
| idle | gray | MicOff | Ready |
| listening | green | Mic | Listening... |
| processing | yellow | MicOff | Processing... |
| responding | blue | MicOff | Responding... |
| error | red | MicOff | Error |

## Key Dependencies

- `expo-router` - Navigation
- `phosphor-react-native` - Icons (Phone, Microphone, MicrophoneSlash, ArrowsClockwise, Users, WarningCircle)
- `react-native-safe-area-context` - SafeAreaView
- `../contexts/VoiceContext` - `useVoice` hook
- `../lib/analytics/voice` - `voiceAnalytics`
- `../components/voice/BookingConfirmation` - Booking overlay
- `../components/voice/EmergencyButton` - Emergency hold button
- `../components/voice/EscalationButton` - Human escalation

## Navigation Notes

- Full-screen stack (no tab bar)
- Accessed via VoiceButton FAB on Home screen or from Care hub
- Emergency trigger â†’ `/emergency`
- Escalation â†’ `/reception` (not yet implemented)
- End call â†’ `router.back()`

## Platform Considerations

- LiveKit is native-only; screen checks `isAvailable` before connecting
- SafeAreaView for notch handling
- Emergency uses long-press with haptics
- Analytics track session start/end, escalations

## Implementation Notes

- Uses `useVoice()` context for all voice state
- Tracks session duration for analytics
- Booking confirmation shown as overlay when agent requests
- Reconnection logic with max attempts
- Error recovery options (retry, contact reception)

## State Machine

```
Idle â†’ Connecting â†’ Connected (listening/processing/responding)
  â†“           â†“              â†“
Error    Reconnecting    Emergency â†’ /emergency
  â†“           â†“              â†“
Back    Handoff          Escalation â†’ /reception
```

## Related Docs

- [`./emergency.md`](./emergency.md) - Emergency screen
- [`./care.md`](./care.md) - Care hub (alternative access point)
- [`./home.md`](./home.md) - Home with VoiceButton
- [`../../mobile-shared.md`](../../mobile-shared.md) - LiveKit integration notes
