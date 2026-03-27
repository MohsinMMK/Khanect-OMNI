import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { createLazyFileRoute } from '@tanstack/react-router';
import { Gear, Bell, Shield, Users } from '@phosphor-icons/react';
export const Route = createLazyFileRoute('/_authenticated/_fulfillment/fulfillment/settings')({
    component: FulfillmentSettingsPage,
});
function FulfillmentSettingsPage() {
    const settingsGroups = [
        {
            title: 'General',
            icon: Gear,
            settings: [
                { name: 'Working Hours', value: '08:00 - 20:00' },
                { name: 'Timezone', value: 'Asia/Kolkata (IST)' },
                { name: 'Default Priority', value: 'Routine' },
            ],
        },
        {
            title: 'Notifications',
            icon: Bell,
            settings: [
                { name: 'Email Alerts', value: 'Enabled' },
                { name: 'SMS Alerts', value: 'Disabled' },
                { name: 'Push Notifications', value: 'Enabled' },
            ],
        },
        {
            title: 'Permissions',
            icon: Shield,
            settings: [
                { name: 'Allow Self-Assignment', value: 'Yes' },
                { name: 'Require Approval For', value: 'Stat Orders' },
            ],
        },
        {
            title: 'Team',
            icon: Users,
            settings: [
                { name: 'Active Staff', value: '12 members' },
                { name: 'On-Call Staff', value: '3 members' },
            ],
        },
    ];
    return (_jsxs("div", { className: "p-6 space-y-6", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-2xl font-semibold tracking-tight", children: "Fulfillment Settings" }), _jsx("p", { className: "text-muted-foreground mt-1", children: "Configure pharmacy, lab, and service fulfillment preferences" })] }), _jsx("div", { className: "grid gap-4 md:grid-cols-2", children: settingsGroups.map((group) => (_jsxs("div", { className: "rounded-xl border bg-card p-6 shadow-sm", children: [_jsxs("div", { className: "flex items-center gap-2 mb-4", children: [_jsx(group.icon, { className: "h-5 w-5 text-muted-foreground" }), _jsx("h2", { className: "text-lg font-semibold", children: group.title })] }), _jsx("div", { className: "space-y-3", children: group.settings.map((setting) => (_jsxs("div", { className: "flex items-center justify-between py-2 border-b last:border-0", children: [_jsx("span", { className: "text-sm text-muted-foreground", children: setting.name }), _jsx("span", { className: "text-sm font-medium", children: setting.value })] }, setting.name))) })] }, group.title))) })] }));
}
