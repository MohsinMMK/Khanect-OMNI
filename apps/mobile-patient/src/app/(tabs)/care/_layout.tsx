import { Stack } from 'expo-router';

/**
 * Care tab stack layout.
 *
 * The Care tab groups care-interaction screens under a single tab:
 * - index.tsx  -- Care hub (entry point with links to all care surfaces)
 * - messages.tsx -- Patient messages / notifications
 * - ai.tsx     -- AI assistant placeholder
 *
 * Voice call and emergency remain at the app root for modal presentation
 * (per D-13: modal presentation for voice call and emergency) and are
 * navigated to from the Care hub via router.push().
 */
export default function CareLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    />
  );
}
