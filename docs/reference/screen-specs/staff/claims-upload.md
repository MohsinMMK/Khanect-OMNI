# Staff Claims Upload Screen

- Route: `/claims/upload`
- App: mobile-staff
- Wrapper file: `apps/mobile-staff/src/app/claims/upload.tsx`
- Layout file: `apps/mobile-staff/src/app/_layout.tsx` (root layout)
- Navigation type: `stack`
- Owning feature: billing

## Purpose

Placeholder claims document upload screen for MOB-06 / BILL-02. Demonstrates `expo-document-picker` integration for staff claim documents.

## Composition

- Header with title "Upload Claim Document" and subtitle "Select a document to attach" via `StaffScreenShell`
- "Pick Document" button (blue, with loading state)
- Error banner (conditional, red)
- Document preview card (conditional):
  - File name
  - MIME type and size
  - Remove button
- Helper info box (blue, when idle)

## Key Dependencies

- `react-native` - View, Text, TouchableOpacity, ActivityIndicator
- `react-native-safe-area-context` - SafeAreaView
- `../../components/staff-screen-shell` - `StaffScreenShell`
- `../../hooks/useDocumentPicker` - document selection hook

## Document Picker States

| State | UI |
|-------|-----|
| Idle | Blue "Pick Document" button + helper info box |
| Picking | Button disabled, `ActivityIndicator` shown |
| Selected | Document card with name, type, size, and Remove button |
| Error | Red error banner below button |

## Navigation Notes

- Stack screen (no tab bar)
- Currently manual navigation / future integration point
- No back button implemented (rely on system back / gesture)

## Platform Considerations

- SafeAreaView for notch handling
- `expo-document-picker` for native file selection
- File size displayed in KB

## Implementation Notes

- Uses custom `useDocumentPicker` hook for document selection
- Hook returns: `document`, `isPicking`, `error`, `pickDocument`, `reset`
- Document size formatted as `(size / 1024).toFixed(1) KB`
- MIME type may be undefined (shown as "Unknown type")

## Related Docs

- [`./home.md`](./home.md) - Main workflow entry
