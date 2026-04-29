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
          match: "root-or-exact",
        },
        { to: "/staff", label: "Staff", icon: UsersThree },

        { to: "/schedule", label: "Schedule", icon: CalendarCheck },

        { to: "/patients", label: "Patients", icon: Users },

        { to: "/facilities/beds", label: "Bed Board", icon: Bed },

        { to: "/statistics", label: "Statistics & reports", icon: ChartBar },

      ],
    },
    {
      label: "Tools",
      items: [
        { to: "/billing", label: "Billing", icon: CreditCard },

        { to: "/documents", label: "Documents base", icon: FolderOpen },

      ],
    },
    {
      label: "Engagement",
      items: [
        {
          to: "/engagement/timeline",
          label: "Health Timeline",
          icon: CalendarDays,

        },
        { to: "/engagement/reminders", label: "Reminders", icon: Bell },

        { to: "/engagement/education", label: "Education", icon: BookOpen },

      ],
    },
    {
      label: "Compliance",
      items: [
        { to: "/compliance", label: "Compliance", icon: FileText },

        { to: "/compliance/consents", label: "Consents", icon: Shield },

        {
          to: "/compliance/audit-logs",
          label: "Audit Logs",
          icon: ScrollText,

        },
        {
          to: "/compliance/anonymization",
          label: "Anonymization",
          icon: Database,

        },
      ],
    },
    {
      label: "System",
      items: [
        { to: "/referrals", label: "Referrals", icon: ArrowRight },

        { to: "/ai-insights", label: "AI Insights", icon: ChartBar },

        { to: "/ai-assistant", label: "AI Assistant", icon: Sparkle },

        { to: "/api-docs", label: "API Docs", icon: Code },

        { to: "/settings", label: "Settings", icon: Gear },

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
