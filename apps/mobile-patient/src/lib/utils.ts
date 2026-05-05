/**
 * Simple class name merge utility for NativeWind.
 * Filters out falsy values and joins with spaces.
 */
export function cn(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(' ');
}
