import {
  BellIcon,
  CalendarCheckIcon,
  ClipboardListIcon,
  FileTextIcon,
  FolderOpenIcon,
  HouseIcon,
  SettingsIcon,
} from "lucide-react";
import type { SharedSidebarConfig } from "./sidebar-config";

export const fulfillmentSidebarConfig: SharedSidebarConfig = {
  groups: [
    {
      label: "General",
      items: [
        { to: "/fulfillment", label: "Board", icon: HouseIcon, match: "exact" },

        { to: "/queue", label: "Queue", icon: FileTextIcon },

        {
          to: "/requisitions",
          label: "Ward Requisitions",
          icon: ClipboardListIcon,
        },
        { to: "/inventory", label: "Inventory", icon: FolderOpenIcon },

        { to: "/alerts", label: "Alerts", icon: BellIcon },

        {
          to: "/fulfillment/schedule",
          label: "Schedule",
          icon: CalendarCheckIcon,
        },
        { to: "/fulfillment/settings", label: "Settings", icon: SettingsIcon },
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
