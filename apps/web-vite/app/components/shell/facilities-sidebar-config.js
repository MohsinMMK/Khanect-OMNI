import { CalendarCheck, FolderOpen, ChartBar, ChatCircle, House, } from "@phosphor-icons/react";
export const facilitiesSidebarConfig = {
    groups: [
        {
            label: "General",
            items: [
                { to: "/facilities", label: "My Jobs", icon: House, activeIcon: House, match: "exact" },
                { to: "/facilities/schedule", label: "Schedule", icon: CalendarCheck, activeIcon: CalendarCheck },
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
    },
};
