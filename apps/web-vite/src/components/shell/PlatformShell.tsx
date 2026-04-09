import { Outlet } from "@tanstack/react-router";
import { SidebarProvider, SidebarInset } from "@khanect/ui";
import { PlatformSidebar } from "./PlatformSidebar";

export function PlatformShell() {
  return (
    <SidebarProvider defaultOpen={false}>
      <PlatformSidebar />
      <SidebarInset>
        <div className="flex flex-1 flex-col min-w-0 bg-background">
          <Outlet />
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
