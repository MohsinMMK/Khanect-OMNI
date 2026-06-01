import { Buildings, Users, House, Gear, Network } from "@/components/icons/hugeicons";
import type { SharedSidebarConfig } from "./sidebar-config";

export const platformSidebarConfig: SharedSidebarConfig = {
  groups: [
    {
      label: "Platform",
      items: [
        { to: "/platform", label: "Overview", icon: House, match: "exact" },

        { to: "/platform/hospitals", label: "Hospitals", icon: Buildings },

        { to: "/network", label: "Network", icon: Network },

        { to: "/platform/users", label: "Users", icon: Users },

        { to: "/platform/settings", label: "Settings", icon: Gear },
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
