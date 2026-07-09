/**
 * Inline theme initialization script. Runs before React hydration to prevent
 * FOUC by reading the stored theme preference and applying it to <html>.
 *
 * Storage key matches app/lib/theme/theme-provider.tsx ("khanect-theme").
 * Official preset: light/dark/system only (no accent data-theme).
 */
export const themeInitScript = `
  (function() {
    try {
      const stored = localStorage.getItem('khanect-theme');
      document.documentElement.removeAttribute('data-theme');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (
          parsed.themeMode === 'dark' ||
          (parsed.themeMode === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches) ||
          (!parsed.themeMode && parsed.isDark)
        ) {
          document.documentElement.classList.add('dark');
        }
      } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
        document.documentElement.classList.add('dark');
      }
    } catch (e) {
      console.error("[theme] Failed to parse stored theme:", e);
    }
  })();
`;
