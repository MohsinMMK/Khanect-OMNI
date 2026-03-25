# Mobile Web Runtime Operations

## Overview

The mobile patient app can run on web (via Expo web) for development and testing purposes. This document covers the web-specific configuration and known issues.

## Web vs Native Differences

### Native-Only Modules

These modules are stubbed/empty on web:

| Module | Native Use | Web Behavior |
|--------|-----------|--------------|
| `@livekit/react-native` | Voice calls via WebRTC | Dynamically imported, skipped on web |
| `expo-haptics` | Haptic feedback | No-op polyfill |
| `expo-local-authentication` | Biometric auth | No-op polyfill |
| `expo-secure-store` | Secure storage | Web localStorage fallback |

### LiveKit Web Runtime

The LiveKit native SDK (`@livekit/react-native`) uses `requireNativeComponent` which crashes the Metro web bundler. This is handled by:

1. **Dynamic Import:** Only imported when `Platform.OS !== 'web'`
2. **Metro Config:** Added to `webEmptyModules` list

```tsx
// src/app/_layout.tsx
async function initializeLiveKit(): Promise<void> {
  if (liveKitInitialized || Platform.OS === 'web') {
    return; // Skip on web
  }
  const { registerGlobals, AudioSession } = await import('@livekit/react-native');
  // ... native-only initialization
}
```

## Configuration Files

### babel.config.js

Required for NativeWind CSS transformation:

```js
module.exports = function (api) {
  api.cache(true);
  return {
    presets: [['babel-preset-expo', { jsxImportSource: 'nativewind' }]],
    plugins: ['react-native-reanimated/plugin'],
  };
};
```

### tailwind.config.js

Requires `darkMode: 'class'` for NativeWind v4:

```js
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  darkMode: 'class', // Required for NativeWind
  // ... theme config
};
```

### metro.config.js

Native-only modules are stubbed on web:

```js
applyMonorepoResolver(config, {
  webEmptyModules: ['better-sqlite3', '@livekit/react-native'],
});
```

## Signup Flow

The mobile signup includes tenant association:

1. App fetches available tenants via `list_signup_tenants()` RPC
2. Auto-selects the tenant only when exactly one provider is available
3. Requires an explicit provider choice when multiple tenants are returned
4. Sends only `tenant_id` and `full_name` in user metadata
5. Database trigger validates the tenant and assigns the profile role server-side

## Development

### Start Web Dev Server

```bash
cd apps/mobile-patient
npx expo start --web --clear
```

### Verify Web Build

```bash
npx expo export --platform web
```

## Troubleshooting

### Blank Screen / No Styles

**Cause:** Missing babel.config.js or wrong darkMode setting

**Fix:**
- Ensure `babel.config.js` exists with `jsxImportSource: 'nativewind'`
- Ensure `tailwind.config.js` has `darkMode: 'class'`

### requireNativeComponent Crash

**Cause:** Metro trying to bundle native-only modules

**Fix:**
- Check `webEmptyModules` includes the problematic package
- Verify dynamic import with Platform.OS check

### Signup "Database Error"

**Cause:** Missing tenant_id in user metadata

**Fix:**
- Verify `list_signup_tenants()` RPC returns tenants
- Check signup sends `tenant_id` in metadata
- Verify the profile trigger assigns the role server-side and rejects non-public tenants

## Related Files

- `apps/mobile-patient/src/app/_layout.tsx` - LiveKit initialization
- `apps/mobile-patient/src/app/signup.tsx` - Tenant-aware signup
- `apps/mobile-patient/metro.config.js` - Web empty modules
- `apps/mobile-patient/babel.config.js` - NativeWind Babel config
- `apps/mobile-patient/tailwind.config.js` - Tailwind + dark mode
