import { Outlet, useRouterState } from "@tanstack/react-router";
import { cn } from "@khanect/ui";
import { AdminSidebar } from "./AdminSidebar";
import { ProviderSidebar } from "./ProviderSidebar";
import { FacilitiesSidebar } from "./FacilitiesSidebar";
import { FulfillmentSidebar } from "./FulfillmentSidebar";
import { TopNavBar } from "./TopNavBar";
import { RightSidebarDrawer, RightSidebarDrawerProvider } from "./RightSidebarDrawer";

export type PersonaType = "admin" | "provider" | "facilities" | "fulfillment";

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

  const showRightDrawer = persona === "admin" || persona === "provider";

  // Detect schedule routes using pathname
  const routerState = useRouterState();
  const pathname = routerState.location.pathname;
  const isScheduleRoute =
    pathname.startsWith("/schedule") || pathname.startsWith("/provider/schedule");

  return (
    <RightSidebarDrawerProvider>
      <div className="flex min-h-svh w-full">
        <SidebarComponent />
        <div className="flex-1 flex flex-col min-w-0">
          <TopNavBar persona={persona} />
          <div className="flex flex-1 min-w-0 overflow-hidden p-4 pr-16">
            <main
              className={cn(
                "flex-1 min-w-0",
                isScheduleRoute ? "overflow-hidden" : "overflow-y-auto",
              )}
            >
              <div className="p-0">
                <Outlet />
              </div>
            </main>
            {showRightDrawer && <RightSidebarDrawer persona={persona} />}
          </div>
        </div>
      </div>
      {/* Toaster would go here */}
    </RightSidebarDrawerProvider>
  );
}
