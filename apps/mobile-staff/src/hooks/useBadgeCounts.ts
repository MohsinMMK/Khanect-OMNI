/**
 * Lightweight hooks for tab badge counts.
 *
 * These use `useQuery` (non-suspense) so they can run safely in the
 * tab layout without triggering Suspense boundaries. Badge values
 * default to 0 while loading or on error.
 */

import { useQuery } from '@tanstack/react-query';
import { tasksListQueryOptions, alertsListQueryOptions } from '@khanect/data-layer';
import { createMobileStaffRuntime } from '../lib/data-layer/runtime';

const runtime = createMobileStaffRuntime();

/**
 * Returns the number of pending tasks for the badge.
 * Non-suspending -- returns 0 while loading.
 */
export function useTaskBadgeCount(): number {
  const { data } = useQuery({
    ...tasksListQueryOptions(runtime, { status: 'pending' }),
  });
  return data?.total ?? data?.data?.length ?? 0;
}

/**
 * Returns the active alert count and whether any alert is urgent (emergency).
 * Non-suspending -- returns { count: 0, hasEmergency: false } while loading.
 */
export function useAlertBadgeCount(): { count: number; hasEmergency: boolean } {
  const { data } = useQuery({
    ...alertsListQueryOptions(runtime),
  });

  if (!data?.data) return { count: 0, hasEmergency: false };

  const count = data.total ?? data.data.length;
  const hasEmergency = data.data.some(
    (alert) => alert.severity === 'urgent',
  );

  return { count, hasEmergency };
}
