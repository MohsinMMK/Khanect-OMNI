"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { useTheme } from "next-themes"
import {
  AlertTriangle,
  BarChart3Icon,
  CalendarIcon,
  ClipboardList,
  CreditCardIcon,
  FileTextIcon,
  LaptopIcon,
  LayoutDashboardIcon,
  MoonIcon,
  Package,
  SettingsIcon,
  SunIcon,
  UserIcon,
  UsersIcon,
} from "@/components/icons/phosphor"

import {
  Command,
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
  const [mounted, setMounted] = React.useState(false)

  React.useEffect(() => {
    setMounted(true)
  }, [])

  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault()
        setOpen(!open)
      }
    }

    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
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
            shortcut: "âŒ˜D",
            onSelect: () => runCommand(() => router.push("/dashboard")),
          },
          {
            id: "patients",
            label: "Patients",
            icon: <UsersIcon className="mr-2 h-4 w-4" />,
            shortcut: "âŒ˜P",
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
            shortcut: "âŒ˜B",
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
            shortcut: "âŒ˜S",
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

  // Prevent hydration mismatch - only render dialog on client
  if (!mounted) {
    return null
  }

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <Command>
        <CommandInput placeholder="Type a command or search..." />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>
          {groupedItems.map((group, index) => (
            <React.Fragment key={group.value}>
              <CommandGroup heading={group.label}>
                {group.items.map((item) => (
                  <CommandItem
                    key={item.id}
                    value={item.id}
                    onSelect={item.onSelect}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                    {item.shortcut ? (
                      <CommandShortcut>{item.shortcut}</CommandShortcut>
                    ) : null}
                  </CommandItem>
                ))}
              </CommandGroup>
              {index < groupedItems.length - 1 ? <CommandSeparator /> : null}
            </React.Fragment>
          ))}
        </CommandList>
        <div className="flex items-center justify-between border-t px-3 py-2 text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <kbd className="inline-flex h-5 items-center rounded border px-1.5 font-medium text-[10px]">
              â†‘
            </kbd>
            <kbd className="inline-flex h-5 items-center rounded border px-1.5 font-medium text-[10px]">
              â†“
            </kbd>
            <span>to navigate</span>
          </div>
          <div className="flex items-center gap-2">
            <kbd className="inline-flex h-5 items-center rounded border px-1.5 font-medium text-[10px]">
              â†µ
            </kbd>
            <span>to select</span>
          </div>
        </div>
      </Command>
    </CommandDialog>
  )
}
