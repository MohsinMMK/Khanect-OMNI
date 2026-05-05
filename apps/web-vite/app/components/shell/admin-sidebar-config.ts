import {
  CreditCard,
  ChartBar,
  CalendarCheck,
  Users,
  House,
  UsersThree,
  Sparkle,
  Bed,
  ArrowRight,
  CalendarDays,
  Bell,
  BookOpen,
  ShieldCheck,
  ClipboardText,
  Handshake,
  EyeSlash,
} from "@/components/icons/phosphor";
import type { SharedSidebarConfig } from "./sidebar-config";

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
        { to: "/patients", label: "Patients", icon: Users },
        { to: "/schedule", label: "Schedule", icon: CalendarCheck },
        { to: "/tasks", label: "Tasks", icon: ClipboardText },
        { to: "/facilities/beds", label: "Bed Board", icon: Bed },
        { to: "/staff", label: "Staff", icon: UsersThree },
        { to: "/billing", label: "Billing", icon: CreditCard },
        { to: "/statistics", label: "Statistics", icon: ChartBar },
      ],
    },
    {
      label: "",
      items: [
        {
          type: "dropdown",
          label: "Engagement",
          icon: UsersThree,
          items: [
            { to: "/engagement/timeline", label: "Health Timeline", icon: CalendarDays },
            { to: "/engagement/reminders", label: "Reminders", icon: Bell },
            { to: "/engagement/education", label: "Education", icon: BookOpen },
            { to: "/referrals", label: "Referrals", icon: ArrowRight },
          ],
        },
      ],
    },
    {
      label: "",
      items: [
        {
          type: "dropdown",
          label: "Compliance",
          icon: ShieldCheck,
          items: [
            { to: "/compliance", label: "Compliance" },
            { to: "/compliance/consents", label: "Consents", icon: Handshake },
            { to: "/compliance/audit-logs", label: "Audit Logs", icon: ClipboardText },
            { to: "/compliance/anonymization", label: "Anonymization", icon: EyeSlash },
          ],
        },
      ],
    },
    {
      label: "",
      items: [
        {
          type: "dropdown",
          label: "AI & Tools",
          icon: Sparkle,
          items: [
            { to: "/ai-insights", label: "AI Insights" },
            { to: "/ai-assistant", label: "AI Assistant" },
            { to: "/documents", label: "Documents" },
            { to: "/api-docs", label: "API Docs" },
          ],
        },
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
