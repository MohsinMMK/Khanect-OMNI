"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export type AccentColor = "emerald" | "sky" | "teal";

interface ThemeContextType {
  accent: AccentColor;
  setAccent: (accent: AccentColor) => void;
  isDark: boolean;
  toggleDark: () => void;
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
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;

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
        accent: (parsed.accent as AccentColor) || "emerald",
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
  const [mounted, setMounted] = useState(false);
  const [accent, setAccentState] = useState<AccentColor>("emerald");
  const [isDark, setIsDark] = useState(false);

  // Initialize from storage on mount
  useEffect(() => {
    const stored = loadStoredState();
    if (stored) {
      setAccentState(stored.accent);
      setIsDark(stored.isDark);
    } else {
      const initial = getInitialState();
      setAccentState(initial.accent);
      setIsDark(initial.isDark);
    }
    setMounted(true);
  }, []);

  // Apply accent theme
  useEffect(() => {
    if (!mounted) return;

    const root = document.documentElement;
    root.setAttribute("data-theme", accent);
  }, [accent, mounted]);

  // Apply dark mode
  useEffect(() => {
    if (!mounted) return;

    const root = document.documentElement;
    if (isDark) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [isDark, mounted]);

  // Persist to storage
  useEffect(() => {
    if (!mounted) return;

    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ accent, isDark })
      );
    } catch {
      // Storage might be disabled
    }
  }, [accent, isDark, mounted]);

  const setAccent = (newAccent: AccentColor) => {
    setAccentState(newAccent);
  };

  const toggleDark = () => {
    setIsDark((prev) => !prev);
  };

  // Prevent flash of wrong theme
  if (!mounted) {
    return <>{children}</>;
  }

  return (
    <ThemeContext.Provider value={{ accent, setAccent, isDark, toggleDark }}>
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
