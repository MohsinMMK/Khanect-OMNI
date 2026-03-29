export const mobileColorTokens = {
  background: '#ffffff',
  foreground: '#111827',
  surface: '#f9fafb',
  surfaceMuted: '#f3f4f6',
  card: '#eff6ff',
  border: '#e5e7eb',
  primary: '#2563eb',
  primaryForeground: '#ffffff',
  muted: '#dbeafe',
  mutedForeground: '#4b5563',
  success: '#22c55e',
  warning: '#f59e0b',
  destructive: '#dc2626',
  info: '#0ea5e9',
} as const;

export type MobileColorToken = keyof typeof mobileColorTokens;
