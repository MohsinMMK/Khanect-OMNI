import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { Gear, Bell, Shield, Palette } from "@/components/icons/phosphor";

export const Route = createLazyFileRoute("/_platform/platform/settings")({
  component: PlatformSettingsPage,
  pendingComponent: ContentSkeleton,
});

function PlatformSettingsPage() {
  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Platform Settings</h1>
        <p className="text-muted-foreground mt-1">Manage global platform configuration</p>
      </div>

      <div className="space-y-6 max-w-2xl">
        {/* General Settings */}
        <div className="rounded-xl border bg-card shadow-sm">
          <div className="p-6 border-b">
            <div className="flex items-center gap-2">
              <Gear className="h-5 w-5 text-muted-foreground" weight="duotone" />
              <h3 className="text-base font-semibold">General</h3>
            </div>
            <p className="text-sm text-muted-foreground mt-1">Basic platform configuration</p>
          </div>
          <div className="p-6 space-y-4">
            <div className="grid gap-2">
              <label className="text-sm font-medium">Platform Name</label>
              <input
                type="text"
                defaultValue="Khanect OMNI Health"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              />
            </div>
            <div className="grid gap-2">
              <label className="text-sm font-medium">Support Email</label>
              <input
                type="email"
                defaultValue="support@khanect.com"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              />
            </div>
          </div>
        </div>

        {/* Notifications */}
        <div className="rounded-xl border bg-card shadow-sm">
          <div className="p-6 border-b">
            <div className="flex items-center gap-2">
              <Bell className="h-5 w-5 text-muted-foreground" weight="duotone" />
              <h3 className="text-base font-semibold">Notifications</h3>
            </div>
            <p className="text-sm text-muted-foreground mt-1">Global notification settings</p>
          </div>
          <div className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Email Notifications</p>
                <p className="text-sm text-muted-foreground">
                  Send email alerts for critical events
                </p>
              </div>
              <input type="checkbox" defaultChecked className="h-4 w-4" />
            </div>
            <div className="border-t pt-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">New Hospital Alerts</p>
                <p className="text-sm text-muted-foreground">
                  Notify when new hospitals are registered
                </p>
              </div>
              <input type="checkbox" defaultChecked className="h-4 w-4" />
            </div>
          </div>
        </div>

        {/* Security */}
        <div className="rounded-xl border bg-card shadow-sm">
          <div className="p-6 border-b">
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-muted-foreground" weight="duotone" />
              <h3 className="text-base font-semibold">Security</h3>
            </div>
            <p className="text-sm text-muted-foreground mt-1">Security and access settings</p>
          </div>
          <div className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Require MFA</p>
                <p className="text-sm text-muted-foreground">
                  Require two-factor authentication for all users
                </p>
              </div>
              <input type="checkbox" className="h-4 w-4" />
            </div>
            <div className="border-t pt-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Auto Logout</p>
                <p className="text-sm text-muted-foreground">
                  Automatically log out inactive users
                </p>
              </div>
              <input type="checkbox" defaultChecked className="h-4 w-4" />
            </div>
          </div>
        </div>

        {/* Appearance */}
        <div className="rounded-xl border bg-card shadow-sm">
          <div className="p-6 border-b">
            <div className="flex items-center gap-2">
              <Palette className="h-5 w-5 text-muted-foreground" weight="duotone" />
              <h3 className="text-base font-semibold">Appearance</h3>
            </div>
            <p className="text-sm text-muted-foreground mt-1">Customize platform appearance</p>
          </div>
          <div className="p-6">
            <label className="text-sm font-medium">Default Theme</label>
            <div className="flex gap-2 mt-2">
              <button className="flex-1 rounded-lg border px-4 py-2 text-sm hover:bg-muted">
                Light
              </button>
              <button className="flex-1 rounded-lg border px-4 py-2 text-sm hover:bg-muted">
                Dark
              </button>
              <button className="flex-1 rounded-lg bg-primary px-4 py-2 text-sm text-primary-foreground">
                System
              </button>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2">
          <button className="rounded-lg border px-4 py-2 text-sm font-medium hover:bg-muted">
            Cancel
          </button>
          <button className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}
