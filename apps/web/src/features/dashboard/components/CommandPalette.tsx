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
  AlertTriangle,
  FileTextIcon,
  BarChart3Icon,
} from "@/components/icons/phosphor"

import {
  Command,
  CommandCollection,
  CommandDialog,
  CommandDialogPopup,
  CommandEmpty,
  CommandFooter,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandList,
  CommandPanel,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command"
import { useCommandPalette } from "@/contexts/CommandPaletteContext"

interface CommandItemData {
  id: string
  label: string
  icon: React.ReactNode
  shortcut?: string
  onSelect: () => void
}

interface CommandGroupData {
  value: string
  label: string
  items: CommandItemData[]
}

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

  const runCommand = React.useCallback(
    (command: () => unknown) => {
      setOpen(false)
      command()
    },
    [setOpen]
  )

  const groupedItems: CommandGroupData[] = React.useMemo(
    () => [
      {
        value: "navigation",
        label: "Navigation",
        items: [
          {
            id: "dashboard",
            label: "Dashboard",
            icon: <LayoutDashboardIcon className="mr-2 h-4 w-4" />,
            shortcut: "⌘D",
            onSelect: () => runCommand(() => router.push("/dashboard")),
          },
          {
            id: "patients",
            label: "Patients",
            icon: <UsersIcon className="mr-2 h-4 w-4" />,
            shortcut: "⌘P",
            onSelect: () => runCommand(() => router.push("/patients")),
          },
          {
            id: "schedule",
            label: "Schedule",
            icon: <CalendarIcon className="mr-2 h-4 w-4" />,
            onSelect: () => runCommand(() => router.push("/schedule")),
          },
          {
            id: "documents",
            label: "Documents",
            icon: <FileTextIcon className="mr-2 h-4 w-4" />,
            onSelect: () => runCommand(() => router.push("/documents")),
          },
          {
            id: "statistics",
            label: "Statistics",
            icon: <BarChart3Icon className="mr-2 h-4 w-4" />,
            onSelect: () => runCommand(() => router.push("/statistics")),
          },
          {
            id: "billing",
            label: "Billing",
            icon: <CreditCardIcon className="mr-2 h-4 w-4" />,
            shortcut: "⌘B",
            onSelect: () => runCommand(() => router.push("/billing")),
          },
        ],
      },
      {
        value: "fulfillment",
        label: "Fulfillment & Service",
        items: [
          {
            id: "fulfillment",
            label: "Fulfillment Board",
            icon: <LayoutDashboardIcon className="mr-2 h-4 w-4" />,
            onSelect: () => runCommand(() => router.push("/fulfillment")),
          },
          {
            id: "queue",
            label: "Service Queue",
            icon: <ClipboardList className="mr-2 h-4 w-4" />,
            onSelect: () => runCommand(() => router.push("/queue")),
          },
          {
            id: "inventory",
            label: "Inventory Management",
            icon: <Package className="mr-2 h-4 w-4" />,
            onSelect: () => runCommand(() => router.push("/inventory")),
          },
          {
            id: "alerts",
            label: "Alerts",
            icon: <AlertTriangle className="mr-2 h-4 w-4" />,
            onSelect: () => runCommand(() => router.push("/alerts")),
          },
        ],
      },
      {
        value: "settings",
        label: "Settings",
        items: [
          {
            id: "profile",
            label: "Profile",
            icon: <UserIcon className="mr-2 h-4 w-4" />,
            onSelect: () => runCommand(() => router.push("/settings")),
          },
          {
            id: "settings",
            label: "Settings",
            icon: <SettingsIcon className="mr-2 h-4 w-4" />,
            shortcut: "⌘S",
            onSelect: () => runCommand(() => router.push("/settings")),
          },
        ],
      },
      {
        value: "theme",
        label: "Theme",
        items: [
          {
            id: "light",
            label: "Light",
            icon: <SunIcon className="mr-2 h-4 w-4" />,
            onSelect: () => runCommand(() => setTheme("light")),
          },
          {
            id: "dark",
            label: "Dark",
            icon: <MoonIcon className="mr-2 h-4 w-4" />,
            onSelect: () => runCommand(() => setTheme("dark")),
          },
          {
            id: "system",
            label: "System",
            icon: <LaptopIcon className="mr-2 h-4 w-4" />,
            onSelect: () => runCommand(() => setTheme("system")),
          },
        ],
      },
    ],
    [router, setTheme, runCommand]
  )

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandDialogPopup>
        <Command items={groupedItems}>
          <CommandInput placeholder="Type a command or search..." />
          <CommandPanel>
            <CommandEmpty>No results found.</CommandEmpty>
            <CommandList>
              {(group: CommandGroupData, index: number) => (
                <React.Fragment key={group.value}>
                  <CommandGroup items={group.items}>
                    <CommandGroupLabel>{group.label}</CommandGroupLabel>
                    <CommandCollection>
                      {(item: CommandItemData) => (
                        <CommandItem
                          key={item.id}
                          value={item.id}
                          onClick={item.onSelect}
                        >
                          {item.icon}
                          <span>{item.label}</span>
                          {item.shortcut && (
                            <CommandShortcut>{item.shortcut}</CommandShortcut>
                          )}
                        </CommandItem>
                      )}
                    </CommandCollection>
                  </CommandGroup>
                  {index < groupedItems.length - 1 && <CommandSeparator />}
                </React.Fragment>
              )}
            </CommandList>
          </CommandPanel>
          <CommandFooter>
            <div className="flex items-center gap-2">
              <kbd className="inline-flex h-5 items-center rounded border px-1.5 font-medium text-[10px]">
                ↑
              </kbd>
              <kbd className="inline-flex h-5 items-center rounded border px-1.5 font-medium text-[10px]">
                ↓
              </kbd>
              <span>to navigate</span>
            </div>
            <div className="flex items-center gap-2">
              <kbd className="inline-flex h-5 items-center rounded border px-1.5 font-medium text-[10px]">
                ↵
              </kbd>
              <span>to select</span>
            </div>
          </CommandFooter>
        </Command>
      </CommandDialogPopup>
    </CommandDialog>
  )
}
