import { createLazyFileRoute } from "@tanstack/react-router";
import { useState, useEffect, useCallback } from "react";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { Card, CardContent, CardHeader } from "@khanect/ui";
import { Button } from "@khanect/ui";
import { Input } from "@khanect/ui";
import { Label } from "@khanect/ui";
import { Switch } from "@khanect/ui";
import { Separator } from "@khanect/ui";
import { cn } from "@khanect/ui";
import {
  Gear,
  Bell,
  Shield,
  Palette,
  Check,
  X,
  Moon,
  Sun,
  ArrowLeft,
  Warning,
} from "@/components/icons/hugeicons";
import { useTheme, type AccentColor } from "@/lib/theme";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
} from "@khanect/ui";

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

const ACCENT_OPTIONS: { value: AccentColor; label: string; bgClass: string }[] = [
  { value: "emerald", label: "Emerald", bgClass: "bg-emerald-500" },
  { value: "sky", label: "Sky", bgClass: "bg-sky-500" },
  { value: "teal", label: "Teal", bgClass: "bg-teal-500" },
];

export const Route = createLazyFileRoute("/_platform/platform/settings")({
  component: PlatformSettingsPage,
  pendingComponent: ContentSkeleton,
});

function PlatformSettingsPage() {
  const { accent, setAccent, isDark, setIsDark } = useTheme();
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
    icon: typeof Gear;
    title: string;
    subtitle: string;
  }) => (
    <div className="flex items-center gap-2">
      <Icon className="size-5 text-muted-foreground" weight="duotone" />
      <div>
        <h3 className="text-base font-semibold">{title}</h3>
        <p className="text-sm text-muted-foreground">{subtitle}</p>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col gap-6 p-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Platform Settings</h1>
        <p className="text-muted-foreground mt-1">Manage global platform configuration</p>
      </div>

      {/* General Settings */}
      <Card>
        <CardHeader>
          <SectionHeader icon={Gear} title="General" subtitle="Basic platform configuration" />
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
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
        </CardContent>
      </Card>

      {/* Notifications */}
      <Card>
        <CardHeader>
          <SectionHeader
            icon={Bell}
            title="Notifications"
            subtitle="Global notification settings"
          />
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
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
        </CardContent>
      </Card>

      {/* Security */}
      <Card>
        <CardHeader>
          <SectionHeader icon={Shield} title="Security" subtitle="Security and access settings" />
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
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
        </CardContent>
      </Card>

      {/* Appearance */}
      <Card>
        <CardHeader>
          <SectionHeader
            icon={Palette}
            title="Appearance"
            subtitle="Customize platform appearance"
          />
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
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
              <Sun className={cn("size-4", !isDark ? "text-warning" : "text-muted-foreground")} />
              <Switch
                id="dark-mode"
                checked={isDark}
                onCheckedChange={setIsDark}
                data-testid="dark-mode-switch"
              />
              <Moon className={cn("size-4", isDark ? "text-primary" : "text-muted-foreground")} />
            </div>
          </div>

          <Separator />

          {/* Accent color */}
          <div className="flex flex-col gap-2">
            <Label className="text-sm font-medium">Accent Color</Label>
            <span className="text-xs text-muted-foreground">
              Choose the primary color theme for the platform
            </span>
            <div className="flex gap-3">
              {ACCENT_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setAccent(opt.value)}
                  className={cn(
                    "flex flex-col items-center gap-1.5 rounded-lg border p-2 transition-all",
                    accent === opt.value
                      ? "border-primary bg-primary/5 ring-1 ring-primary"
                      : "border-input hover:bg-muted",
                  )}
                  aria-pressed={accent === opt.value}
                  data-testid={`accent-${opt.value}`}
                >
                  <span className={cn("size-6 rounded-full", opt.bgClass)} aria-hidden="true" />
                  <span className="text-xs font-medium">{opt.label}</span>
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Unsaved changes banner */}
      {hasChanges && (
        <div
          className="flex items-center gap-3 rounded-lg border border-warning/30 bg-warning/10 p-3 text-sm"
          data-testid="unsaved-changes-banner"
        >
          <Warning className="size-4 text-warning shrink-0" />
          <span className="flex-1">You have unsaved changes. Save or cancel before leaving.</span>
          <Button variant="outline" size="sm" onClick={handleCancel}>
            <X data-icon="inline-start" />
            Discard
          </Button>
          <Button size="sm" onClick={handleSave}>
            <Check data-icon="inline-start" />
            Save
          </Button>
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center justify-between">
        <Dialog open={resetDialogOpen} onOpenChange={setResetDialogOpen}>
          <DialogTrigger>
            <Button
              variant="ghost"
              size="sm"
              className="text-muted-foreground hover:text-destructive"
            >
              <ArrowLeft data-icon="inline-start" />
              Reset to defaults
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Reset to defaults?</DialogTitle>
              <DialogDescription>
                This will reset all platform settings to their default values. This action cannot be
                undone.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setResetDialogOpen(false)}>
                Cancel
              </Button>
              <Button variant="destructive" onClick={handleResetToDefaults}>
                Reset
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={handleCancel} disabled={!hasChanges}>
            <X data-icon="inline-start" />
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={!hasChanges} data-testid="save-platform-settings">
            {saved ? <Check data-icon="inline-end" /> : null}
            {saved ? "Saved" : "Save Changes"}
          </Button>
        </div>
      </div>
    </div>
  );
}
