import { CalendarCheck, Users, House, } from "@phosphor-icons/react";
export const providerSidebarConfig = {
    groups: [
        {
            label: "General",
            items: [
                { to: "/provider", label: "Home", icon: House, activeIcon: House, match: "exact" },
                { to: "/provider/patients", label: "My Patients", icon: Users, activeIcon: Users },
                { to: "/provider/schedule", label: "Schedule", icon: CalendarCheck, activeIcon: CalendarCheck },
            ],
        },
    ],
    account: {
        profilePath: "/provider",
        settingsPath: "/provider/settings",
        initialsFallback: "PR",
    },
};
