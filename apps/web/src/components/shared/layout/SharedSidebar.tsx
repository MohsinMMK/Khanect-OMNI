"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  RiExpandUpDownLine,
  RiLogoutBoxRLine,
  RiMoonLine,
  RiSettings3Line,
  RiSideBarLine,
  RiSunLine,
  RiUserLine,
} from "@remixicon/react"
import { useTheme } from "next-themes"

import { useTenant } from "@/features/auth/context/TenantContext"
import { useSignOut } from "@/features/auth/hooks/useSignOut"
import { useIsClient } from "@/hooks/use-mobile"
import { cn } from "@/lib/utils"
import { Menu, MenuItem, MenuPopup, MenuSeparator, MenuTrigger } from "@/components/ui/menu"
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
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

import type { SharedSidebarConfig, SidebarNavItem } from "./sidebar-config"

function SidebarNavLink({
  item,
  active,
  collapsed,
}: {
  item: SidebarNavItem
  active: boolean
  collapsed: boolean
}) {
  const DisplayIcon = active ? item.activeIcon : item.icon

  const link = (
    <Link
      href={item.href}
      className={cn(
        "flex items-center rounded-[10px] py-1 text-sm transition-all duration-200 ease-in-out overflow-hidden",
        collapsed ? "w-9 mx-auto justify-center" : "w-full pl-3 pr-3",
        active
          ? "text-sidebar-foreground"
          : "text-sidebar-foreground/55 hover:bg-sidebar-accent/70 hover:text-sidebar-foreground"
      )}
    >
      <span
        className={cn(
          "inline-flex items-center justify-center rounded-md transition-all duration-200 shrink-0",
          active ? "bg-sidebar-accent text-sidebar-foreground sidebar-tab-gel p-1" : "p-1"
        )}
      >
        <DisplayIcon size={16} />
      </span>
      <span
        className={cn(
          "overflow-hidden whitespace-nowrap transition-all duration-200 ease-in-out",
          collapsed ? "max-w-0 opacity-0 ml-0" : "max-w-[200px] opacity-100 ml-3",
          active && "font-medium"
        )}
      >
        {item.label}
      </span>
    </Link>
  )

  if (!collapsed) return <SidebarMenuItem>{link}</SidebarMenuItem>

  return (
    <SidebarMenuItem>
      <Tooltip>
        <TooltipTrigger render={link} />
        <TooltipContent side="right" sideOffset={12}>
          {item.label}
        </TooltipContent>
      </Tooltip>
    </SidebarMenuItem>
  )
}

function SharedAccountMenu({ config }: { config: SharedSidebarConfig["account"] }) {
  const router = useRouter()
  const { profile } = useTenant()
  const { signOut, isSigningOut } = useSignOut()
  const { theme, setTheme } = useTheme()
  const { state } = useSidebar()
  const collapsed = state === "collapsed"
  const mounted = useIsClient()

  const getInitials = (name: string | null | undefined) => {
    if (!name) return config.initialsFallback
    return name
      .split(" ")
      .map((segment) => segment[0])
      .join("")
      .toUpperCase()
      .slice(0, 2)
  }

  const accountName = profile?.full_name || "My Account"

  if (!mounted) {
    return (
      <div
        className={cn(
          "flex items-center rounded-lg border border-sidebar-border bg-sidebar-accent/75 py-2",
          collapsed ? "w-8 mx-auto justify-center" : "px-2 justify-between"
        )}
      >
        <div className="flex items-center gap-2">
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent/30 text-xs font-medium">
            {getInitials(profile?.full_name)}
          </span>
          {!collapsed && <span className="text-sm font-medium">{accountName}</span>}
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
            {getInitials(profile?.full_name)}
          </span>
          {!collapsed && <span className="text-sm font-medium">{accountName}</span>}
        </div>
        {!collapsed && <RiExpandUpDownLine className="size-4 text-sidebar-foreground/55" />}
      </MenuTrigger>
      <MenuPopup side={collapsed ? "right" : "top"} align="center" sideOffset={8}>
        <MenuItem closeOnClick onClick={() => router.push(config.profilePath)}>
          <RiUserLine className="size-4 shrink-0" />
          Profile
        </MenuItem>
        <MenuItem closeOnClick onClick={() => router.push(config.settingsPath)}>
          <RiSettings3Line className="size-4 shrink-0" />
          Settings
        </MenuItem>
        <MenuItem closeOnClick={false} onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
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

export function SharedSidebar({ config }: { config: SharedSidebarConfig }) {
  const pathname = usePathname()
  const { state, toggleSidebar } = useSidebar()
  const collapsed = state === "collapsed"

  const isActive = (item: SidebarNavItem) => {
    const match = item.match ?? "prefix"
    if (match === "root-or-exact") {
      return pathname === item.href || pathname === "/"
    }
    if (match === "exact") {
      return pathname === item.href
    }
    return pathname === item.href || pathname.startsWith(item.href + "/")
  }

  return (
    <ShadcnSidebar collapsible="icon" className="border-r border-sidebar-border">
      <SidebarHeader>
        <div className={cn("flex items-center py-3 px-4", collapsed ? "justify-center" : "justify-between")}>
          {!collapsed && (
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground font-semibold">
                K
              </div>
              <span className="font-semibold text-sidebar-foreground">Khanect</span>
            </div>
          )}
          <button
            type="button"
            onClick={() => toggleSidebar()}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="group/toggle relative inline-flex h-8 w-8 items-center justify-center rounded-lg text-sidebar-foreground/75 transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground"
          >
            {collapsed ? (
              <>
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-sm font-semibold text-primary-foreground transition-opacity group-hover/toggle:opacity-0">
                  K
                </span>
                <RiSideBarLine className="absolute left-1/2 top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 opacity-0 transition-opacity group-hover/toggle:opacity-100" />
              </>
            ) : (
              <RiSideBarLine className="h-4 w-4" />
            )}
          </button>
        </div>
      </SidebarHeader>

      <SidebarContent>
        {config.groups.map((group) => (
          <SidebarGroup key={group.label}>
            <SidebarGroupLabel className={collapsed ? "sr-only" : undefined}>{group.label}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="gap-0">
                {group.items.map((item) => (
                  <SidebarNavLink key={item.href} item={item} active={isActive(item)} collapsed={collapsed} />
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter>
        <SharedAccountMenu config={config.account} />
      </SidebarFooter>
    </ShadcnSidebar>
  )
}
