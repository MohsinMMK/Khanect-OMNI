import { Outlet, useRouterState } from "@tanstack/react-router";
import { Toaster } from "sonner";
import { cn } from "@khanect/ui/lib/utils";
import { SidebarProvider, SidebarInset } from "@khanect/ui/components/sidebar";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@khanect/ui";
import { AdminSidebar } from "./AdminSidebar";
import { ProviderSidebar } from "./ProviderSidebar";
import { FacilitiesSidebar } from "./FacilitiesSidebar";
import { FulfillmentSidebar } from "./FulfillmentSidebar";
import { PlatformSidebar } from "./PlatformSidebar";

import { RightSidebarDrawer, RightSidebarDrawerProvider } from "./RightSidebarDrawer";
import { TopNav } from "./TopNav";
import {
  CommandPaletteProvider,
  CommandPalette,
} from "@/components/command-palette";

import type { PersonaType } from "./sidebar-config";
import { useEffect, useState } from "react";

export type { PersonaType };

interface AppShellProps {
  persona: PersonaType;
}

const GLOBAL_SHORTCUTS: Array<[string, string]> = [
  ["⌘K", "Open command palette"],
  ["?", "Show keyboard shortcuts"],
  ["/", "Focus search"],
  ["Esc", "Close modal / drawer"],
  ["g p", "Go to Patients"],
  ["g s", "Go to Staff"],
  ["g b", "Go to Billing"],
  ["g d", "Go to Dashboard"],
  ["g c", "Go to Schedule"],
];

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
        if (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable) return;
        e.preventDefault();
        setShortcutsOpen((open) => !open);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Detect schedule routes using pathname
  const pathname = useRouterState().location.pathname;
  const isScheduleRoute =
    pathname.startsWith("/schedule") || pathname.startsWith("/provider/schedule");

  return (
    <CommandPaletteProvider>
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
        <Dialog open={shortcutsOpen} onOpenChange={setShortcutsOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Keyboard shortcuts</DialogTitle>
            </DialogHeader>
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
              {GLOBAL_SHORTCUTS.map(([key, desc]) => (
                <div key={key} className="contents">
                  <dt>
                    <kbd className="rounded border bg-muted px-1.5 py-0.5 text-xs font-mono">{key}</kbd>
                  </dt>
                  <dd className="text-muted-foreground">{desc}</dd>
                </div>
              ))}
            </dl>
          </DialogContent>
        </Dialog>
        <CommandPalette />
        <Toaster position="bottom-right" richColors closeButton />
      </RightSidebarDrawerProvider>
      </SidebarProvider>
    </CommandPaletteProvider>
  );
}


