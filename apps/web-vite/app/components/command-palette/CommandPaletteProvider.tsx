"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useState,
  type ReactNode,
} from "react";

/**
 * One command palette per shell.
 *
 * The provider owns the open state and the only Cmd/Ctrl+K binding. Exactly one
 * surface renders the palette at a time:
 * - the shell palette ({@link useShellCommandPalette}, rendered by AppSidebar), or
 * - the most recently mounted override ({@link useCommandPaletteOverride}), e.g.
 *   the patient workspace's record palette, which wins while it is mounted.
 * Triggers (Cmd/Ctrl+K, the sidebar Search button) open whichever surface is active.
 */
interface CommandPaletteContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  toggle: () => void;
  /** Id of the active override surface; `null` when the shell palette is active. */
  activeOverride: string | null;
  /** Registers an override surface; returns its release function. */
  claim: (id: string) => () => void;
}

const CommandPaletteContext = createContext<CommandPaletteContextValue | null>(null);

function useCommandPaletteContext(hook: string): CommandPaletteContextValue {
  const ctx = useContext(CommandPaletteContext);
  if (!ctx) {
    throw new Error(`${hook} must be used within CommandPaletteProvider`);
  }
  return ctx;
}

/** Trigger API: opens/closes whichever palette surface is currently active. */
export function useCommandPalette() {
  const { open, setOpen, toggle } = useCommandPaletteContext("useCommandPalette");
  return { open, setOpen, toggle };
}

/** Open state for the shell palette: open only while no override is mounted. */
export function useShellCommandPalette() {
  const { open, setOpen, activeOverride } = useCommandPaletteContext("useShellCommandPalette");
  return { open: open && activeOverride === null, setOpen };
}

/**
 * Takes over the shell's command palette while the calling component is
 * mounted: Cmd/Ctrl+K and the sidebar Search button open this surface instead.
 */
export function useCommandPaletteOverride() {
  const { open, setOpen, activeOverride, claim } = useCommandPaletteContext(
    "useCommandPaletteOverride",
  );
  const id = useId();

  useEffect(() => claim(id), [claim, id]);

  return { open: open && activeOverride === id, setOpen };
}

function isCommandPaletteShortcut(e: KeyboardEvent): boolean {
  return (e.metaKey || e.ctrlKey) && !e.altKey && e.key.toLowerCase() === "k";
}

interface CommandPaletteProviderProps {
  children: ReactNode;
}

export function CommandPaletteProvider({ children }: CommandPaletteProviderProps) {
  const [open, setOpen] = useState(false);
  const [overrides, setOverrides] = useState<readonly string[]>([]);

  const toggle = useCallback(() => setOpen((prev) => !prev), []);

  // A change of owner closes the palette so an open dialog never swaps surfaces.
  const claim = useCallback((id: string) => {
    setOverrides((prev) => [...prev, id]);
    setOpen(false);
    return () => {
      setOverrides((prev) => prev.filter((other) => other !== id));
      setOpen(false);
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isCommandPaletteShortcut(e)) return;
      e.preventDefault();
      toggle();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [toggle]);

  const activeOverride = overrides.at(-1) ?? null;
  const value = useMemo(
    () => ({ open, setOpen, toggle, activeOverride, claim }),
    [open, toggle, activeOverride, claim],
  );

  return <CommandPaletteContext.Provider value={value}>{children}</CommandPaletteContext.Provider>;
}
