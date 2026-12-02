import {
  BedIcon,
  BellIcon,
  CalendarCheckIcon,
  ChartColumnIcon,
  FolderOpenIcon,
  HouseIcon,
  SettingsIcon,
} from "lucide-react";
import type { SharedSidebarConfig } from "./sidebar-config";

export const facilitiesSidebarConfig: SharedSidebarConfig = {
  groups: [
    {
      label: "General",
      items: [
        { to: "/facilities", label: "My Jobs", icon: HouseIcon, match: "exact" },

        { to: "/facilities/beds", label: "Bed Board", icon: BedIcon },

        {
          to: "/facilities/schedule",
          label: "Schedule",
          icon: CalendarCheckIcon,
        },
        { to: "/facilities/map", label: "Location Map", icon: FolderOpenIcon },

        { to: "/facilities/history", label: "History", icon: ChartColumnIcon },

        { to: "/facilities/alerts", label: "Alerts", icon: BellIcon },

        { to: "/facilities/settings", label: "Settings", icon: SettingsIcon },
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
