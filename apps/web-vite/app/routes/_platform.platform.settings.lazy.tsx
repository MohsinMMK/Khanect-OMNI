import { createLazyFileRoute } from "@tanstack/react-router";
import { useState, useEffect, useCallback, type ReactNode } from "react";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import {
  Alert,
  AlertAction,
  AlertDescription,
  Button,
  Field,
  FieldError,
  FieldLabel,
  Frame,
  FrameDescription,
  FrameHeader,
  FramePanel,
  FrameTitle,
  Input,
  Label,
  Separator,
  Switch,
  cn,
} from "@khanect/ui";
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

/** coss settings section (p-frame-1): frame header with icon and description above its panel. */
function SettingsSection({
  icon: Icon,
  title,
  description,
  children,
}: {
  icon: typeof SettingsIcon;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <Frame>
      <FrameHeader>
        <FrameTitle role="heading" aria-level={2} className="flex items-center gap-2">
          <Icon className="size-4 text-muted-foreground" aria-hidden="true" />
          {title}
        </FrameTitle>
        <FrameDescription>{description}</FrameDescription>
      </FrameHeader>
      <FramePanel className="flex flex-col gap-4">{children}</FramePanel>
    </Frame>
  );
}

/** Label and description on the left, the control on the right (coss switch with description). */
function SettingRow({
  id,
  label,
  description,
  children,
}: {
  id: string;
  label: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex flex-col gap-1">
        <Label htmlFor={id}>{label}</Label>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
      {children}
    </div>
  );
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

  return (
    <PageSurface className="max-w-2xl">
      <PageHeader title="Platform Settings" description="Manage global platform configuration" />

      <SettingsSection icon={SettingsIcon} title="General" description="Basic platform configuration">
        <Field>
          <FieldLabel>Platform Name</FieldLabel>
          <Input
            id="platform-name"
            value={settings.platformName}
            onChange={(e) => update("platformName", e.target.value)}
            placeholder="Enter platform name"
            data-testid="platform-name-input"
          />
        </Field>
        <Field invalid={!!emailError}>
          <FieldLabel>Support Email</FieldLabel>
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
            <FieldError match data-testid="email-error">
              {emailError}
            </FieldError>
          ) : null}
        </Field>
      </SettingsSection>

      <SettingsSection icon={BellIcon} title="Notifications" description="Global notification settings">
        <SettingRow
          id="email-notifications"
          label="Email Notifications"
          description="Send email alerts for critical events"
        >
          <Switch
            id="email-notifications"
            checked={settings.emailNotifications}
            onCheckedChange={(v) => update("emailNotifications", v)}
            data-testid="email-notifications-switch"
          />
        </SettingRow>
        <Separator />
        <SettingRow
          id="new-hospital-alerts"
          label="New Hospital Alerts"
          description="Notify when new hospitals are registered"
        >
          <Switch
            id="new-hospital-alerts"
            checked={settings.newHospitalAlerts}
            onCheckedChange={(v) => update("newHospitalAlerts", v)}
            data-testid="new-hospital-alerts-switch"
          />
        </SettingRow>
      </SettingsSection>

      <SettingsSection icon={ShieldIcon} title="Security" description="Security and access settings">
        <SettingRow
          id="require-mfa"
          label="Require MFA"
          description="Require two-factor authentication for all users"
        >
          <Switch
            id="require-mfa"
            checked={settings.requireMfa}
            onCheckedChange={(v) => update("requireMfa", v)}
            data-testid="require-mfa-switch"
          />
        </SettingRow>
        <Separator />
        <SettingRow
          id="auto-logout"
          label="Auto Logout"
          description="Automatically log out inactive users"
        >
          <Switch
            id="auto-logout"
            checked={settings.autoLogout}
            onCheckedChange={(v) => update("autoLogout", v)}
            data-testid="auto-logout-switch"
          />
        </SettingRow>
      </SettingsSection>

      <SettingsSection icon={PaletteIcon} title="Appearance" description="Customize platform appearance">
        <SettingRow
          id="dark-mode"
          label="Dark Mode"
          description="Toggle between light and dark interface"
        >
          <div className="flex items-center gap-2">
            <SunIcon className="size-4 text-muted-foreground" aria-hidden="true" />
            <Switch
              id="dark-mode"
              checked={isDark}
              onCheckedChange={setIsDark}
              data-testid="dark-mode-switch"
            />
            <MoonIcon
              className={cn("size-4", isDark ? "text-primary" : "text-muted-foreground")}
              aria-hidden="true"
            />
          </div>
        </SettingRow>
        <p className="text-xs text-muted-foreground">
          Palette is locked to the official taupe preset (light/dark only).
        </p>
      </SettingsSection>

      {hasChanges && (
        <Alert data-testid="unsaved-changes-banner">
          <TriangleAlertIcon />
          <AlertDescription>You have unsaved changes. Save or cancel before leaving.</AlertDescription>
          <AlertAction>
            <Button variant="outline" size="sm" onClick={handleCancel}>
              <XIcon data-icon="inline-start" />
              Discard
            </Button>
            <Button size="sm" onClick={handleSave}>
              <CheckIcon data-icon="inline-start" />
              Save
            </Button>
          </AlertAction>
        </Alert>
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
