import { createLazyFileRoute } from "@tanstack/react-router";
import { useState, useEffect, useCallback } from "react";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { Card, CardPanel, CardHeader } from "@khanect/ui";
import { Button } from "@khanect/ui";
import { Input } from "@khanect/ui";
import { Label } from "@khanect/ui";
import { Switch } from "@khanect/ui";
import { Separator } from "@khanect/ui";
import { cn } from "@khanect/ui";
import {
  BellIcon,
  CheckIcon,
  MoonIcon,
  PaletteIcon,
  RotateCcwIcon,
  SettingsIcon,
  ShieldIcon,
  SunIcon,
  TriangleAlertIcon,
  XIcon,
} from "lucide-react";
import { useTheme } from "@/lib/theme";
import {
  AlertDialog,
  AlertDialogClose,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogPopup,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@khanect/ui";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";

const STORAGE_KEY = "khanect-platform-settings-v2";

interface PersistedPlatformSettings {
  platformName: string;
  supportEmail: string;
  emailNotifications: boolean;
  newHospitalAlerts: boolean;
  requireMfa: boolean;
  autoLogout: boolean;
}

const DEFAULT_SETTINGS: PersistedPlatformSettings = {
  platformName: "Khanect OMNI Health",
  supportEmail: "support@khanect.com",
  emailNotifications: true,
  newHospitalAlerts: true,
  requireMfa: false,
  autoLogout: true,
};

function loadSettings(): PersistedPlatformSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    // ignore parse errors
  }
  return { ...DEFAULT_SETTINGS };
}

function saveSettings(settings: PersistedPlatformSettings) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // ignore storage errors
  }
}

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export const Route = createLazyFileRoute("/_platform/platform/settings")({
  component: PlatformSettingsPage,
  pendingComponent: ContentSkeleton,
});

