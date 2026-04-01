import { Outlet } from "@tanstack/react-router";
import { PlatformSidebar } from "./PlatformSidebar";

export function PlatformShell() {
  return (
    <div className="flex min-h-svh w-full">
      <PlatformSidebar />
      <div className="flex-1 flex flex-col min-w-0 bg-background">
        <Outlet />
      </div>
    </div>
  );
}
