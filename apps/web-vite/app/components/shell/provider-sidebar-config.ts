import { CalendarCheck, Users, House, Gear } from "@/components/icons/hugeicons";
import type { SharedSidebarConfig } from "./sidebar-config";

export const providerSidebarConfig: SharedSidebarConfig = {
  groups: [
    {
      label: "General",
      items: [
        { to: "/provider", label: "Home", icon: House, match: "exact" },

        { to: "/provider/patients", label: "My Patients", icon: Users },

        {
          to: "/provider/schedule",
          label: "Schedule",
          icon: CalendarCheck,
        },
        { to: "/provider/settings", label: "Settings", icon: Gear },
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
