/**
 * Overtime calculation for shift scheduling.
 * Telangana Shops Act: max 48h/week, overtime 2x rate.
 */

import type { Shift } from '@khanect/data-layer';
import { startOfWeek } from './date';

function shiftHours(shift: Shift): number {
  const start = new Date(shift.starts_at).getTime();
  const end = new Date(shift.ends_at).getTime();
  const diffMs = end - start;
  return Math.max(0, diffMs / (1000 * 60 * 60));
}

/**
 * Sum hours for all shifts whose start falls within the week containing anchorDate.
 */
export function calculateWeeklyHours(shifts: Shift[], anchorDate: Date): number {
  const weekStart = startOfWeek(anchorDate);
  const weekEnd = new Date(weekStart);
  weekEnd.setUTCDate(weekEnd.getUTCDate() + 7);

  const weekShifts = shifts.filter((s) => {
    const sStart = new Date(s.starts_at);
    return sStart >= weekStart && sStart < weekEnd;
  });

  return weekShifts.reduce((sum, s) => sum + shiftHours(s), 0);
}

/**
 * Sum hours for all shifts (ignoring week boundaries).
 * Used for total hours display when no anchor date is specified.
 */
export function calculateTotalHours(shifts: Shift[]): number {
  return shifts.reduce((sum, s) => sum + shiftHours(s), 0);
}

export function getOvertimeBadge(hours: number): 'none' | 'warning' | 'danger' {
  if (hours > 48) return 'danger';
  if (hours > 40) return 'warning';
  return 'none';
}
