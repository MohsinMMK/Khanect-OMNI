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
import { useEffect, useState } from "react";

export type { PersonaType };

interface AppShellProps {
  persona: PersonaType;
}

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
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="text-center">
          <h2 className="text-lg font-semibold text-destructive">Configuration Error</h2>
          <p className="text-base text-muted-foreground mt-2">Unknown persona: {persona}</p>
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
      <SidebarProvider defaultOpen={true} className="h-svh max-h-svh overflow-hidden bg-sidebar">
        <RightSidebarDrawerProvider>
          <SidebarComponent />
          <SidebarInset className="min-h-0 min-w-0 basis-0 md:my-2 md:mr-2 md:ml-0 md:z-20 md:rounded-4xl md:overflow-hidden app-main-canvas-shadow">
            <div className="flex min-h-0 flex-1 flex-col min-w-0">
              <TopNav showRightDrawer={showRightDrawer} />
              <div className="flex min-h-0 flex-1 min-w-0 overflow-hidden">
                <section
                  className={cn(
                    "flex min-w-0 flex-1 flex-col min-h-0",
                    isFillHeightRoute ? "overflow-hidden" : "h-full overflow-y-auto",
                  )}
                >
                  <div
                    className={cn(
                      "w-full p-4",
                      isFillHeightRoute && "flex min-h-0 flex-1 flex-col",
                    )}
                  >
                    <Outlet />
                  </div>
                </section>
                {showRightDrawer && <RightSidebarDrawer />}
              </div>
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
