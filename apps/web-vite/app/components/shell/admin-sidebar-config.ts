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
  Sparkle,
  Code,
  Bed,
  ArrowRight,
  CalendarDays,
  Bell,
  BookOpen,
  Shield,
  ScrollText,
  Database,
} from "@/components/icons/phosphor";
import type { SharedSidebarConfig } from "./sidebar-config";

// Admin sidebar config - dropped /education, /articles, /chats (confirmed config drift)
export const adminSidebarConfig: SharedSidebarConfig = {
  groups: [
    {
      label: "General",
      items: [
        {
          to: "/dashboard",
          label: "Dashboard",
          icon: House,
          activeIcon: House,
          match: "root-or-exact",
        },
        { to: "/staff", label: "Staff", icon: UsersThree, activeIcon: UsersThree },
        { to: "/schedule", label: "Schedule", icon: CalendarCheck, activeIcon: CalendarCheck },
        { to: "/patients", label: "Patients", icon: Users, activeIcon: Users },
        { to: "/facilities/beds", label: "Bed Board", icon: Bed, activeIcon: Bed },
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
      label: "Engagement",
      items: [
        {
          to: "/engagement/timeline",
          label: "Health Timeline",
          icon: CalendarDays,
          activeIcon: CalendarDays,
        },
        { to: "/engagement/reminders", label: "Reminders", icon: Bell, activeIcon: Bell },
        { to: "/engagement/education", label: "Education", icon: BookOpen, activeIcon: BookOpen },
      ],
    },
    {
      label: "Compliance",
      items: [
        { to: "/compliance", label: "Compliance", icon: FileText, activeIcon: FileText },
        { to: "/compliance/consents", label: "Consents", icon: Shield, activeIcon: Shield },
        {
          to: "/compliance/audit-logs",
          label: "Audit Logs",
          icon: ScrollText,
          activeIcon: ScrollText,
        },
        {
          to: "/compliance/anonymization",
          label: "Anonymization",
          icon: Database,
          activeIcon: Database,
        },
      ],
    },
    {
      label: "System",
      items: [
        { to: "/referrals", label: "Referrals", icon: ArrowRight, activeIcon: ArrowRight },
        { to: "/ai-insights", label: "AI Insights", icon: ChartBar, activeIcon: ChartBar },
        { to: "/ai-assistant", label: "AI Assistant", icon: Sparkle, activeIcon: Sparkle },
        { to: "/api-docs", label: "API Docs", icon: Code, activeIcon: Code },
        { to: "/settings", label: "Settings", icon: Gear, activeIcon: Gear },
      ],
    },
  ],
  account: {
    profilePath: "/settings/profile",
    settingsPath: "/settings",
    initialsFallback: "KA",
    name: "Khanect Admin",
    email: "admin@khanect.com",
  },
};
