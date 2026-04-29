import {
  CalendarCheck,
  FolderOpen,
  ChartBar,
  ChatCircle,
  House,
  Bed,
  Gear,
} from "@/components/icons/phosphor";
import type { SharedSidebarConfig } from "./sidebar-config";

export const facilitiesSidebarConfig: SharedSidebarConfig = {
  groups: [
    {
      label: "General",
      items: [
        { to: "/facilities", label: "My Jobs", icon: House, match: "exact" },

        { to: "/facilities/beds", label: "Bed Board", icon: Bed },

        {
          to: "/facilities/schedule",
          label: "Schedule",
          icon: CalendarCheck,

        },
        { to: "/facilities/map", label: "Location Map", icon: FolderOpen },

        { to: "/facilities/history", label: "History", icon: ChartBar },

        { to: "/facilities/alerts", label: "Alerts", icon: ChatCircle },

        { to: "/facilities/settings", label: "Settings", icon: Gear },
      ],
    },
  ],
  account: {
    profilePath: "/facilities",
    settingsPath: "/facilities/settings",
    initialsFallback: "FC",
    name: "Facilities User",
    email: "facilities@khanect.com",
  },
};
