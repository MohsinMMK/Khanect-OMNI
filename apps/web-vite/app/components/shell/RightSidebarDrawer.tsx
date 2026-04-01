import { createContext, useContext, useState, type ReactNode } from "react";
import { Calendar, Robot } from "@phosphor-icons/react";
import { cn } from "@khanect/ui";
import type { PersonaType } from "./TopNavBar";
import { AssistantSidebar } from "../ai/AssistantSidebar";

export type RightSidebarPanel = "calendar" | "assistant";

interface RightSidebarDrawerState {
  isOpen: boolean;
  panel: RightSidebarPanel;
}

interface RightSidebarDrawerContextValue {
  state: RightSidebarDrawerState;
  openCalendar: () => void;
  openAssistant: () => void;
  toggleCalendar: () => void;
  toggleAssistant: () => void;
  closeDrawer: () => void;
}

const RightSidebarDrawerContext = createContext<RightSidebarDrawerContextValue | null>(null);

export function RightSidebarDrawerProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<RightSidebarDrawerState>({
    isOpen: false,
    panel: "calendar",
  });

  const openCalendar = () => {
    setState({ isOpen: true, panel: "calendar" });
  };

  const openAssistant = () => {
    setState({ isOpen: true, panel: "assistant" });
  };

  const toggleCalendar = () => {
    setState((current) => ({
      ...current,
      isOpen: !current.isOpen || current.panel !== "calendar",
      panel: "calendar",
    }));
  };

  const toggleAssistant = () => {
    setState((current) => ({
      ...current,
      isOpen: !current.isOpen || current.panel !== "assistant",
      panel: "assistant",
    }));
  };

  const closeDrawer = () => {
    setState((current) => ({ ...current, isOpen: false }));
  };

  return (
    <RightSidebarDrawerContext.Provider
      value={{
        state,
        openCalendar,
        openAssistant,
        toggleCalendar,
        toggleAssistant,
        closeDrawer,
      }}
    >
      {children}
    </RightSidebarDrawerContext.Provider>
  );
}

export function useRightSidebarDrawer() {
  const context = useContext(RightSidebarDrawerContext);
  if (!context) {
    throw new Error("useRightSidebarDrawer must be used within RightSidebarDrawerProvider");
  }
  return context;
}

interface RightSidebarDrawerProps {
  persona: PersonaType;
}

export function RightSidebarDrawer({ persona }: RightSidebarDrawerProps) {
  const { state, toggleCalendar, toggleAssistant } = useRightSidebarDrawer();
  const isCalendarActive = state.isOpen && state.panel === "calendar";
  const isAssistantActive = state.isOpen && state.panel === "assistant";

  return (
    <>
      {/* Right sidebar trigger buttons */}
      <div
        className={cn(
          "fixed right-0 top-12 bottom-0 z-50",
          "w-12",
          "bg-background/80 backdrop-blur-sm",
          "border-l border-border/50",
          "flex flex-col items-center gap-3 pt-4",
        )}
      >
        <button
          type="button"
          onClick={toggleAssistant}
          aria-pressed={isAssistantActive}
          className={cn(
            "flex items-center justify-center",
            "h-8 w-8 rounded-md",
            "transition-colors",
            isAssistantActive
              ? "bg-muted text-foreground"
              : "text-muted-foreground hover:bg-muted hover:text-foreground",
          )}
          title={isAssistantActive ? "Close assistant" : "Open assistant"}
        >
          <Robot className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={toggleCalendar}
          aria-pressed={isCalendarActive}
          className={cn(
            "flex items-center justify-center",
            "h-8 w-8 rounded-md",
            "transition-colors",
            isCalendarActive
              ? "bg-muted text-foreground"
              : "text-muted-foreground hover:bg-muted hover:text-foreground",
          )}
          title={isCalendarActive ? "Close calendar" : "Open calendar"}
        >
          <Calendar className="h-4 w-4" />
        </button>
      </div>

      {/* Drawer panel */}
      <div
        className={cn(
          "fixed top-20 bottom-4 z-40",
          "w-[480px] overflow-hidden rounded-xl border bg-background shadow-2xl",
          "transition-all duration-200 ease-in-out",
          state.isOpen ? "right-14 visible opacity-100" : "right-12 invisible opacity-0",
        )}
      >
        <div className="h-full w-full p-0">
          {state.panel === "calendar" && (
            <div className="flex flex-col h-full p-4">
              <h3 className="text-sm font-medium mb-4">Calendar</h3>
              <p className="text-sm text-muted-foreground">
                Calendar content will be populated here based on the persona: {persona}
              </p>
            </div>
          )}
          {state.panel === "assistant" && <AssistantSidebar />}
        </div>
      </div>
    </>
  );
}
