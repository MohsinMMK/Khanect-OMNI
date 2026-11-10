import { Building2Icon, GlobeIcon, HouseIcon, SettingsIcon, UsersIcon } from "lucide-react";
import type { SharedSidebarConfig } from "./sidebar-config";

export const platformSidebarConfig: SharedSidebarConfig = {
  groups: [
    {
      label: "Platform",
      items: [
        { to: "/platform", label: "Overview", icon: HouseIcon, match: "exact" },

        { to: "/platform/hospitals", label: "Hospitals", icon: Building2Icon },

        { to: "/network", label: "Network", icon: GlobeIcon },

        { to: "/platform/users", label: "Users", icon: UsersIcon },

        { to: "/platform/settings", label: "Settings", icon: SettingsIcon },
      ],
    },
  ],
  account: {
    profilePath: "/platform",
    settingsPath: "/platform/settings",
    initialsFallback: "SA",
    name: "Super Admin",
    email: "super@khanect.com",
  },
};
