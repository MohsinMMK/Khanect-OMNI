import {
  CreditCard,
  ChartBar,
  CalendarCheck,
  FileText,
  FolderOpen,
  Users,
  House,
  UsersThree,
  Gear,
  DocumentText,
  Sparkles,
  Code,
} from "@phosphor-icons/react"
import type { SharedSidebarConfig } from "./sidebar-config"

// Admin sidebar config - dropped /education, /articles, /chats (confirmed config drift)
export const adminSidebarConfig: SharedSidebarConfig = {
  groups: [
    {
      label: "General",
      items: [
        { to: "/dashboard", label: "Dashboard", icon: House, activeIcon: House, match: "root-or-exact" },
        { to: "/staff", label: "Staff", icon: UsersThree, activeIcon: UsersThree },
        { to: "/schedule", label: "Schedule", icon: CalendarCheck, activeIcon: CalendarCheck },
        { to: "/patients", label: "Patients", icon: Users, activeIcon: Users },
        { to: "/statistics", label: "Statistics & reports", icon: ChartBar, activeIcon: ChartBar },
      ],
    },
    {
      label: "Tools",
      items: [
        { to: "/billing", label: "Billing", icon: CreditCard, activeIcon: CreditCard },
        { to: "/documents", label: "Documents base", icon: FolderOpen, activeIcon: FolderOpen },
      ],
    },
    {
      label: "System",
      items: [
        { to: "/compliance", label: "Compliance", icon: DocumentText, activeIcon: DocumentText },
        { to: "/analytics", label: "Analytics", icon: ChartBar, activeIcon: ChartBar },
        { to: "/ai-assistant", label: "AI Assistant", icon: Sparkles, activeIcon: Sparkles },
        { to: "/api-docs", label: "API Docs", icon: Code, activeIcon: Code },
        { to: "/settings", label: "Settings", icon: Gear, activeIcon: Gear },
      ],
    },
  ],
  account: {
    profilePath: "/settings/profile",
    settingsPath: "/settings",
    initialsFallback: "KA",
  },
}
