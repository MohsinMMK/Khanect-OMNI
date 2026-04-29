import { Outlet, useRouterState } from "@tanstack/react-router";
import { cn } from "@khanect/ui/lib/utils";
import { SidebarProvider, SidebarInset, useSidebar } from "@khanect/ui/components/sidebar";
import { List } from "@/components/icons/phosphor";
import { AdminSidebar } from "./AdminSidebar";
import { ProviderSidebar } from "./ProviderSidebar";
import { FacilitiesSidebar } from "./FacilitiesSidebar";
import { FulfillmentSidebar } from "./FulfillmentSidebar";

import { RightSidebarDrawer, RightSidebarDrawerProvider } from "./RightSidebarDrawer";

import type { PersonaType } from "./sidebar-config";

export type { PersonaType };

function MobileHeader() {
  const { toggleSidebar } = useSidebar();

  // Only render on mobile; still mount so hydration matches
  return (
    <div className="flex md:hidden items-center gap-3 px-4 py-3 border-b bg-background/80 backdrop-blur-sm sticky top-0 z-30">
      <button
        type="button"
        onClick={toggleSidebar}
        className="inline-flex items-center justify-center rounded-md p-2 text-foreground hover:bg-accent transition-colors"
        aria-label="Open menu"
      >
        <List className="h-5 w-5" />
      </button>
      <span className="font-semibold text-sm">Khanect</span>
    </div>
  );
}

interface AppShellProps {
  persona: PersonaType;
}

export function AppShell({ persona }: AppShellProps) {
  const SidebarComponent = {
    admin: AdminSidebar,
    provider: ProviderSidebar,
    facilities: FacilitiesSidebar,
    fulfillment: FulfillmentSidebar,
  }[persona];

  if (!SidebarComponent) {
    console.error("[shell] ERROR: No sidebar component found for persona:", persona);
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="text-center">
          <h2 className="text-lg font-semibold text-destructive">Configuration Error</h2>
          <p className="text-sm text-muted-foreground mt-2">Unknown persona: {persona}</p>
        </div>
      </div>
    );
  }

  const showRightDrawer = persona === "admin" || persona === "provider";

  // Detect schedule routes using pathname
  const routerState = useRouterState();
  const pathname = routerState.location.pathname;
  const isScheduleRoute =
    pathname.startsWith("/schedule") || pathname.startsWith("/provider/schedule");

  return (
    <SidebarProvider defaultOpen={true} style={{ "--sidebar-width-icon": "2.5rem" }}>
      <RightSidebarDrawerProvider>
        <SidebarComponent />
        <SidebarInset>
          <div className="flex flex-1 flex-col min-w-0">
            {/* Mobile header — visible only below md breakpoint */}
            <MobileHeader />
            <div className="flex flex-1 min-w-0 overflow-hidden">
              <main
                className={cn(
                  "flex-1 min-w-0 h-full min-h-0",
                  isScheduleRoute ? "overflow-hidden" : "overflow-y-auto",
                )}
              >
                <div className="h-full min-h-0 p-4">
                  <Outlet />
                </div>
              </main>
              {showRightDrawer && (
                <>
                  {/* Reserve layout space for the fixed right rail so content is never overlapped */}
                  <div className="w-12 shrink-0" aria-hidden="true" />
                  <RightSidebarDrawer />
                </>
              )}
            </div>
          </div>
        </SidebarInset>
        {/* Toaster would go here */}
      </RightSidebarDrawerProvider>
    </SidebarProvider>
  );
}


