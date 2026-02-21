"use client";

import { ReactNode } from "react";
import { ProviderSidebar } from "./ProviderSidebar";
import { TopNavBar } from "./TopNavBar";
import { CommandPalette } from "@/features/dashboard/components/CommandPalette";
import { CommandPaletteProvider } from "@/contexts/CommandPaletteContext";

interface ProviderAppShellProps {
  children: ReactNode;
}

export function ProviderAppShell({ children }: ProviderAppShellProps) {
  return (
    <CommandPaletteProvider>
      <div className="flex flex-col h-screen bg-background overflow-hidden">
        <TopNavBar />
        <div className="flex flex-1 min-h-0 overflow-hidden">
          <ProviderSidebar />
          <main className="flex-1 min-w-0 overflow-y-auto">
            <div className="p-6">
              {children}
            </div>
          </main>
        </div>
        <CommandPalette />
      </div>
    </CommandPaletteProvider>
  );
}
