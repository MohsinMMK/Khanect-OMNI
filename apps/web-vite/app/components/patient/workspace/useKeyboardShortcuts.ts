import { useEffect, useRef } from "react";
import type { WorkspaceTab } from "./PatientWorkspace";

interface KeyboardShortcutsOptions {
  onGoTab: (tab: WorkspaceTab) => void;
  onNewNote: () => void;
  onRecordVitals: () => void;
  onOpenHelp: () => void;
}

const TAB_MAP: Record<string, WorkspaceTab> = {
  s: "summary",
  c: "clinical",
  v: "vitals",
  n: "notes",
  o: "visits",
  b: "billing",
};

/**
 * Patient workspace single-key shortcuts. Cmd/Ctrl+K is not bound here: the
 * shell's CommandPaletteProvider owns it, and PatientWorkspace takes the palette
 * over with useCommandPaletteOverride, so one press opens exactly one palette.
 */
export function useKeyboardShortcuts({
  onGoTab,
  onNewNote,
  onRecordVitals,
  onOpenHelp,
}: KeyboardShortcutsOptions) {
  const pendingG = useRef(false);
  const gTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    function isEditable(el: Element | null): boolean {
      if (!el) return false;
      const tag = (el as HTMLElement).tagName;
      return (
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        (el as HTMLElement).isContentEditable
      );
    }

    function handler(e: KeyboardEvent) {
      const target = e.target as Element;

      if (e.key === "?" && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        onOpenHelp();
        return;
      }

      if (isEditable(target)) return;

      // g <letter> — go to tab
      if (pendingG.current) {
        pendingG.current = false;
        if (gTimer.current) clearTimeout(gTimer.current);
        const tab = TAB_MAP[e.key];
        if (tab) {
          e.preventDefault();
          onGoTab(tab);
        }
        return;
      }

      if (e.key === "g" && !e.metaKey && !e.ctrlKey && !e.altKey) {
        pendingG.current = true;
        gTimer.current = setTimeout(() => {
          pendingG.current = false;
        }, 600);
        return;
      }

      // n — new note
      if (e.key === "n" && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        onNewNote();
        return;
      }

      // v — record vitals
      if (e.key === "v" && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        onRecordVitals();
        return;
      }
    }

    document.addEventListener("keydown", handler);
    return () => {
      document.removeEventListener("keydown", handler);
      if (gTimer.current) clearTimeout(gTimer.current);
    };
  }, [onGoTab, onNewNote, onRecordVitals, onOpenHelp]);
}
