import { Outlet, useRouterState } from "@tanstack/react-router";
import { Toaster } from "sonner";
import { cn } from "@khanect/ui/lib/utils";
import { SidebarProvider, SidebarInset } from "@khanect/ui/components/sidebar";
import { AdminSidebar } from "./AdminSidebar";
import { ProviderSidebar } from "./ProviderSidebar";
import { FacilitiesSidebar } from "./FacilitiesSidebar";
import { FulfillmentSidebar } from "./FulfillmentSidebar";
import { PlatformSidebar } from "./PlatformSidebar";

import { RightSidebarDrawer, RightSidebarDrawerProvider } from "./RightSidebarDrawer";
import { TopNav } from "./TopNav";
import { CommandPaletteProvider, CommandPalette } from "@/components/command-palette";
import { ShortcutsHelp } from "@/components/shortcuts";

import type { PersonaType } from "./sidebar-config";
import { useEffect, useState, type CSSProperties } from "react";

export type { PersonaType };

interface AppShellProps {
  persona: PersonaType;
}

/**
 * Shell mirrors official shadcn dashboard-01 (base-luma, inset):
 *
 *   SidebarProvider (bg-sidebar chrome)
 *     └── Sidebar variant="inset"
 *     └── SidebarInset (bg-background, m-2, rounded-2xl, shadow-sm)
 *           └── SiteHeader (border-b)
 *           └── @container/main
 *                 └── content (py-4 md:py-6, px-4 lg:px-6)
 *
 * Content canvas is pure --background; cards use --card on top of it.
 * Outer frame is --sidebar (warmer taupe) — that contrast is intentional.
 */
export function AppShell({ persona }: AppShellProps) {
  const SidebarComponent = {
    admin: AdminSidebar,
    provider: ProviderSidebar,
    facilities: FacilitiesSidebar,
    fulfillment: FulfillmentSidebar,
    platform: PlatformSidebar,
  }[persona];

  if (!SidebarComponent) {
    console.error("[shell] ERROR: No sidebar component found for persona:", persona);
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-center">
          <h2 className="text-lg font-semibold text-destructive">Configuration Error</h2>
          <p className="mt-2 text-base text-muted-foreground">Unknown persona: {persona}</p>
        </div>
      </div>
    );
  }

  const showRightDrawer = persona === "admin" || persona === "provider";
  const [shortcutsOpen, setShortcutsOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "?" && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const target = e.target as HTMLElement;
        if (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)
          return;
        e.preventDefault();
        setShortcutsOpen((open) => !open);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const pathname = useRouterState().location.pathname;
  const isScheduleRoute =
    pathname.startsWith("/schedule") || pathname.startsWith("/provider/schedule");
  const isFillHeightRoute =
    pathname === "/dashboard" ||
    pathname === "/tasks" ||
    isScheduleRoute ||
    pathname.endsWith("/facilities/map");

  return (
    <CommandPaletteProvider>
      <SidebarProvider
        defaultOpen={true}
        // Always inset in this app → lock outer chrome to --sidebar (official has-data inset rule).
        className="h-svh max-h-svh overflow-hidden bg-sidebar"
        style={
          {
            "--sidebar-width": "calc(var(--spacing) * 72)",
            "--header-height": "calc(var(--spacing) * 12)",
          } as CSSProperties
        }
      >
        <RightSidebarDrawerProvider>
          <SidebarComponent />
          <SidebarInset className="min-h-0 min-w-0 overflow-hidden">
            <TopNav showRightDrawer={showRightDrawer} />

            {/* Official: flex-1 column under header; optional right tool panel is app-specific. */}
            <div className="flex min-h-0 flex-1 overflow-hidden">
              <div
                className={cn(
                  "@container/main flex min-h-0 min-w-0 flex-1 flex-col",
                  isFillHeightRoute ? "overflow-hidden" : "overflow-y-auto",
                )}
              >
                {/* Official page stack: vertical padding on the scroll column, horizontal on content. */}
                <div
                  className={cn(
                    "flex flex-1 flex-col gap-4 py-4 md:gap-6 md:py-6",
                    isFillHeightRoute && "min-h-0 overflow-hidden",
                  )}
                >
                  <div
                    className={cn(
                      "flex flex-1 flex-col gap-4 px-4 md:gap-6 lg:px-6",
                      isFillHeightRoute && "min-h-0",
                    )}
                  >
                    <Outlet />
                  </div>
                </div>
              </div>

              {showRightDrawer && <RightSidebarDrawer />}
            </div>
          </SidebarInset>

          <ShortcutsHelp open={shortcutsOpen} onOpenChange={setShortcutsOpen} />
          <CommandPalette />
          <Toaster position="bottom-right" richColors closeButton />
        </RightSidebarDrawerProvider>
      </SidebarProvider>
    </CommandPaletteProvider>
  );
}
