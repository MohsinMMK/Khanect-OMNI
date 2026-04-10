import { CalendarCheck, Users, House } from "@/components/icons/phosphor";
import type { SharedSidebarConfig } from "./sidebar-config";

export const providerSidebarConfig: SharedSidebarConfig = {
  groups: [
    {
      label: "General",
      items: [
        { to: "/provider", label: "Home", icon: House, activeIcon: House, match: "exact" },
        { to: "/provider/patients", label: "My Patients", icon: Users, activeIcon: Users },
        {
          to: "/provider/schedule",
          label: "Schedule",
          icon: CalendarCheck,
          activeIcon: CalendarCheck,
        },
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
