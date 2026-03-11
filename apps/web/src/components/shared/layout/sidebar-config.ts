import {
  RiBankCardFill,
  RiBankCardLine,
  RiBarChartBoxFill,
  RiBarChartBoxLine,
  RiCalendarScheduleFill,
  RiCalendarScheduleLine,
  RiChat3Fill,
  RiChat3Line,
  RiFileTextFill,
  RiFileTextLine,
  RiFolderOpenFill,
  RiFolderOpenLine,
  RiGraduationCapFill,
  RiGraduationCapLine,
  RiGroupFill,
  RiGroupLine,
  RiHomeFill,
  RiHomeLine,
  RiTeamFill,
  RiTeamLine,
} from "@remixicon/react"
import type { ComponentType } from "react"

type SidebarIconComponent = ComponentType<{ className?: string; size?: number | string }>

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
        { href: "/dashboard", label: "Dashboard", icon: RiHomeLine, activeIcon: RiHomeFill, match: "root-or-exact" },
        { href: "/staff", label: "Staff", icon: RiTeamLine, activeIcon: RiTeamFill },
        { href: "/schedule", label: "Schedule", icon: RiCalendarScheduleLine, activeIcon: RiCalendarScheduleFill },
        { href: "/patients", label: "Patients", icon: RiGroupLine, activeIcon: RiGroupFill },
        { href: "/statistics", label: "Statistics & reports", icon: RiBarChartBoxLine, activeIcon: RiBarChartBoxFill },
        { href: "/education", label: "Education", icon: RiGraduationCapLine, activeIcon: RiGraduationCapFill },
        { href: "/articles", label: "My articles", icon: RiFileTextLine, activeIcon: RiFileTextFill },
      ],
    },
    {
      label: "Tools",
      items: [
        { href: "/chats", label: "Chats & calls", icon: RiChat3Line, activeIcon: RiChat3Fill },
        { href: "/billing", label: "Billing", icon: RiBankCardLine, activeIcon: RiBankCardFill },
        { href: "/documents", label: "Documents base", icon: RiFolderOpenLine, activeIcon: RiFolderOpenFill },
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
        { href: "/provider", label: "Home", icon: RiHomeLine, activeIcon: RiHomeFill, match: "exact" },
        { href: "/provider/patients", label: "My Patients", icon: RiGroupLine, activeIcon: RiGroupFill },
        { href: "/provider/schedule", label: "Schedule", icon: RiCalendarScheduleLine, activeIcon: RiCalendarScheduleFill },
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
        { href: "/fulfillment", label: "Board", icon: RiHomeLine, activeIcon: RiHomeFill, match: "exact" },
        { href: "/queue", label: "Queue", icon: RiFileTextLine, activeIcon: RiFileTextFill },
        { href: "/inventory", label: "Inventory", icon: RiFolderOpenLine, activeIcon: RiFolderOpenFill },
        { href: "/alerts", label: "Alerts", icon: RiChat3Line, activeIcon: RiChat3Fill },
        { href: "/fulfillment/schedule", label: "Schedule", icon: RiCalendarScheduleLine, activeIcon: RiCalendarScheduleFill },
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
        { href: "/facilities", label: "My Jobs", icon: RiHomeLine, activeIcon: RiHomeFill, match: "exact" },
        { href: "/facilities/schedule", label: "Schedule", icon: RiCalendarScheduleLine, activeIcon: RiCalendarScheduleFill },
        { href: "/facilities/map", label: "Location Map", icon: RiFolderOpenLine, activeIcon: RiFolderOpenFill },
        { href: "/facilities/history", label: "History", icon: RiBarChartBoxLine, activeIcon: RiBarChartBoxFill },
        { href: "/facilities/alerts", label: "Alerts", icon: RiChat3Line, activeIcon: RiChat3Fill },
      ],
    },
  ],
  account: {
    profilePath: "/facilities",
    settingsPath: "/facilities/settings",
    initialsFallback: "FC",
  },
}