function PlatformSettingsPage() {
  const { isDark, setIsDark } = useTheme();
  const [settings, setSettings] = useState<PersistedPlatformSettings>(loadSettings);
  const [saved, setSaved] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [resetDialogOpen, setResetDialogOpen] = useState(false);

  useEffect(() => {
    const current = loadSettings();
    setHasChanges(JSON.stringify(settings) !== JSON.stringify(current));
  }, [settings]);

  const update = useCallback(
    <K extends keyof PersistedPlatformSettings>(key: K, value: PersistedPlatformSettings[K]) => {
      setSettings((prev) => ({ ...prev, [key]: value }));
      if (key === "supportEmail") {
        setEmailError(null);
      }
    },
    [],
  );

  const handleSave = () => {
    if (!isValidEmail(settings.supportEmail)) {
      setEmailError("Please enter a valid email address");
      return;
    }
    saveSettings(settings);
    setSaved(true);
    setHasChanges(false);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleCancel = () => {
    setSettings(loadSettings());
    setEmailError(null);
  };

  const handleResetToDefaults = () => {
    setSettings({ ...DEFAULT_SETTINGS });
    saveSettings({ ...DEFAULT_SETTINGS });
    setResetDialogOpen(false);
    setSaved(true);
    setHasChanges(false);
    setTimeout(() => setSaved(false), 2000);
  };

  const SectionHeader = ({
    icon: Icon,
    title,
    subtitle,
  }: {
    icon: typeof SettingsIcon;
    title: string;
    subtitle: string;
  }) => (
    <div className="flex items-center gap-2">
      <Icon className="size-5 text-muted-foreground" />
      <div>
        <h3 className="text-base font-semibold">{title}</h3>
        <p className="text-sm text-muted-foreground">{subtitle}</p>
      </div>
    </div>
  );

  return (
    <PageSurface className="max-w-2xl">
      <PageHeader title="Platform Settings" description="Manage global platform configuration" />

      {/* General Settings */}
      <Card>
        <CardHeader>
          <SectionHeader
            icon={SettingsIcon}
            title="General"
            subtitle="Basic platform configuration"
          />
        </CardHeader>
        <CardPanel className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="platform-name">Platform Name</Label>
            <Input
              id="platform-name"
              value={settings.platformName}
              onChange={(e) => update("platformName", e.target.value)}
              placeholder="Enter platform name"
              data-testid="platform-name-input"
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="support-email">Support Email</Label>
            <Input
              id="support-email"
              type="email"
              value={settings.supportEmail}
              onChange={(e) => update("supportEmail", e.target.value)}
              placeholder="support@example.com"
              aria-invalid={!!emailError}
              data-testid="support-email-input"
            />
            {emailError ? (
              <p className="text-sm text-destructive" data-testid="email-error">
                {emailError}
              </p>
            ) : null}
          </div>
        </CardPanel>
      </Card>

      {/* Notifications */}
      <Card>
        <CardHeader>
          <SectionHeader
            icon={BellIcon}
            title="Notifications"
            subtitle="Global notification settings"
          />
        </CardHeader>
        <CardPanel className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div className="flex flex-col gap-0.5">
              <Label htmlFor="email-notifications" className="text-sm font-medium">
                Email Notifications
              </Label>
              <span className="text-xs text-muted-foreground">
                Send email alerts for critical events
              </span>
            </div>
            <Switch
              id="email-notifications"
              checked={settings.emailNotifications}
              onCheckedChange={(v) => update("emailNotifications", v)}
              data-testid="email-notifications-switch"
            />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div className="flex flex-col gap-0.5">
              <Label htmlFor="new-hospital-alerts" className="text-sm font-medium">
                New Hospital Alerts
              </Label>
              <span className="text-xs text-muted-foreground">
                Notify when new hospitals are registered
              </span>
            </div>
            <Switch
              id="new-hospital-alerts"
              checked={settings.newHospitalAlerts}
              onCheckedChange={(v) => update("newHospitalAlerts", v)}
              data-testid="new-hospital-alerts-switch"
            />
          </div>
        </CardPanel>
      </Card>

      {/* Security */}
      <Card>
        <CardHeader>
          <SectionHeader
            icon={ShieldIcon}
            title="Security"
            subtitle="Security and access settings"
          />
        </CardHeader>
        <CardPanel className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div className="flex flex-col gap-0.5">
              <Label htmlFor="require-mfa" className="text-sm font-medium">
                Require MFA
              </Label>
              <span className="text-xs text-muted-foreground">
                Require two-factor authentication for all users
              </span>
            </div>
            <Switch
              id="require-mfa"
              checked={settings.requireMfa}
              onCheckedChange={(v) => update("requireMfa", v)}
              data-testid="require-mfa-switch"
            />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div className="flex flex-col gap-0.5">
              <Label htmlFor="auto-logout" className="text-sm font-medium">
                Auto Logout
              </Label>
              <span className="text-xs text-muted-foreground">
                Automatically log out inactive users
              </span>
            </div>
            <Switch
              id="auto-logout"
              checked={settings.autoLogout}
              onCheckedChange={(v) => update("autoLogout", v)}
              data-testid="auto-logout-switch"
            />
          </div>
        </CardPanel>
      </Card>

      {/* Appearance */}
      <Card>
        <CardHeader>
          <SectionHeader
            icon={PaletteIcon}
            title="Appearance"
            subtitle="Customize platform appearance"
          />
        </CardHeader>
        <CardPanel className="flex flex-col gap-5">
          {/* Dark mode */}
          <div className="flex items-center justify-between">
            <div className="flex flex-col gap-0.5">
              <Label htmlFor="dark-mode" className="text-sm font-medium">
                Dark Mode
              </Label>
              <span className="text-xs text-muted-foreground">
                Toggle between light and dark interface
              </span>
            </div>
            <div className="flex items-center gap-2">
              <SunIcon
                className={cn(
                  "size-4",
                  !isDark ? "text-muted-foreground" : "text-muted-foreground",
                )}
              />
              <Switch
                id="dark-mode"
                checked={isDark}
                onCheckedChange={setIsDark}
                data-testid="dark-mode-switch"
              />
              <MoonIcon
                className={cn("size-4", isDark ? "text-primary" : "text-muted-foreground")}
              />
            </div>
          </div>

          <p className="text-xs text-muted-foreground">
            Palette is locked to the official taupe preset (light/dark only).
          </p>
        </CardPanel>
      </Card>

      {/* Unsaved changes banner */}
      {hasChanges && (
        <div
          className="flex items-center gap-3 rounded-lg border border-border/30 bg-muted p-3 text-sm"
          data-testid="unsaved-changes-banner"
        >
          <TriangleAlertIcon className="size-4 text-muted-foreground shrink-0" />
          <span className="flex-1">You have unsaved changes. Save or cancel before leaving.</span>
          <Button variant="outline" size="sm" onClick={handleCancel}>
            <XIcon data-icon="inline-start" />
            Discard
          </Button>
          <Button size="sm" onClick={handleSave}>
            <CheckIcon data-icon="inline-start" />
            Save
          </Button>
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center justify-between">
        <AlertDialog open={resetDialogOpen} onOpenChange={setResetDialogOpen}>
          <AlertDialogTrigger
            render={
              <Button
                variant="ghost"
                size="sm"
                className="text-muted-foreground hover:text-destructive"
              />
            }
          >
            <RotateCcwIcon data-icon="inline-start" />
            Reset to defaults
          </AlertDialogTrigger>
          <AlertDialogPopup>
            <AlertDialogHeader>
              <AlertDialogTitle>Reset to defaults?</AlertDialogTitle>
              <AlertDialogDescription>
                This will reset all platform settings to their default values. This action cannot be
                undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogClose render={<Button variant="outline" />}>Cancel</AlertDialogClose>
              <Button variant="destructive" onClick={handleResetToDefaults}>
                Reset
              </Button>
            </AlertDialogFooter>
          </AlertDialogPopup>
        </AlertDialog>
        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={handleCancel} disabled={!hasChanges}>
            <XIcon data-icon="inline-start" />
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={!hasChanges} data-testid="save-platform-settings">
            {saved ? <CheckIcon data-icon="inline-end" /> : null}
            {saved ? "Saved" : "Save Changes"}
          </Button>
        </div>
      </div>
    </PageSurface>
  );
}
