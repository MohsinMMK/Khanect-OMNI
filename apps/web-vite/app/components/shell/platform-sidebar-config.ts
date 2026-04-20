import { Buildings, Users, House, Gear, Network } from "@/components/icons/phosphor";
import type { SharedSidebarConfig } from "./sidebar-config";

export const platformSidebarConfig: SharedSidebarConfig = {
  groups: [
    {
      label: "Platform",
      items: [
        { to: "/platform", label: "Overview", icon: House, activeIcon: House, match: "exact" },
        { to: "/platform/hospitals", label: "Hospitals", icon: Buildings, activeIcon: Buildings },
        { to: "/network", label: "Network", icon: Network, activeIcon: Network },
        { to: "/platform/users", label: "Users", icon: Users, activeIcon: Users },
        { to: "/platform/settings", label: "Settings", icon: Gear, activeIcon: Gear },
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
