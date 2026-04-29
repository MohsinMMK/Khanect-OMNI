"use client";

import { useSidebar } from "@khanect/ui/components/sidebar";
import { Button } from "@khanect/ui/components/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@khanect/ui/components/tooltip";
import { cn } from "@khanect/ui/lib/utils";
import {
  List,
  Robot,
  Calendar as CalendarIcon,
  Bell,
} from "@/components/icons/phosphor";
import { useRightSidebarDrawer } from "./RightSidebarDrawer";

interface TopNavProps {
  showRightDrawer?: boolean;
}

export function TopNav({ showRightDrawer = false }: TopNavProps) {
  const { toggleSidebar } = useSidebar();
  const { toggleCalendar, toggleAssistant, state } = useRightSidebarDrawer();

  const isCalendarActive = state.isOpen && state.panel === "calendar";
  const isAssistantActive = state.isOpen && state.panel === "assistant";

  return (
    <nav
      className={cn(
        "sticky top-0 z-30",
        "flex h-14 items-center justify-between",
        "border-b bg-background/80 px-4 backdrop-blur-sm",
      )}
    >
      {/* Left: hamburger (mobile) + brand */}
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon-sm"
          className="md:hidden"
          onClick={toggleSidebar}
          aria-label="Open menu"
        >
          <List data-icon="inline-start" className="size-5" />
        </Button>
        <span className="text-sm font-semibold">Khanect</span>
      </div>

      {/* Right: action icons */}
      {showRightDrawer && (
        <div className="flex items-center gap-1">
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-pressed={isAssistantActive}
                  onClick={toggleAssistant}
                  aria-label={isAssistantActive ? "Close assistant" : "Open assistant"}
                >
                  <Robot data-icon="inline-start" className="size-5" />
                </Button>
              }
            />
            <TooltipContent side="bottom">
              {isAssistantActive ? "Close assistant" : "Open assistant"}
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-pressed={isCalendarActive}
                  onClick={toggleCalendar}
                  aria-label={isCalendarActive ? "Close calendar" : "Open calendar"}
                >
                  <CalendarIcon data-icon="inline-start" className="size-5" />
                </Button>
              }
            />
            <TooltipContent side="bottom">
              {isCalendarActive ? "Close calendar" : "Open calendar"}
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Notifications"
                >
                  <span className="relative">
                    <Bell data-icon="inline-start" className="size-5" />
                    <span className="absolute -right-0.5 -top-0.5 size-1.5 rounded-full bg-destructive" />
                  </span>
                </Button>
              }
            />
            <TooltipContent side="bottom">Notifications</TooltipContent>
          </Tooltip>
        </div>
      )}
    </nav>
  );
}
