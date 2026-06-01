import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import {
  Bell,
  Moon,
  Shield,
  DeviceMobile,
  User,
  Globe,
  FloppyDisk,
} from "@/components/icons/hugeicons";
import { useState } from "react";
import { Button } from "@khanect/ui";
import { Card, CardContent, CardHeader, CardTitle } from "@khanect/ui";

export const Route = createLazyFileRoute("/_authenticated/_facilities/facilities/settings")({
  component: FacilitiesSettingsPage,
  pendingComponent: ContentSkeleton,
});

function FacilitiesSettingsPage() {
  const [notifications, setNotifications] = useState({
    push: true,
    email: false,
    sms: true,
  });

  const [preferences, setPreferences] = useState({
    darkMode: false,
    compactView: false,
  });

  return (
    <div className="flex flex-col gap-6 p-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="text-muted-foreground mt-1">Manage your preferences and account settings</p>
      </div>

      <div className="flex max-w-2xl flex-col gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-3">
              <Bell className="h-5 w-5 text-primary" />
              Notifications
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-sm">Push notifications</span>
              <input
                type="checkbox"
                checked={notifications.push}
                onChange={(e) => setNotifications((p) => ({ ...p, push: e.target.checked }))}
              />
            </label>
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-sm">Email notifications</span>
              <input
                type="checkbox"
                checked={notifications.email}
                onChange={(e) => setNotifications((p) => ({ ...p, email: e.target.checked }))}
              />
            </label>
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-sm">SMS alerts</span>
              <input
                type="checkbox"
                checked={notifications.sms}
                onChange={(e) => setNotifications((p) => ({ ...p, sms: e.target.checked }))}
              />
            </label>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-3">
              <Moon className="h-5 w-5 text-primary" />
              Appearance
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-sm">Dark mode</span>
              <input
                type="checkbox"
                checked={preferences.darkMode}
                onChange={(e) => setPreferences((p) => ({ ...p, darkMode: e.target.checked }))}
              />
            </label>
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-sm">Compact view</span>
              <input
                type="checkbox"
                checked={preferences.compactView}
                onChange={(e) => setPreferences((p) => ({ ...p, compactView: e.target.checked }))}
              />
            </label>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-3">
              <User className="h-5 w-5 text-primary" />
              Account
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <Button variant="outline" className="w-full justify-start gap-3">
              <Shield className="text-muted-foreground" data-icon="inline-start" />
              <span className="text-sm">Change password</span>
            </Button>
            <Button variant="outline" className="w-full justify-start gap-3">
              <DeviceMobile className="text-muted-foreground" data-icon="inline-start" />
              <span className="text-sm">Update phone number</span>
            </Button>
            <Button variant="outline" className="w-full justify-start gap-3">
              <Globe className="text-muted-foreground" data-icon="inline-start" />
              <span className="text-sm">Language preferences</span>
            </Button>
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button className="gap-2 px-6 py-3">
            <FloppyDisk data-icon="inline-start" />
            Save Changes
          </Button>
        </div>
      </div>
    </div>
  );
}
