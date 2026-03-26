# Staff Login Screen

- Route: `/login`
- App: mobile-staff
- Wrapper file: `apps/mobile-staff/src/app/login.tsx`
- Layout file: `apps/mobile-staff/src/app/_layout.tsx` (root layout)
- Navigation type: `stack` (auth)
- Owning feature: auth

## Purpose

Authentication screen for clinical staff. Separate from patient login (different credentials, different app).

## Composition

- Title "Staff Sign In"
- Subtitle "Use your staff credentials"
- Email input
- Password input
- Sign In button
- Error handling via Alert

## Key Dependencies

- `expo-router` - Navigation (`useRouter`)
- `react-native` - Alert, Text, TextInput, TouchableOpacity, View
- `../stores/authStore` - `useAuthStore`, `signIn`

## Validation

- Email and password required
- Shows Alert if fields empty

## Navigation Notes

- Auth gate screen
- Success → `router.replace('/')` (Rounds)
- No Sign Up link (staff accounts created by admin)

## Platform Considerations

- Uses native Alert for errors
- Centered card layout
- No SafeAreaView (full-screen centered)

## Implementation Notes

- Uses `authStore.signIn()` method
- Different auth store from patient app
- Staff roles: nurse, provider, admin (enforced server-side)
- Loading state disables button and shows "Signing in..."

## Security Notes

- Staff accounts must be pre-created
- No self-registration
- Tenant isolation enforced

## Related Docs

- [`./home.md`](./home.md) - Rounds (destination after login)
- [`../patient/login.md`](../patient/login.md) - Patient login (separate app)
