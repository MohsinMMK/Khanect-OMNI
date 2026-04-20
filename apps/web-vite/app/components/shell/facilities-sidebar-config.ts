import {
  CalendarCheck,
  FolderOpen,
  ChartBar,
  ChatCircle,
  House,
  Bed,
} from "@/components/icons/phosphor";
import type { SharedSidebarConfig } from "./sidebar-config";

export const facilitiesSidebarConfig: SharedSidebarConfig = {
  groups: [
    {
      label: "General",
      items: [
        { to: "/facilities", label: "My Jobs", icon: House, activeIcon: House, match: "exact" },
        { to: "/facilities/beds", label: "Bed Board", icon: Bed, activeIcon: Bed },
        {
          to: "/facilities/schedule",
          label: "Schedule",
          icon: CalendarCheck,
          activeIcon: CalendarCheck,
        },
        { to: "/facilities/map", label: "Location Map", icon: FolderOpen, activeIcon: FolderOpen },
        { to: "/facilities/history", label: "History", icon: ChartBar, activeIcon: ChartBar },
        { to: "/facilities/alerts", label: "Alerts", icon: ChatCircle, activeIcon: ChatCircle },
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
