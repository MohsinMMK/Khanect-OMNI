# Patient Mobile Screen Specs

> **Live map:** `graphify query "mobile patient app tabs appointments billing"` · `graphify explain "AppShell"`
> Route→file mapping drifts with refactors. Use graphify for navigation; this doc is the UX contract.

See also: [`../graphify-navigation.md`](../graphify-navigation.md)

## Patient Appointments Screen

### Purpose

Displays patient's appointment history with upcoming and past sections. Allows booking new appointments.

### Composition

- Header with title "Appointments"
- FAB button (+) to book new appointment
- Error banner (conditional)
- Loading state with ActivityIndicator
- FlatList with sections:
  - "Upcoming" header
  - Upcoming appointments list (or empty state)
  - "Past" header
  - Past appointments list (or empty state)

## Patient Billing Screen

### Purpose

Displays patient's billing summary, current balance, and invoice history.

### Composition

- Header with back button and title "Billing & Payments"
- Loading state (ActivityIndicator)
- Error state with retry
- Balance Card (blue gradient):
  - Current Balance (large)
  - Total Invoiced / Total Paid stats
- Info box with summary text
- Recent Invoices list
- Disclaimer text

## Patient Booking Screen

### Purpose

Allows patients to book new appointments by entering provider ID, date, time, and reason.

### Composition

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

## Patient Care Screen

### Purpose

Unified entry point for all care interactions. Groups messages, AI assistant, voice call, and emergency under a single tab.

### Composition

- Header with title "Care" and subtitle
- Primary CTA card: "Start Care Session" (Phone icon) â†’ `/voice-call`
- Care actions list:
  - Messages (ChatCircle icon) â†’ `/care/messages`
  - AI Assistant (Robot icon) â†’ `/care/ai`
  - Voice Call (Phone icon) â†’ `/voice-call`
  - Emergency (FirstAid icon, destructive variant) â†’ `/emergency`
- Empty state hint card

## Patient Compliance Screen

### Purpose

Displays patient's data compliance status including DPDP Act compliance and ABDM integration status.

### Composition

- Header with back button and title "Compliance & Data"
- Loading state (ActivityIndicator)
- Error state with retry
- Info box (DPDP Act rights explanation)
- Primary Consent Card
- DPDP Act Compliance Card
- ABDM Integration Card
- Timestamp (last updated)

## Patient Tab Bar

### Purpose

Primary navigation for the patient mobile app. Provides persistent access to the 5 main sections of the app using native-style tabs with Phosphor icons and haptic feedback.

## Patient Emergency Screen

### Purpose

Emergency assistance screen triggered from voice call or Care hub. Provides quick access to call hospital or emergency services.

### Composition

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

## Patient Home Screen

### Purpose

Primary landing surface for patients after authentication. Provides quick actions, upcoming appointment preview, health stats, and access to voice assistant.

### Composition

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

## Patient Login Screen

### Purpose

Authentication screen for patients to sign in with email and password.

### Composition

- Title "Welcome back"
- Subtitle "Sign in to your healthcare account"
- Error banner (conditional)
- Email input
- Password input
- Sign In button
- Sign Up link

## Patient Messages Screen

### Purpose

Displays patient notifications and messages from the healthcare system.

### Composition

- Header with title "Notifications" and subtitle
- Notification list (ScrollView)
- Empty state (when no notifications)

## Patient Profile Screen

### Purpose

Patient profile and settings hub. Displays user info and provides access to billing, compliance, and app settings.

### Composition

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

## Patient Records Screen

### Purpose

Displays patient's medical records with AI-generated clinical summary and categorized record list.

### Composition

- Header with title "Medical Records"
- FAB button (+) to upload records
- Clinical Summary Card (AI-generated)
- Category filter pills (All, Lab Results, Prescription, Imaging)
- Records list (filtered by category)

## Patient Signup Screen

### Purpose

Registration screen for new patients. Collects full name, email, password, and assigns to a healthcare provider (tenant).

### Composition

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

## Patient Voice Call Screen

### Purpose

AI voice assistant interface for patients. Handles voice connection, session state, emergency escalation, and booking confirmations.

### Composition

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
