"use client";

import { Link, useRouterState } from "@tanstack/react-router";
import { useSidebar } from "@khanect/ui/components/sidebar";
import { Button } from "@khanect/ui/components/button";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@khanect/ui/components/breadcrumb";
import { Tooltip, TooltipContent, TooltipTrigger } from "@khanect/ui/components/tooltip";
import { cn } from "@khanect/ui/lib/utils";
import { House, SidebarLeft, Robot, Calendar as CalendarIcon } from "@/components/icons/hugeicons";
import { NotificationCenter } from "@/components/notifications";
import { useRightSidebarDrawer } from "./RightSidebarDrawer";
import { getPageLabel, PERSONA_CONFIG, PERSONA_ROOTS } from "./route-labels";

interface TopNavProps {
  showRightDrawer?: boolean;
}

export function TopNav({ showRightDrawer = false }: TopNavProps) {
  const { toggleSidebar } = useSidebar();
  const { toggleCalendar, toggleAssistant, state } = useRightSidebarDrawer();
  const routerState = useRouterState();
  const matches = routerState.matches ?? [];
  const currentRoute = matches[matches.length - 1];
  const routeId = currentRoute?.routeId || "";
  const pageLabel = getPageLabel(routeId);
  const persona = getPersonaFromRoute(routeId);
  const personaLabel = persona ? PERSONA_CONFIG[persona]?.label : "Khanect";
  const personaPath = persona ? PERSONA_ROOTS[persona] : "/";

  const isCalendarActive = state.isOpen && state.panel === "calendar";
  const isAssistantActive = state.isOpen && state.panel === "assistant";

  return (
    <header
      className={cn(
        // Official site-header: height token + border-b only (inherits inset bg-background).
        "flex h-(--header-height) shrink-0 items-center justify-between gap-2 border-b transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-(--header-height)",
      )}
    >
      {/* Left: sidebar toggle + shadcn breadcrumb */}
      <div className="flex min-w-0 flex-1 items-center gap-1 px-4 lg:gap-2 lg:px-6">
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={toggleSidebar}
          aria-label="Toggle sidebar"
          className="-ml-1"
        >
          <SidebarLeft data-icon="inline-start" />
        </Button>

        <Breadcrumb className="min-w-0">
          <BreadcrumbList className="flex-nowrap text-sm text-muted-foreground">
            <BreadcrumbItem>
              <Link
                to="/"
                search={{} as any}
                className="inline-flex size-7 items-center justify-center rounded-md border border-border bg-secondary text-foreground transition-colors hover:bg-muted"
                aria-label="Home"
              >
                <House className="size-4" aria-hidden="true" />
              </Link>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem className="hidden sm:inline-flex">
              <Link
                to={personaPath as any}
                search={{} as any}
                className="font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                {personaLabel}
              </Link>
            </BreadcrumbItem>
            <BreadcrumbSeparator className="hidden sm:inline-flex" />
            <BreadcrumbItem className="min-w-0">
              <BreadcrumbPage className="truncate font-semibold text-foreground">
                {pageLabel}
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      {/* Right: action icons */}
      {showRightDrawer && (
        <div className="flex shrink-0 items-center gap-1 pr-4 lg:pr-6">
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
                  <Robot data-icon="inline-start" />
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
                  <CalendarIcon data-icon="inline-start" />
                </Button>
              }
            />
            <TooltipContent side="bottom">
              {isCalendarActive ? "Close calendar" : "Open calendar"}
            </TooltipContent>
          </Tooltip>

          <NotificationCenter />
        </div>
      )}
    </header>
  );
}

function getPersonaFromRoute(routeId: string): keyof typeof PERSONA_CONFIG | null {
  if (routeId.includes("/_admin/")) return "admin";
  if (routeId.includes("/_provider/")) return "provider";
  if (routeId.includes("/_facilities/")) return "facilities";
  if (routeId.includes("/_fulfillment/")) return "fulfillment";
  return null;
}
