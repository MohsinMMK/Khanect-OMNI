
"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  Calendar,
  CreditCard,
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
import { cn } from "@/lib/utils"

export function FulfillmentSidebar() {
  const pathname = usePathname()

  const navItems = [
    {
      title: "Board",
      href: "/fulfillment",
      icon: LayoutDashboard,
      activePattern: /^\/fulfillment$/,
    },
    {
      title: "Queue",
      href: "/fulfillment/queue",
      icon: ClipboardList,
      activePattern: /^\/fulfillment\/queue/,
    },
    {
      title: "Inventory",
      href: "/fulfillment/inventory",
      icon: Package,
      activePattern: /^\/fulfillment\/inventory/,
    },
    {
      title: "Alerts",
      href: "/fulfillment/alerts",
      icon: AlertTriangle,
      activePattern: /^\/fulfillment\/alerts/,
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
    <div className="flex h-screen w-[208px] flex-col justify-between border-r bg-sidebar text-white fixed left-0 top-0 z-30">
      <div className="flex flex-col gap-2 p-3">
        {/* Logo/Header */}
        <div className="flex h-12 items-center px-2 font-bold tracking-tight text-white/90">
          <span className="text-lg">Khanect</span>
          <span className="ml-1 rounded bg-white/20 px-1.5 py-0.5 text-xs text-white">Full</span>
        </div>

        <Separator className="bg-white/10" />

        {/* Navigation */}
        <nav className="flex flex-col gap-1 py-2">
          {navItems.map((item) => {
            const isActive = item.activePattern.test(pathname)
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "group flex h-9 items-center gap-3 rounded-md px-3 text-sm font-medium transition-colors hover:bg-white/10",
                  isActive ? "bg-accent-sage/20 text-accent-sage" : "text-white/70 hover:text-white",
                  item.variant === "warning" && "text-accent-yellow hover:text-accent-yellow hover:bg-accent-yellow/10"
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
              "flex h-9 items-center gap-3 rounded-md px-3 text-sm font-medium transition-colors hover:bg-white/10 hover:text-white",
              /^\/fulfillment\/settings/.test(pathname) ? "bg-accent-sage/20 text-accent-sage" : "text-white/70"
            )}
          >
            <Settings className="h-4 w-4" />
            Settings
          </Link>
        </nav>
        
        <Separator className="bg-white/10" />

        {/* User Profile */}
        <div className="flex items-center gap-3 rounded-md p-2 transition-colors hover:bg-white/10">
          <Avatar className="h-8 w-8 rounded-full border border-white/20">
            <AvatarImage src="/avatars/03.png" alt="User" />
            <AvatarFallback className="bg-white/10 text-xs text-white">PL</AvatarFallback>
          </Avatar>
          <div className="flex flex-1 flex-col overflow-hidden">
            <span className="truncate text-xs font-medium text-white">Pharma Lab</span>
            <span className="truncate text-[10px] text-white/50">Fulfillment</span>
          </div>
          <Button variant="ghost" size="icon" className="h-6 w-6 text-white/50 hover:bg-transparent hover:text-white">
            <LogOut className="h-3 w-3" />
          </Button>
        </div>
      </div>
    </div>
  )
}
