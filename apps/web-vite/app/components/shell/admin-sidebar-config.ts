import {
  ArrowRightIcon,
  BedIcon,
  BellIcon,
  BookOpenIcon,
  CalendarCheckIcon,
  CalendarDaysIcon,
  ChartColumnIcon,
  ClipboardListIcon,
  CreditCardIcon,
  EyeOffIcon,
  HandshakeIcon,
  HeartHandshakeIcon,
  HouseIcon,
  IdCardLanyardIcon,
  ShieldCheckIcon,
  SparklesIcon,
  UsersIcon,
} from "lucide-react";
import type { SharedSidebarConfig } from "./sidebar-config";

export const adminSidebarConfig: SharedSidebarConfig = {
  groups: [
    {
      label: "General",
      items: [
        {
          to: "/dashboard",
          label: "Dashboard",
          icon: HouseIcon,
          match: "root-or-exact",
        },
        { to: "/patients", label: "Patients", icon: UsersIcon },
        { to: "/schedule", label: "Schedule", icon: CalendarCheckIcon },
        { to: "/tasks", label: "Tasks", icon: ClipboardListIcon },
        { to: "/bed-board", label: "Bed Board", icon: BedIcon },
        { to: "/staff", label: "Staff", icon: IdCardLanyardIcon },
        { to: "/billing", label: "Billing", icon: CreditCardIcon },
        { to: "/statistics", label: "Statistics", icon: ChartColumnIcon },
      ],
    },
    {
      label: "",
      items: [
        {
          type: "dropdown",
          label: "Engagement",
          icon: HeartHandshakeIcon,
          items: [
            { to: "/engagement/timeline", label: "Health Timeline", icon: CalendarDaysIcon },
            { to: "/engagement/reminders", label: "Reminders", icon: BellIcon },
            { to: "/engagement/education", label: "Education", icon: BookOpenIcon },
            { to: "/referrals", label: "Referrals", icon: ArrowRightIcon },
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
          icon: ShieldCheckIcon,
          items: [
            { to: "/compliance", label: "Compliance" },
            { to: "/compliance/consents", label: "Consents", icon: HandshakeIcon },
            { to: "/compliance/audit-logs", label: "Audit Logs", icon: ClipboardListIcon },
            { to: "/compliance/anonymization", label: "Anonymization", icon: EyeOffIcon },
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
          icon: SparklesIcon,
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
    profilePath: "/settings",
    settingsPath: "/settings",
    initialsFallback: "KA",
    name: "Khanect Admin",
    email: "admin@khanect.com",
  },
};
