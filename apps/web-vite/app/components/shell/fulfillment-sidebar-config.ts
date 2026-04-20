import {
  CalendarCheck,
  FileText,
  FolderOpen,
  ChatCircle,
  House,
  ClipboardText,
} from "@/components/icons/phosphor";
import type { SharedSidebarConfig } from "./sidebar-config";

export const fulfillmentSidebarConfig: SharedSidebarConfig = {
  groups: [
    {
      label: "General",
      items: [
        { to: "/fulfillment", label: "Board", icon: House, activeIcon: House, match: "exact" },
        { to: "/queue", label: "Queue", icon: FileText, activeIcon: FileText },
        {
          to: "/requisitions",
          label: "Ward Requisitions",
          icon: ClipboardText,
          activeIcon: ClipboardText,
        },
        { to: "/inventory", label: "Inventory", icon: FolderOpen, activeIcon: FolderOpen },
        { to: "/alerts", label: "Alerts", icon: ChatCircle, activeIcon: ChatCircle },
        {
          to: "/fulfillment/schedule",
          label: "Schedule",
          icon: CalendarCheck,
          activeIcon: CalendarCheck,
        },
      ],
    },
  ],
  account: {
    profilePath: "/fulfillment",
    settingsPath: "/fulfillment/settings",
    initialsFallback: "FL",
    name: "Fulfillment User",
    email: "fulfillment@khanect.com",
  },
};
