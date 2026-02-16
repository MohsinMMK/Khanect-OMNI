
"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  Calendar,
  Settings,
  LogOut,
  Package,
  ClipboardList,
  LayoutDashboard,
  AlertTriangle
} from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { useSignOut } from "@/features/auth/hooks/useSignOut"
import { cn } from "@/lib/utils"

export function FulfillmentSidebar() {
  const pathname = usePathname()
  const { signOut, isSigningOut } = useSignOut()

  const navItems = [
    {
      title: "Board",
      href: "/fulfillment",
      icon: LayoutDashboard,
      activePattern: /^\/fulfillment$/,
    },
    {
      title: "Queue",
      href: "/queue",
      icon: ClipboardList,
      activePattern: /^\/queue/,
    },
    {
      title: "Inventory",
      href: "/inventory",
      icon: Package,
      activePattern: /^\/inventory/,
    },
    {
      title: "Alerts",
      href: "/alerts",
      icon: AlertTriangle,
      activePattern: /^\/alerts/,
      variant: "warning",
    },
    {
      title: "Schedule",
      href: "/fulfillment/schedule",
      icon: Calendar,
      activePattern: /^\/fulfillment\/schedule/,
    },
  ]

  return (
    <div className="fixed left-0 top-0 z-30 flex h-screen w-[208px] flex-col justify-between border-r border-sidebar-border bg-sidebar text-sidebar-foreground">
      <div className="flex flex-col gap-2 p-3">
        {/* Logo/Header */}
        <div className="flex h-12 items-center px-2 font-bold tracking-tight text-sidebar-foreground/90">
          <span className="text-lg">Khanect</span>
          <span className="ml-1 rounded bg-sidebar-foreground/20 px-1.5 py-0.5 text-xs text-sidebar-foreground">Full</span>
        </div>

        <Separator className="bg-sidebar-border" />

        {/* Navigation */}
        <nav className="flex flex-col gap-1 py-2">
          {navItems.map((item) => {
            const isActive = item.activePattern.test(pathname)
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "group flex h-9 items-center gap-3 rounded-md px-3 text-sm font-medium transition-colors hover:bg-sidebar-accent",
                  isActive ? "bg-sidebar-accent text-sidebar-foreground" : "text-sidebar-foreground/70 hover:text-sidebar-foreground",
                  item.variant === "warning" && "text-destructive hover:text-destructive hover:bg-destructive/10"
                )}
              >
                <item.icon className="h-4 w-4" />
                {item.title}
              </Link>
            )
          })}
        </nav>
      </div>

      <div className="flex flex-col gap-2 p-3">
        <nav className="flex flex-col gap-1">
          <Link
            href="/fulfillment/settings"
            className={cn(
              "flex h-9 items-center gap-3 rounded-md px-3 text-sm font-medium transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground",
              /^\/fulfillment\/settings/.test(pathname) ? "bg-sidebar-accent text-sidebar-foreground" : "text-sidebar-foreground/70"
            )}
          >
            <Settings className="h-4 w-4" />
            Settings
          </Link>
        </nav>
        
        <Separator className="bg-sidebar-border" />

        {/* User Profile */}
        <div className="flex items-center gap-3 rounded-md p-2 transition-colors hover:bg-sidebar-accent">
          <Avatar className="h-8 w-8 rounded-full border border-sidebar-border">
            <AvatarImage src="/avatars/03.png" alt="User" />
            <AvatarFallback className="bg-sidebar-accent text-xs text-sidebar-foreground">PL</AvatarFallback>
          </Avatar>
          <div className="flex flex-1 flex-col overflow-hidden">
            <span className="truncate text-xs font-medium text-sidebar-foreground">Pharma Lab</span>
            <span className="truncate text-[10px] text-sidebar-foreground/50">Fulfillment</span>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6 text-sidebar-foreground/50 hover:bg-transparent hover:text-sidebar-foreground"
            onClick={() => void signOut()}
            disabled={isSigningOut}
            aria-label="Sign out"
          >
            <LogOut className="h-3 w-3" />
          </Button>
        </div>
      </div>
    </div>
  )
}
