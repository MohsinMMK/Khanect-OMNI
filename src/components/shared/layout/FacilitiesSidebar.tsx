"use client"

import * as React from "react"
import {
  ClipboardList,
  Clock,
  Bell,
  LogOut,
  Settings,
  MapPin,
  CheckCircle2,
  AlertTriangle
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useSignOut } from "@/features/auth/hooks/useSignOut"

interface FacilitiesSidebarProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string
}

export function FacilitiesSidebar({ className, ...props }: FacilitiesSidebarProps) {
  const pathname = usePathname()
  const { signOut, isSigningOut } = useSignOut()

  const navItems = [
    {
      title: "My Jobs",
      href: "/facilities",
      icon: ClipboardList,
      variant: "default",
    },
    {
      title: "Location Map",
      href: "/facilities/map",
      icon: MapPin,
      variant: "ghost",
    },
    {
      title: "History",
      href: "/facilities/history",
      icon: Clock,
      variant: "ghost",
    },
    {
      title: "Alerts",
      href: "/facilities/alerts",
      icon: Bell,
      variant: "ghost",
      badge: "2",
    },
  ]

  return (
    <div className={cn("pb-12 min-h-screen bg-sidebar text-sidebar-foreground w-[240px] flex flex-col", className)} {...props}>
      <div className="space-y-4 py-4 flex-1">
        <div className="px-4 py-2 flex items-center gap-3">
           <div className="h-10 w-10 rounded-lg bg-sidebar-accent flex items-center justify-center">
              <CheckCircle2 className="h-6 w-6 text-accent" />
           </div>
           <div>
            <h2 className="text-lg font-bold tracking-tight text-accent">Taskmaster</h2>
            <p className="text-xs text-sidebar-foreground/60">Facilities & Ops</p>
           </div>
        </div>
        <Separator className="bg-sidebar-border" />
        <div className="px-3 py-2">
          <div className="space-y-1">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href}>
                <Button
                  variant={pathname === item.href ? "secondary" : "ghost"}
                  className={cn(
                    "w-full justify-start text-base h-12 mb-1",
                    pathname === item.href 
                      ? "bg-sidebar-accent text-sidebar-foreground hover:bg-sidebar-accent/90" 
                      : "text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent"
                  )}
                >
                  <item.icon className="mr-3 h-5 w-5" />
                  {item.title}
                  {item.badge && (
                    <span className="ml-auto flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-destructive text-destructive-foreground text-xs font-bold">
                      {item.badge}
                    </span>
                  )}
                </Button>
              </Link>
            ))}
          </div>
        </div>
      </div>
      
      <div className="px-3 py-4 mt-auto space-y-4">
        <div className="px-0 pb-2">
          <Link href="/facilities/settings">
            <Button
              variant={pathname === "/facilities/settings" ? "secondary" : "ghost"}
              className={cn(
                "w-full justify-start text-base h-12",
                pathname === "/facilities/settings"
                  ? "bg-sidebar-accent text-sidebar-foreground hover:bg-sidebar-accent/90"
                  : "text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent"
              )}
            >
              <Settings className="mr-3 h-5 w-5" />
              Settings
            </Button>
          </Link>
        </div>

        <div className="bg-sidebar-accent/50 rounded-xl p-4 border border-sidebar-border">
             <div className="flex items-center gap-3 mb-2">
                <AlertTriangle className="h-5 w-5 text-accent"/>
                <span className="font-semibold text-accent">Staff Notice</span>
             </div>
             <p className="text-xs text-sidebar-foreground/80 leading-relaxed">
                Spill kit required for 3rd floor ICU hallway.
             </p>
        </div>

        <Separator className="bg-sidebar-border" />
        
        <div className="flex items-center gap-3 px-2">
          <Avatar className="h-10 w-10 border-2 border-sidebar-border">
            <AvatarImage src="/avatars/03.png" alt="@shadcn" />
            <AvatarFallback className="bg-sidebar-accent text-sidebar-foreground">BM</AvatarFallback>
          </Avatar>
          <div className="flex flex-col">
            <span className="text-sm font-medium">Bob Maintenance</span>
            <span className="text-xs text-accent">On Duty</span>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="ml-auto text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent"
            onClick={() => void signOut()}
            disabled={isSigningOut}
            aria-label="Sign out"
          >
             <LogOut className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </div>
  )
}
