"use client";

import { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { ProviderSidebar } from "./ProviderSidebar";
import { TopNavBar } from "./TopNavBar";
import { CommandPalette } from "@/features/dashboard/components/CommandPalette";
import { CommandPaletteProvider } from "@/contexts/CommandPaletteContext";
import { ProviderRightSidebar } from "@/features/provider/components/ProviderRightSidebar";

interface ProviderAppShellProps {
  children: ReactNode;
}

export function ProviderAppShell({ children }: ProviderAppShellProps) {
  const pathname = usePathname();
  const isSchedulePage = pathname?.startsWith("/provider/schedule");
  const isPatientsPage = pathname?.startsWith("/provider/patients");
  const shouldShowRightSidebar = !isSchedulePage && !isPatientsPage;

  return (
    <CommandPaletteProvider>
      <SidebarProvider>
        <div className="flex min-h-svh w-full">
          <ProviderSidebar />
          <SidebarInset>
            <TopNavBar />
            <div className="flex flex-1 min-w-0 overflow-hidden p-4">
              <main className="flex-1 min-w-0 overflow-y-auto">
                <div className="p-0">{children}</div>
              </main>
              {shouldShowRightSidebar && <ProviderRightSidebar />}
            </div>
          </SidebarInset>
        </div>
        <CommandPalette />
      </SidebarProvider>
    </CommandPaletteProvider>
  );
}
