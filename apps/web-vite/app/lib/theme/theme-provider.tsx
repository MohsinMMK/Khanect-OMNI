"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type AccentColor = "emerald" | "sky" | "teal";

const accentColors: AccentColor[] = ["emerald", "sky", "teal"];

function isAccentColor(value: unknown): value is AccentColor {
  return typeof value === "string" && accentColors.includes(value as AccentColor);
}

interface ThemeContextType {
  accent: AccentColor;
  setAccent: (accent: AccentColor) => void;
  isDark: boolean;
  toggleDark: () => void;
  setIsDark: (isDark: boolean) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const STORAGE_KEY = "khanect-theme";

interface ThemeState {
  accent: AccentColor;
  isDark: boolean;
}

function getInitialState(): ThemeState {
  // Check system preference for dark mode
  const prefersDark =
    typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches;

  return {
    accent: "emerald",
    isDark: prefersDark,
  };
}

function loadStoredState(): ThemeState | null {
  if (typeof window === "undefined") return null;

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored) as Partial<ThemeState>;
      return {
        accent: isAccentColor(parsed.accent) ? parsed.accent : "emerald",
        isDark: typeof parsed.isDark === "boolean" ? parsed.isDark : getInitialState().isDark,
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
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ accent, isDark }));
    } catch {
      // Storage might be disabled
    }
  }, [accent, isDark, mounted]);

  // Listen for system theme changes (only when no manual preference exists)
  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");

    const listener = (e: MediaQueryListEvent) => {
      // Only auto-update if user hasn't manually set a preference
      try {
        const hasStoredPreference = localStorage.getItem(STORAGE_KEY);
        if (!hasStoredPreference) {
          setIsDark(e.matches);
        }
      } catch {
        // Storage access failed, ignore
      }
    };

    media.addEventListener("change", listener);
    return () => media.removeEventListener("change", listener);
  }, []);

  const setAccent = (newAccent: AccentColor) => {
    setAccentState(newAccent);
  };

  const toggleDark = () => {
    setIsDark((prev) => !prev);
  };

  return (
    <ThemeContext.Provider value={{ accent, setAccent, isDark, toggleDark, setIsDark }}>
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
