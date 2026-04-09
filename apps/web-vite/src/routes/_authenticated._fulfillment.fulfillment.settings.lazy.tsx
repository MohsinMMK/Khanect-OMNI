import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { Gear, Bell, Shield, Users } from "@/components/icons/phosphor";

export const Route = createLazyFileRoute("/_authenticated/_fulfillment/fulfillment/settings")({
  component: FulfillmentSettingsPage,
  pendingComponent: ContentSkeleton,
});

function FulfillmentSettingsPage() {
  const settingsGroups = [
    {
      title: "General",
      icon: Gear,
      settings: [
        { name: "Working Hours", value: "08:00 - 20:00" },
        { name: "Timezone", value: "Asia/Kolkata (IST)" },
        { name: "Default Priority", value: "Routine" },
      ],
    },
    {
      title: "Notifications",
      icon: Bell,
      settings: [
        { name: "Email Alerts", value: "Enabled" },
        { name: "SMS Alerts", value: "Disabled" },
        { name: "Push Notifications", value: "Enabled" },
      ],
    },
    {
      title: "Permissions",
      icon: Shield,
      settings: [
        { name: "Allow Self-Assignment", value: "Yes" },
        { name: "Require Approval For", value: "Stat Orders" },
      ],
    },
    {
      title: "Team",
      icon: Users,
      settings: [
        { name: "Active Staff", value: "12 members" },
        { name: "On-Call Staff", value: "3 members" },
      ],
    },
  ];

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Fulfillment Settings</h1>
        <p className="text-muted-foreground mt-1">
          Configure pharmacy, lab, and service fulfillment preferences
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {settingsGroups.map((group) => (
          <div key={group.title} className="rounded-xl border bg-card p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <group.icon className="h-5 w-5 text-muted-foreground" />
              <h2 className="text-lg font-semibold">{group.title}</h2>
            </div>
            <div className="space-y-3">
              {group.settings.map((setting) => (
                <div
                  key={setting.name}
                  className="flex items-center justify-between py-2 border-b last:border-0"
                >
                  <span className="text-sm text-muted-foreground">{setting.name}</span>
                  <span className="text-sm font-medium">{setting.value}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
