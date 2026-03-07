"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  RiHomeLine,
  RiHomeFill,
  RiCalendarScheduleLine,
  RiCalendarScheduleFill,
  RiGroupLine,
  RiGroupFill,
  RiBarChartBoxLine,
  RiBarChartBoxFill,
  RiGraduationCapLine,
  RiGraduationCapFill,
  RiFileTextLine,
  RiFileTextFill,
  RiChat3Line,
  RiChat3Fill,
  RiBankCardLine,
  RiBankCardFill,
  RiFolderOpenLine,
  RiFolderOpenFill,
  RiSettings3Line,
  RiLogoutBoxRLine,
  RiUserLine,
  RiSunLine,
  RiMoonLine,
  RiExpandUpDownLine,
} from "@remixicon/react"
import { useSignOut } from "@/features/auth/hooks/useSignOut"
import { cn } from "@/lib/utils"
import { useTheme } from "next-themes"
import {
  Sidebar as ShadcnSidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip"
import { Menu, MenuTrigger, MenuPopup, MenuItem, MenuSeparator } from "@/components/ui/menu"
import { useIsClient } from "@/hooks/use-mobile"

const generalItems = [
  { href: "/dashboard", label: "Dashboard", icon: RiHomeLine, activeIcon: RiHomeFill },
  { href: "/schedule", label: "Schedule", icon: RiCalendarScheduleLine, activeIcon: RiCalendarScheduleFill },
  { href: "/patients", label: "Patients", icon: RiGroupLine, activeIcon: RiGroupFill },
  { href: "/statistics", label: "Statistics & reports", icon: RiBarChartBoxLine, activeIcon: RiBarChartBoxFill },
  { href: "/education", label: "Education", icon: RiGraduationCapLine, activeIcon: RiGraduationCapFill },
  { href: "/articles", label: "My articles", icon: RiFileTextLine, activeIcon: RiFileTextFill },
]

const toolsItems = [
  { href: "/chats", label: "Chats & calls", icon: RiChat3Line, activeIcon: RiChat3Fill },
  { href: "/billing", label: "Billing", icon: RiBankCardLine, activeIcon: RiBankCardFill },
  { href: "/documents", label: "Documents base", icon: RiFolderOpenLine, activeIcon: RiFolderOpenFill },
]

function NavItem({
  href,
  label,
  icon: Icon,
  activeIcon: ActiveIcon,
  active,
  collapsed,
}: {
  href: string
  label: string
  icon: React.ComponentType<{ className?: string; size?: number | string }>
  activeIcon: React.ComponentType<{ className?: string; size?: number | string }>
  active: boolean
  collapsed: boolean
}) {
  const DisplayIcon = active ? ActiveIcon : Icon
  
  const link = (
    <Link
      href={href}
      className={cn(
        "flex items-center rounded-[10px] py-1 text-sm transition-all duration-200 ease-in-out overflow-hidden",
        collapsed ? "w-9 mx-auto justify-center" : "w-full pl-3 pr-3",
        active
          ? "text-sidebar-foreground"
          : "text-sidebar-foreground/55 hover:bg-sidebar-accent/70 hover:text-sidebar-foreground"
      )}
    >
      <span className={cn(
        "inline-flex items-center justify-center rounded-md transition-all duration-200 shrink-0",
        active 
          ? "bg-sidebar-accent text-sidebar-foreground sidebar-tab-gel p-1" 
          : "p-1"
      )}>
        <DisplayIcon size={16} />
      </span>
      <span className={cn(
        "overflow-hidden whitespace-nowrap transition-all duration-200 ease-in-out",
        collapsed ? "max-w-0 opacity-0 ml-0" : "max-w-[200px] opacity-100 ml-3",
        active && "font-medium"
      )}>
        {label}
      </span>
    </Link>
  )

  if (!collapsed) return <SidebarMenuItem>{link}</SidebarMenuItem>

  return (
    <SidebarMenuItem>
      <Tooltip>
        <TooltipTrigger render={link} />
        <TooltipContent side="right" sideOffset={12}>{label}</TooltipContent>
      </Tooltip>
    </SidebarMenuItem>
  )
}

function AccountMenu() {
  const router = useRouter()
  const { signOut, isSigningOut } = useSignOut()
  const { theme, setTheme } = useTheme()
  const { state } = useSidebar()
  const collapsed = state === "collapsed"
  const mounted = useIsClient()

  if (!mounted) {
    return (
      <div className={cn(
        "flex items-center rounded-lg border border-sidebar-border bg-sidebar-accent/75 py-2",
        collapsed ? "w-8 mx-auto justify-center" : "px-2 justify-between"
      )}>
        <div className="flex items-center gap-2">
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent/30 text-xs font-medium">
            MK
          </span>
          {!collapsed && <span className="text-sm font-medium">My Account</span>}
        </div>
      </div>
    )
  }

  return (
    <Menu>
      <MenuTrigger
        className={cn(
          "flex w-full cursor-pointer items-center rounded-lg border border-sidebar-border bg-sidebar-accent/75 py-2 transition-colors hover:bg-sidebar-accent",
          collapsed ? "w-8 mx-auto justify-center" : "px-2 justify-between"
        )}
      >
        <div className="flex items-center gap-2">
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent/30 text-xs font-medium">
            MK
          </span>
          {!collapsed && <span className="text-sm font-medium">My Account</span>}
        </div>
        {!collapsed && <RiExpandUpDownLine className="size-4 text-sidebar-foreground/55" />}
      </MenuTrigger>
      <MenuPopup side={collapsed ? "right" : "top"} align="center" sideOffset={8}>
        <MenuItem closeOnClick onClick={() => router.push("/settings/profile")}>
          <RiUserLine className="size-4 shrink-0" />
          Profile
        </MenuItem>
        <MenuItem closeOnClick onClick={() => router.push("/settings")}>
          <RiSettings3Line className="size-4 shrink-0" />
          Settings
        </MenuItem>
        <MenuItem
          closeOnClick={false}
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        >
          {theme === "dark" ? (
            <RiSunLine className="size-4 shrink-0" />
          ) : (
            <RiMoonLine className="size-4 shrink-0" />
          )}
          {theme === "dark" ? "Light mode" : "Dark mode"}
        </MenuItem>
        <MenuSeparator />
        <MenuItem closeOnClick onClick={() => signOut()} disabled={isSigningOut}>
          <RiLogoutBoxRLine className="size-4 shrink-0" />
          Log out
        </MenuItem>
      </MenuPopup>
    </Menu>
  )
}

export function Sidebar() {
  const pathname = usePathname()
  const { state } = useSidebar()
  const collapsed = state === "collapsed"

  const isActive = (href: string) => {
    if (href === "/dashboard") {
      return pathname === "/dashboard" || pathname === "/"
    }
    return pathname === href || pathname.startsWith(href + "/")
  }

  return (
    <ShadcnSidebar collapsible="icon" className="border-r border-sidebar-border">
      <SidebarHeader>
        <div className={cn(
          "flex items-center py-3",
          collapsed ? "justify-center px-2" : "px-4 gap-3"
        )}>
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground font-semibold">
            K
          </div>
          {!collapsed && (
            <span className="font-semibold text-sidebar-foreground">Khanect</span>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className={collapsed ? "sr-only" : undefined}>
            General
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-0">
              {generalItems.map((item) => (
                <NavItem
                  key={item.href}
                  {...item}
                  active={isActive(item.href)}
                  collapsed={collapsed}
                />
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel className={collapsed ? "sr-only" : undefined}>
            Tools
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-0">
              {toolsItems.map((item) => (
                <NavItem
                  key={item.href}
                  {...item}
                  active={isActive(item.href)}
                  collapsed={collapsed}
                />
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <AccountMenu />
      </SidebarFooter>
    </ShadcnSidebar>
  )
}
