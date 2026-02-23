"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { useTheme } from "next-themes"
import {
  CalendarIcon,
  CreditCardIcon,
  LayoutDashboardIcon,
  SettingsIcon,
  UserIcon,
  UsersIcon,
  MoonIcon,
  SunIcon,
  LaptopIcon,
  Package,
  ClipboardList,
  AlertTriangle
} from "lucide-react"

import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command"
import { useCommandPalette } from "@/contexts/CommandPaletteContext"

export function CommandPalette() {
  const { open, setOpen } = useCommandPalette()
  const router = useRouter()
  const { setTheme } = useTheme()

  React.useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setOpen(!open)
      }
    }

    document.addEventListener("keydown", down)
    return () => document.removeEventListener("keydown", down)
  }, [open, setOpen])

  const runCommand = React.useCallback((command: () => unknown) => {
    setOpen(false)
    command()
  }, [setOpen])

  return (
    <div className="fixed bottom-4 right-4 z-50 md:hidden">
       {/* Mobile trigger can be added here if needed, but keeping hidden for now to rely on keyboard shortcut */}
      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput placeholder="Type a command or search..." />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>
          <CommandGroup heading="Suggestions">
            <CommandItem onSelect={() => runCommand(() => router.push("/"))}>
              <LayoutDashboardIcon className="mr-2 h-4 w-4" />
              <span>Dashboard</span>
            </CommandItem>
            <CommandItem onSelect={() => runCommand(() => router.push("/patients"))}>
              <UsersIcon className="mr-2 h-4 w-4" />
              <span>Patients</span>
            </CommandItem>
            <CommandItem onSelect={() => runCommand(() => router.push("/schedule"))}>
              <CalendarIcon className="mr-2 h-4 w-4" />
              <span>Schedule</span>
            </CommandItem>
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Settings">
            <CommandItem onSelect={() => runCommand(() => router.push("/profile"))}>
              <UserIcon className="mr-2 h-4 w-4" />
              <span>Profile</span>
              <CommandShortcut>⌘P</CommandShortcut>
            </CommandItem>
            <CommandItem onSelect={() => runCommand(() => router.push("/billing"))}>
              <CreditCardIcon className="mr-2 h-4 w-4" />
              <span>Billing</span>
              <CommandShortcut>⌘B</CommandShortcut>
            </CommandItem>
            <CommandItem onSelect={() => runCommand(() => router.push("/settings"))}>
              <SettingsIcon className="mr-2 h-4 w-4" />
              <span>Settings</span>
              <CommandShortcut>⌘S</CommandShortcut>
            </CommandItem>
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Fulfillment & Service">
            <CommandItem onSelect={() => runCommand(() => router.push('/fulfillment'))}>
              <LayoutDashboardIcon className="mr-2 h-4 w-4" />
              <span>Fulfillment Board</span>
            </CommandItem>
            <CommandItem onSelect={() => runCommand(() => router.push('/queue'))}>
              <ClipboardList className="mr-2 h-4 w-4" />
              <span>Service Queue</span>
            </CommandItem>
            <CommandItem onSelect={() => runCommand(() => router.push('/inventory'))}>
              <Package className="mr-2 h-4 w-4" />
              <span>Inventory Management</span>
            </CommandItem>
             <CommandItem onSelect={() => runCommand(() => router.push('/alerts'))}>
              <AlertTriangle className="mr-2 h-4 w-4" />
              <span>Alerts</span>
            </CommandItem>
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Theme">
            <CommandItem onSelect={() => runCommand(() => setTheme("light"))}>
              <SunIcon className="mr-2 h-4 w-4" />
              <span>Light</span>
            </CommandItem>
            <CommandItem onSelect={() => runCommand(() => setTheme("dark"))}>
              <MoonIcon className="mr-2 h-4 w-4" />
              <span>Dark</span>
            </CommandItem>
            <CommandItem onSelect={() => runCommand(() => setTheme("system"))}>
              <LaptopIcon className="mr-2 h-4 w-4" />
              <span>System</span>
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </div>
  )
}
