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
- Password must be ≥ 8 characters
- Passwords must match
- Tenant must be selected

## Navigation Notes

- Auth gate screen
- Success shows alert: "Account Created", then → `/login`
- Sign In link → `/login`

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
- [`../../../operations/mobile-web-runtime.md`](../../../operations/mobile-web-runtime.md) - Signup flow troubleshooting
