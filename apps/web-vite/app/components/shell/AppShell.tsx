import { Outlet, useRouterState } from "@tanstack/react-router";
import { cn } from "@khanect/ui/lib/utils";
import { SidebarProvider, SidebarInset } from "@khanect/ui/components/sidebar";
import { AdminSidebar } from "./AdminSidebar";
import { ProviderSidebar } from "./ProviderSidebar";
import { FacilitiesSidebar } from "./FacilitiesSidebar";
import { FulfillmentSidebar } from "./FulfillmentSidebar";
import { PlatformSidebar } from "./PlatformSidebar";

import { RightSidebarDrawer, RightSidebarDrawerProvider } from "./RightSidebarDrawer";
import { TopNav } from "./TopNav";

import type { PersonaType } from "./sidebar-config";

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

  // Detect schedule routes using pathname
  const pathname = useRouterState().location.pathname;
  const isScheduleRoute =
    pathname.startsWith("/schedule") || pathname.startsWith("/provider/schedule");

  return (
    <SidebarProvider defaultOpen={true}>
      <RightSidebarDrawerProvider>
        <SidebarComponent />
        <SidebarInset>
          <div className="flex flex-1 flex-col min-w-0">
            <TopNav showRightDrawer={showRightDrawer} />
            <div className="flex flex-1 min-w-0 overflow-hidden">
              <section
                className={cn(
                  "flex-1 min-w-0 h-full min-h-0",
                  isScheduleRoute ? "overflow-hidden" : "overflow-y-auto",
                )}
              >
                <div className="h-full min-h-0 p-4">
                  <Outlet />
                </div>
              </section>
              {showRightDrawer && <RightSidebarDrawer />}
            </div>
          </div>
        </SidebarInset>
        {/* Toaster would go here */}
      </RightSidebarDrawerProvider>
    </SidebarProvider>
  );
}


