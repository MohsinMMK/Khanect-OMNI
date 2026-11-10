import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { Card, CardPanel } from "@khanect/ui";
import { BellIcon, SettingsIcon, ShieldIcon, UsersIcon } from "lucide-react";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";

export const Route = createLazyFileRoute("/_authenticated/_fulfillment/fulfillment/settings")({
  component: FulfillmentSettingsPage,
  pendingComponent: ContentSkeleton,
});

function FulfillmentSettingsPage() {
  const settingsGroups = [
    {
      title: "General",
      icon: SettingsIcon,
      settings: [
        { name: "Working Hours", value: "08:00 - 20:00" },
        { name: "Timezone", value: "Asia/Kolkata (IST)" },
        { name: "Default Priority", value: "Routine" },
      ],
    },
    {
      title: "Notifications",
      icon: BellIcon,
      settings: [
        { name: "Email Alerts", value: "Enabled" },
        { name: "SMS Alerts", value: "Disabled" },
        { name: "Push Notifications", value: "Enabled" },
      ],
    },
    {
      title: "Permissions",
      icon: ShieldIcon,
      settings: [
        { name: "Allow Self-Assignment", value: "Yes" },
        { name: "Require Approval For", value: "Stat Orders" },
      ],
    },
    {
      title: "Team",
      icon: UsersIcon,
      settings: [
        { name: "Active Staff", value: "12 members" },
        { name: "On-Call Staff", value: "3 members" },
      ],
    },
  ];

  return (
    <PageSurface>
      <PageHeader title={"Fulfillment Settings"} description={"Configure pharmacy, lab, and service fulfillment preferences"} />

      <div className="grid gap-4 md:grid-cols-2">
        {settingsGroups.map((group) => (
          <Card key={group.title}>
            <CardPanel>
              <div className="flex items-center gap-2 mb-4">
                <group.icon className="h-5 w-5 text-muted-foreground" />
                <h2 className="text-lg font-semibold">{group.title}</h2>
              </div>
              <div className="gap-y-3">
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
            </CardPanel>
          </Card>
        ))}
      </div>
    </PageSurface>
  );
}
