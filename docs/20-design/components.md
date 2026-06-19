# Components & Patterns

> **Live map:** `graphify query "shadcn ui components button card field dialog packages/ui"` · `graphify explain "AppShell"`
> Route→file mapping drifts with refactors. Use graphify for navigation; this doc is the UX contract.

See also: [`../graphify-navigation.md`](../graphify-navigation.md)

## Clinical Worklist Panel

### Overview

The Clinical Worklist Panel provides a connected master-detail interface for viewing patient lists and their visit details. **Note:** This component is currently used in the provider dashboard, not the admin dashboard.

---

## Right Sidebar Component Specification

### Overview

The right sidebar is a floating drawer used by admin and provider shells. Toggle buttons live in the `TopNav` sticky header. The open panel renders as a `w-[480px]` drawer with `16px` gap on all sides.

## Staff Billing Copilot Component Specification

### Overview

The `StaffBillingCopilotSidebar` is an AI-powered billing assistant panel that slides out from the `RightSidebarDrawer`. It provides context-aware billing support by preloading patient data, outstanding balances, and insurance status based on where the user opened the copilot (e.g., patient search, billing dashboard).

---

## Patient Tab Bar

### Purpose

Primary navigation for the patient mobile app. Provides persistent access to the 5 main sections of the app using native-style tabs with Hugeicons and haptic feedback.

## Staff Tab Bar

### Purpose

Primary navigation for the staff mobile app using the native tab bar (SDK 55+). Provides hardware-accelerated, platform-native tab switching with SF Symbols on iOS and Material Symbols on Android.
