import {
  CreditCard,
  ChartBar,
  CalendarCheck,
  ChatCircle,
  FileText,
  FolderOpen,
  GraduationCap,
  Users,
  House,
  UsersThree,
} from "@phosphor-icons/react"
import type { IconProps } from "@phosphor-icons/react"
import type { ComponentType } from "react"

type SidebarIconComponent = ComponentType<IconProps>

export type SidebarMatchMode = "prefix" | "exact" | "root-or-exact"

export interface SidebarNavItem {
  href: string
  label: string
  icon: SidebarIconComponent
  activeIcon: SidebarIconComponent
  match?: SidebarMatchMode
}

export interface SidebarNavGroup {
  label: string
  items: SidebarNavItem[]
}

export interface SidebarAccountConfig {
  profilePath: string
  settingsPath: string
  initialsFallback: string
}

export interface SharedSidebarConfig {
  groups: SidebarNavGroup[]
  account: SidebarAccountConfig
}

export const adminSidebarConfig: SharedSidebarConfig = {
  groups: [
    {
      label: "General",
      items: [
        { href: "/dashboard", label: "Dashboard", icon: House, activeIcon: House, match: "root-or-exact" },
        { href: "/staff", label: "Staff", icon: UsersThree, activeIcon: UsersThree },
        { href: "/schedule", label: "Schedule", icon: CalendarCheck, activeIcon: CalendarCheck },
        { href: "/patients", label: "Patients", icon: Users, activeIcon: Users },
        { href: "/statistics", label: "Statistics & reports", icon: ChartBar, activeIcon: ChartBar },
        { href: "/education", label: "Education", icon: GraduationCap, activeIcon: GraduationCap },
        { href: "/articles", label: "My articles", icon: FileText, activeIcon: FileText },
      ],
    },
    {
      label: "Tools",
      items: [
        { href: "/chats", label: "Chats & calls", icon: ChatCircle, activeIcon: ChatCircle },
        { href: "/billing", label: "Billing", icon: CreditCard, activeIcon: CreditCard },
        { href: "/documents", label: "Documents base", icon: FolderOpen, activeIcon: FolderOpen },
      ],
    },
  ],
  account: {
    profilePath: "/settings/profile",
    settingsPath: "/settings",
    initialsFallback: "MK",
  },
}

export const providerSidebarConfig: SharedSidebarConfig = {
  groups: [
    {
      label: "General",
      items: [
        { href: "/provider", label: "Home", icon: House, activeIcon: House, match: "exact" },
        { href: "/provider/patients", label: "My Patients", icon: Users, activeIcon: Users },
        { href: "/provider/schedule", label: "Schedule", icon: CalendarCheck, activeIcon: CalendarCheck },
      ],
    },
  ],
  account: {
    profilePath: "/provider",
    settingsPath: "/provider/settings",
    initialsFallback: "PA",
  },
}

export const fulfillmentSidebarConfig: SharedSidebarConfig = {
  groups: [
    {
      label: "General",
      items: [
        { href: "/fulfillment", label: "Board", icon: House, activeIcon: House, match: "exact" },
        { href: "/queue", label: "Queue", icon: FileText, activeIcon: FileText },
        { href: "/inventory", label: "Inventory", icon: FolderOpen, activeIcon: FolderOpen },
        { href: "/alerts", label: "Alerts", icon: ChatCircle, activeIcon: ChatCircle },
        { href: "/fulfillment/schedule", label: "Schedule", icon: CalendarCheck, activeIcon: CalendarCheck },
      ],
    },
  ],
  account: {
    profilePath: "/fulfillment",
    settingsPath: "/fulfillment/settings",
    initialsFallback: "FL",
  },
}

export const facilitiesSidebarConfig: SharedSidebarConfig = {
  groups: [
    {
      label: "General",
      items: [
        { href: "/facilities", label: "My Jobs", icon: House, activeIcon: House, match: "exact" },
        { href: "/facilities/schedule", label: "Schedule", icon: CalendarCheck, activeIcon: CalendarCheck },
        { href: "/facilities/map", label: "Location Map", icon: FolderOpen, activeIcon: FolderOpen },
        { href: "/facilities/history", label: "History", icon: ChartBar, activeIcon: ChartBar },
        { href: "/facilities/alerts", label: "Alerts", icon: ChatCircle, activeIcon: ChatCircle },
      ],
    },
  ],
  account: {
    profilePath: "/facilities",
    settingsPath: "/facilities/settings",
    initialsFallback: "FC",
  },
}
