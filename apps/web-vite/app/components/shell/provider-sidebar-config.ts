import { CalendarCheckIcon, HouseIcon, SettingsIcon, UsersIcon } from "lucide-react";
import type { SharedSidebarConfig } from "./sidebar-config";

export const providerSidebarConfig: SharedSidebarConfig = {
  groups: [
    {
      label: "General",
      items: [
        { to: "/provider", label: "Home", icon: HouseIcon, match: "exact" },

        { to: "/provider/patients", label: "My Patients", icon: UsersIcon },

        {
          to: "/provider/schedule",
          label: "Schedule",
          icon: CalendarCheckIcon,
        },
        { to: "/provider/settings", label: "Settings", icon: SettingsIcon },
      ],
    },
  ],
  account: {
    profilePath: "/provider",
    settingsPath: "/provider/settings",
    initialsFallback: "PR",
    name: "Provider User",
    email: "provider@khanect.com",
  },
};
