"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type ThemeMode = "light" | "dark" | "system";

const themeModes: ThemeMode[] = ["light", "dark", "system"];

function isThemeMode(value: unknown): value is ThemeMode {
  return typeof value === "string" && themeModes.includes(value as ThemeMode);
}

interface ThemeContextType {
  themeMode: ThemeMode;
  setThemeMode: (themeMode: ThemeMode) => void;
  isDark: boolean;
  toggleDark: () => void;
  setIsDark: (isDark: boolean) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const STORAGE_KEY = "khanect-theme";

interface ThemeState {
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
    themeMode: "system",
    isDark: getSystemIsDark(),
  };
}

function loadStoredState(): ThemeState | null {
  if (typeof window === "undefined") return null;

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored) as Partial<ThemeState> & { accent?: string };
      const themeMode = isThemeMode(parsed.themeMode)
        ? parsed.themeMode
        : typeof parsed.isDark === "boolean"
          ? parsed.isDark
            ? "dark"
            : "light"
          : "system";
      return {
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

  // Official preset: light/dark only — no accent / data-theme palette.
  useEffect(() => {
    const root = document.documentElement;
    root.removeAttribute("data-theme");
    setMounted(true);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [isDark]);

  useEffect(() => {
    if (!mounted) return;

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ themeMode, isDark }));
    } catch {
      // Storage might be disabled
    }
  }, [themeMode, isDark, mounted]);

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");

    const listener = (e: MediaQueryListEvent) => {
      if (themeMode === "system") setIsDark(e.matches);
    };

    media.addEventListener("change", listener);
    return () => media.removeEventListener("change", listener);
  }, [themeMode]);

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
