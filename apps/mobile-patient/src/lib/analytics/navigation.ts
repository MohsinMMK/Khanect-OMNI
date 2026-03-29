/**
 * Navigation analytics bridge for the patient app.
 *
 * Uses the shared `createNavigationAnalytics` factory from `@khanect/shared`
 * with a fetch-based event sender. Follows the same pattern as `voice.ts`:
 * analytics must fail silently and never block navigation.
 */

import {
  createNavigationAnalytics,
  type NavigationEvent,
} from '@khanect/shared/navigation';

async function sendNavigationEvent(event: NavigationEvent): Promise<void> {
  try {
    await fetch('/api/analytics/navigation', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(event),
    });
  } catch {
    // Fail silently — analytics must not block navigation
  }
}

/**
 * Patient app navigation analytics instance.
 *
 * Usage:
 * ```ts
 * import { navigationAnalytics } from '../lib/analytics/navigation';
 *
 * navigationAnalytics.trackScreenView('/appointments');
 * navigationAnalytics.trackGesture('tab_switch', '/care', { toTab: 'profile' });
 * ```
 */
export const navigationAnalytics = createNavigationAnalytics(
  'patient',
  sendNavigationEvent
);
