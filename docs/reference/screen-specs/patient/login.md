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
- Success → `router.replace('/')` (Home)
- Sign Up link → `/signup`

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
