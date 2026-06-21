"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type AccentColor = "emerald" | "sky" | "teal";
export type ThemeMode = "light" | "dark" | "system";

const accentColors: AccentColor[] = ["emerald", "sky", "teal"];
const themeModes: ThemeMode[] = ["light", "dark", "system"];

function isAccentColor(value: unknown): value is AccentColor {
  return typeof value === "string" && accentColors.includes(value as AccentColor);
}

function isThemeMode(value: unknown): value is ThemeMode {
  return typeof value === "string" && themeModes.includes(value as ThemeMode);
}

interface ThemeContextType {
  accent: AccentColor;
  setAccent: (accent: AccentColor) => void;
  themeMode: ThemeMode;
  setThemeMode: (themeMode: ThemeMode) => void;
  isDark: boolean;
  toggleDark: () => void;
  setIsDark: (isDark: boolean) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const STORAGE_KEY = "khanect-theme";

interface ThemeState {
  accent: AccentColor;
  themeMode: ThemeMode;
  isDark: boolean;
}

function getSystemIsDark(): boolean {
  return (
    typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches
  );
}

function getInitialState(): ThemeState {
  return {
    accent: "emerald",
    themeMode: "system",
    isDark: getSystemIsDark(),
  };
}

function loadStoredState(): ThemeState | null {
  if (typeof window === "undefined") return null;

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored) as Partial<ThemeState>;
      const themeMode = isThemeMode(parsed.themeMode)
        ? parsed.themeMode
        : typeof parsed.isDark === "boolean"
          ? parsed.isDark
            ? "dark"
            : "light"
          : "system";
      return {
        accent: isAccentColor(parsed.accent) ? parsed.accent : "emerald",
        themeMode,
        isDark:
          themeMode === "system"
            ? getSystemIsDark()
            : typeof parsed.isDark === "boolean"
              ? parsed.isDark
              : themeMode === "dark",
      };
    }
  } catch {
    // Invalid storage, ignore
  }
  return null;
}

interface ThemeProviderProps {
  children: ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  // Initialize state synchronously from localStorage to prevent FOUT
  const [accent, setAccentState] = useState<AccentColor>(() => {
    if (typeof window === "undefined") return "emerald";
    const stored = loadStoredState();
    return stored?.accent || "emerald";
  });

  const [themeMode, setThemeModeState] = useState<ThemeMode>(() => {
    if (typeof window === "undefined") return "system";
    const stored = loadStoredState();
    return stored?.themeMode ?? "system";
  });

  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    const stored = loadStoredState();
    return stored?.isDark ?? getInitialState().isDark;
  });

  const [mounted, setMounted] = useState(false);

  // Apply accent theme immediately on mount
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-theme", accent);
    setMounted(true);
  }, [accent]);

  // Apply dark mode immediately on mount
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [isDark]);

  // Persist to storage
  useEffect(() => {
    if (!mounted) return;

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ accent, themeMode, isDark }));
    } catch {
      // Storage might be disabled
    }
  }, [accent, themeMode, isDark, mounted]);

  // Listen for system theme changes while the System preference is active.
  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");

    const listener = (e: MediaQueryListEvent) => {
      if (themeMode === "system") setIsDark(e.matches);
    };

    media.addEventListener("change", listener);
    return () => media.removeEventListener("change", listener);
  }, [themeMode]);

  const setAccent = setAccentState;

  const setThemeMode = (nextMode: ThemeMode) => {
    setThemeModeState(nextMode);
    setIsDark(nextMode === "system" ? getSystemIsDark() : nextMode === "dark");
  };

  const setManualIsDark = (nextIsDark: boolean) => {
    setThemeModeState(nextIsDark ? "dark" : "light");
    setIsDark(nextIsDark);
  };

  const toggleDark = () => {
    setManualIsDark(!isDark);
  };

  return (
    <ThemeContext.Provider
      value={{
        accent,
        setAccent,
        themeMode,
        setThemeMode,
        isDark,
        toggleDark,
        setIsDark: setManualIsDark,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}
