"use client"

import React from "react"
import { usePathname } from "next/navigation"
import Link from "next/link"
import { cn } from "@/lib/utils"

interface AnalyticsLayoutProps {
  children: React.ReactNode
}

export function AnalyticsLayout({ children }: AnalyticsLayoutProps) {
  const pathname = usePathname()
  
  const tabs = [
    { name: "Overview", href: "/analytics" },
    { name: "Occupancy", href: "/analytics/occupancy" },
    { name: "Financial", href: "/analytics/financial" },
    { name: "Operational", href: "/analytics/operational" },
  ]

  return (
    <div className="flex flex-col gap-6">
      <div className="sticky top-0 z-10 border-b border-border bg-background pt-2 pb-0">
         <nav className="flex gap-6 px-1" aria-label="Tabs">
            {tabs.map((tab) => {
               const isActive = pathname === tab.href
               return (
                <Link
                  key={tab.name}
                  href={tab.href}
                  className={cn(
                    "whitespace-nowrap border-b-2 py-3 px-1 text-sm font-medium transition-colors",
                    isActive
                      ? "border-primary text-foreground"
                      : "border-transparent text-muted-foreground hover:border-border hover:text-foreground"
                  )}
                  aria-current={isActive ? 'page' : undefined}
                >
                  {tab.name}
                </Link>
               )
            })}
         </nav>
      </div>

      <div className="min-h-[600px] animate-in fade-in slide-in-from-bottom-4 duration-500">
        {children}
      </div>
    </div>
  )
}
