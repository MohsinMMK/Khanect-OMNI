import { CalendarCheck, FileText, FolderOpen, ChatCircle, House, } from "@phosphor-icons/react";
export const fulfillmentSidebarConfig = {
    groups: [
        {
            label: "General",
            items: [
                { to: "/fulfillment", label: "Board", icon: House, activeIcon: House, match: "exact" },
                { to: "/queue", label: "Queue", icon: FileText, activeIcon: FileText },
                { to: "/inventory", label: "Inventory", icon: FolderOpen, activeIcon: FolderOpen },
                { to: "/alerts", label: "Alerts", icon: ChatCircle, activeIcon: ChatCircle },
                { to: "/fulfillment/schedule", label: "Schedule", icon: CalendarCheck, activeIcon: CalendarCheck },
            ],
        },
    ],
    account: {
        profilePath: "/fulfillment",
        settingsPath: "/fulfillment/settings",
        initialsFallback: "FL",
    },
};
