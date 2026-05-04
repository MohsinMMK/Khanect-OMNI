"use client";

import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useState, useRef, useCallback } from "react";
import {
  User,
  Gear,
  Palette,
  Bell,
  Clock,
  Code,
  Sparkle,
  Check,
  Envelope,
  CalendarCheck,
  Flask,
  Database,
  ShieldCheck,
} from "@/components/icons/phosphor";
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  cn,
  Label,
  Switch,
  Input,
  Button,
} from "@khanect/ui";
import { useAppForm } from "../components/forms/form-hook";
import { FieldGroup } from "../components/forms/field";
import { UpdateProfileInputSchema } from "@khanect/data-layer";
import { updateProfileServerFn, getProfileServerFn } from "../lib/server-fns/settings";
import { useTheme, type AccentColor } from "../lib/theme";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/_admin/settings")({
  loader: async () => {
    return null;
  },
  component: SettingsPage,
});

const ACCENT_COLORS: { value: AccentColor; label: string; color: string }[] = [
  { value: "emerald", label: "Emerald", color: "oklch(0.696 0.17 162.48)" },
  { value: "sky", label: "Sky", color: "oklch(0.715 0.143 215.221)" },
  { value: "teal", label: "Teal", color: "oklch(0.696 0.14 194.768)" },
];

const SETTINGS_NAV = [
  { id: "account", label: "Account", icon: User },
  { id: "general", label: "General", icon: Gear },
  { id: "appearance", label: "Appearance", icon: Palette },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "reminders", label: "Reminders", icon: Clock },
  { id: "integrations", label: "Integrations", icon: Code },
  { id: "upgrade", label: "Upgrade to Pro", icon: Sparkle, highlight: true },
];

const FONT_STYLES = [
  { id: "sans", label: "Default", preview: "Ag" },
  { id: "rounded", label: "Rounded", preview: "Ag" },
  { id: "serif", label: "Serif", preview: "Ag" },
];

function SettingsPage() {
  const [activeTab, setActiveTab] = useState("appearance");
  const { data: profile, isLoading } = useQuery({
    queryKey: ["profile"],
    queryFn: () => getProfileServerFn(),
    enabled: typeof window !== "undefined",
  });

  if (isLoading || !profile) {
    return (
      <div className="flex gap-6 p-4">
        <aside className="w-64 shrink-0">
          <div className="h-96 rounded-lg bg-muted animate-pulse" />
        </aside>
        <main className="flex-1 max-w-2xl">
          <div className="h-96 rounded-lg bg-muted animate-pulse" />
        </main>
      </div>
    );
  }

  return (
    <div className="flex gap-6 p-4">
      {/* Left sidebar - settings navigation */}
      <aside className="w-64 shrink-0">
        <div className="mb-4">
          <h2 className="text-lg font-semibold">Settings</h2>
        </div>
        <nav className="gap-y-1" role="tablist">
          {SETTINGS_NAV.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isActive
                    ? "bg-muted text-foreground"
                    : "text-muted-foreground hover:bg-muted/50 hover:text-foreground",
                  item.highlight && !isActive && "text-warning",
                )}
                role="tab"
                aria-selected={isActive}
                aria-controls={`${item.id}-panel`}
              >
                <Icon className="size-4" />
                <span className="text-sm">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Right content */}
      <main className="flex-1 max-w-2xl" role="tabpanel" id={`${activeTab}-panel`}>
        {activeTab === "account" && <AccountSettings profile={profile} />}
        {activeTab === "appearance" && <AppearanceSettings />}
        {activeTab === "general" && (
          <GeneralSettings />
        )}
        {activeTab === "notifications" && (
          <NotificationSettings />
        )}
        {activeTab === "reminders" && (
          <ReminderSettings />
        )}
        {activeTab === "integrations" && (
          <IntegrationSettings />
        )}
        {activeTab === "upgrade" && (
          <UpgradeSettings />
        )}
      </main>
    </div>
  );
}

// Account Settings Section
function AccountSettings({ profile }: { profile: { fullName: string; email?: string } }) {
  const [saved, setSaved] = useState(false);

  const mutation = useMutation({
    mutationFn: (data: unknown) => updateProfileServerFn({ data }),
    onSuccess: () => {
      setSaved(true);
      toast.success("Profile saved successfully");
      setTimeout(() => setSaved(false), 3000);
    },
  });

  const form = useAppForm({
    defaultValues: {
      fullName: profile.fullName ?? "",
    },
    validators: {
      onChange: UpdateProfileInputSchema,
    },
    onSubmit: async ({ value }) => {
      await mutation.mutateAsync(value);
    },
  });

  return (
    <div className="gap-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Account</h1>
        <p className="text-sm text-muted-foreground">Manage your account settings and profile</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Profile Information</CardTitle>
          <CardDescription>Update your profile details</CardDescription>
        </CardHeader>
        <CardContent className="gap-y-4">
          {mutation.error && (
            <Alert variant="destructive">
              <AlertTitle>Update failed</AlertTitle>
              <AlertDescription>{mutation.error.message}</AlertDescription>
            </Alert>
          )}

          {saved && (
            <Alert>
              <AlertTitle>Saved</AlertTitle>
              <AlertDescription>Profile updated successfully.</AlertDescription>
            </Alert>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              form.handleSubmit();
            }}
            className="gap-y-4"
          >
            <FieldGroup>
              <form.AppField name="fullName">
                {(field) => <field.TextField label="Name" placeholder="Enter your name" />}
              </form.AppField>
            </FieldGroup>

            <form.AppForm>
              <form.SubmitButton label="Save Changes" loadingLabel="Saving..." />
            </form.AppForm>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

// Radio group hook for mutually exclusive button groups (WAI-ARIA APG pattern)
function useRadioGroup<T extends string>(items: T[], selected: T, onSelect: (v: T) => void) {
  const refs = useRef<Map<T, HTMLButtonElement | null>>(new Map());

  const setRef = useCallback((value: T) => (el: HTMLButtonElement | null) => {
    refs.current.set(value, el);
  }, []);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    const idx = items.indexOf(selected);
    let nextIdx = idx;

    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      nextIdx = (idx + 1) % items.length;
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      nextIdx = (idx - 1 + items.length) % items.length;
    } else if (e.key === "Home") {
      e.preventDefault();
      nextIdx = 0;
    } else if (e.key === "End") {
      e.preventDefault();
      nextIdx = items.length - 1;
    }

    if (nextIdx !== idx) {
      const nextValue = items[nextIdx];
      onSelect(nextValue);
      requestAnimationFrame(() => refs.current.get(nextValue)?.focus());
    }
  }, [items, selected, onSelect]);

  const getRadioProps = useCallback((value: T) => ({
    role: "radio" as const,
    "aria-checked": selected === value,
    tabIndex: selected === value ? (0 as const) : (-1 as const),
    ref: setRef(value),
  }), [selected, setRef]);

  return { handleKeyDown, getRadioProps };
}

// Appearance Settings Section
function AppearanceSettings() {
  const { accent, setAccent, isDark, setIsDark } = useTheme();
  const [selectedFont, setSelectedFont] = useState("sans");



  return (
    <div className="gap-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Appearance</h1>
        <p className="text-sm text-muted-foreground">Customize your UI theme and preferences</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Theme</CardTitle>
          <CardDescription>Choose your preferred theme</CardDescription>
        </CardHeader>
        <CardContent>
          <ThemeRadioGroup isDark={isDark} setIsDark={setIsDark} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Accent Color</CardTitle>
          <CardDescription>Choose your preferred accent color</CardDescription>
        </CardHeader>
        <CardContent>
          <AccentRadioGroup accent={accent} setAccent={setAccent} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Font Style</CardTitle>
          <CardDescription>Choose your preferred font style</CardDescription>
        </CardHeader>
        <CardContent>
          <FontRadioGroup selectedFont={selectedFont} setSelectedFont={setSelectedFont} />
        </CardContent>
      </Card>
    </div>
  );
}

// Accent Color Radio Group (WAI-ARIA APG radiogroup pattern)
function AccentRadioGroup({
  accent,
  setAccent,
}: {
  accent: AccentColor;
  setAccent: (v: AccentColor) => void;
}) {
  const items = ACCENT_COLORS.map((c) => c.value);
  const { handleKeyDown, getRadioProps } = useRadioGroup(items, accent, setAccent);

  return (
    <div
      className="flex gap-3"
      role="radiogroup"
      aria-label="Accent color"
      onKeyDown={handleKeyDown}
    >
      {ACCENT_COLORS.map((color) => (
        <button
          key={color.value}
          onClick={() => setAccent(color.value)}
          className={cn(
            "size-10 rounded-full border-2 transition-all",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            accent === color.value
              ? "border-primary ring-2 ring-primary ring-offset-2 ring-offset-background"
              : "border-transparent hover:scale-110",
          )}
          style={{ backgroundColor: color.color }}
          title={color.label}
          {...getRadioProps(color.value)}
        />
      ))}
    </div>
  );
}

// Font Style Radio Group (WAI-ARIA APG radiogroup pattern)
function FontRadioGroup({
  selectedFont,
  setSelectedFont,
}: {
  selectedFont: string;
  setSelectedFont: (v: string) => void;
}) {
  const items = FONT_STYLES.map((f) => f.id);
  const { handleKeyDown, getRadioProps } = useRadioGroup(items, selectedFont, setSelectedFont);

  return (
    <div
      className="flex gap-4"
      role="radiogroup"
      aria-label="Font style"
      onKeyDown={handleKeyDown}
    >
      {FONT_STYLES.map((font) => (
        <button
          key={font.id}
          onClick={() => setSelectedFont(font.id)}
          className={cn(
            "flex flex-col items-center gap-2 px-6 py-4 rounded-lg border-2 transition-all",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            selectedFont === font.id
              ? "border-primary bg-primary/5"
              : "border-border bg-card hover:border-muted-foreground/50",
          )}
          {...getRadioProps(font.id)}
        >
          <span
            className="text-2xl font-medium"
            style={{
              fontFamily:
                font.id === "sans"
                  ? "system-ui, sans-serif"
                  : font.id === "rounded"
                    ? "system-ui, sans-serif"
                    : "Georgia, serif",
              fontWeight: font.id === "rounded" ? 500 : 400,
            }}
          >
            {font.preview}
          </span>
          <span className="text-xs text-muted-foreground">{font.label}</span>
        </button>
      ))}
    </div>
  );
}

// Theme Radio Group (WAI-ARIA APG radiogroup pattern)
function ThemeRadioGroup({
  isDark,
  setIsDark,
}: {
  isDark: boolean;
  setIsDark: (v: boolean) => void;
}) {
  type ThemeValue = "light" | "dark" | "system";
  const items: ThemeValue[] = ["light", "dark", "system"];
  // System is never persistently selected in current implementation;
  // it applies the system preference immediately and stores as light/dark.
  const selected: ThemeValue = isDark ? "dark" : "light";

  const { handleKeyDown, getRadioProps } = useRadioGroup(items, selected, (value) => {
    if (value === "system") {
      setIsDark(window.matchMedia("(prefers-color-scheme: dark)").matches);
    } else {
      setIsDark(value === "dark");
    }
  });

  return (
    <div
      className="grid grid-cols-3 gap-4"
      role="radiogroup"
      aria-label="Theme"
      onKeyDown={handleKeyDown}
    >
      {items.map((theme) => (
        <ThemeCard
          key={theme}
          theme={theme}
          label={theme.charAt(0).toUpperCase() + theme.slice(1)}
          isSelected={selected === theme}
          onClick={() => {
            if (theme === "system") {
              setIsDark(window.matchMedia("(prefers-color-scheme: dark)").matches);
            } else {
              setIsDark(theme === "dark");
            }
          }}
          radioProps={getRadioProps(theme)}
        />
      ))}
    </div>
  );
}

// Theme Card Component
function ThemeCard({
  theme,
  label,
  isSelected,
  onClick,
  radioProps,
}: {
  theme: "light" | "dark" | "system";
  label: string;
  isSelected: boolean;
  onClick: () => void;
  radioProps: ReturnType<ReturnType<typeof useRadioGroup<string>>["getRadioProps"]>;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "relative rounded-lg border-2 p-3 text-left transition-all",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        isSelected
          ? "border-primary bg-primary/5"
          : "border-border bg-card hover:border-muted-foreground/50",
      )}
      {...radioProps}
    >
      {/* Theme preview */}
      <div
        className={cn(
          "aspect-video rounded-md mb-3 border",
          theme === "light" && "bg-background border-border",
          theme === "dark" && "bg-foreground border-border",
          theme === "system" && "bg-gradient-to-r from-background to-foreground border-border",
        )}
      >
        {/* Mock content lines */}
        <div className="p-2 gap-y-1.5">
          <div
            className={cn(
              "h-1.5 rounded w-3/4",
              theme === "light" && "bg-muted",
              theme === "dark" && "bg-muted-foreground",
              theme === "system" && "bg-muted",
            )}
          />
          <div
            className={cn(
              "h-1.5 rounded w-1/2",
              theme === "light" && "bg-muted",
              theme === "dark" && "bg-muted-foreground",
              theme === "system" && "bg-muted",
            )}
          />
        </div>
      </div>

      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">{label}</span>
        {isSelected && <Check className="size-4 text-primary" />}
      </div>
    </button>
  );
}

const LS_SETTINGS_KEY = "khanect:admin-settings";

function loadAdminSettings(): Record<string, unknown> {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(LS_SETTINGS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return {};
}

function saveAdminSettings(settings: Record<string, unknown>) {
  if (typeof window === "undefined") return;
  localStorage.setItem(LS_SETTINGS_KEY, JSON.stringify(settings));
}

function useAdminSetting<T>(key: string, defaultValue: T): [T, (v: T) => void] {
  const [value, setValue] = useState<T>(() => {
    const stored = loadAdminSettings();
    return (stored[key] as T) ?? defaultValue;
  });

  const update = (next: T) => {
    setValue(next);
    const stored = loadAdminSettings();
    stored[key] = next;
    saveAdminSettings(stored);
  };

  return [value, update];
}

function ToggleItem({
  id,
  label,
  description,
  checked,
  onChange,
  icon: Icon,
}: {
  id: string;
  label: string;
  description: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  icon: typeof Bell;
}) {
  return (
    <div className="flex items-center justify-between py-3">
      <div className="flex items-center gap-3">
        <div className="flex size-8 items-center justify-center rounded-md bg-muted">
          <Icon className="size-4 text-muted-foreground" />
        </div>
        <div className="flex flex-col">
          <Label htmlFor={id} className="text-sm font-medium">{label}</Label>
          <span className="text-xs text-muted-foreground">{description}</span>
        </div>
      </div>
      <Switch id={id} checked={checked} onCheckedChange={onChange} />
    </div>
  );
}

function GeneralSettings() {
  const [language, setLanguage] = useAdminSetting("general.language", "en");
  const [timezone, setTimezone] = useAdminSetting("general.timezone", "Asia/Kolkata");

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">General</h1>
        <p className="text-sm text-muted-foreground">General application settings</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Regional</CardTitle>
          <CardDescription>Language and timezone preferences</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="lang">Language</Label>
            <select
              id="lang"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="h-10 rounded-md border border-input bg-background px-3 text-sm outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/20"
            >
              <option value="en">English</option>
              <option value="hi">Hindi</option>
              <option value="te">Telugu</option>
            </select>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="tz">Timezone</Label>
            <select
              id="tz"
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="h-10 rounded-md border border-input bg-background px-3 text-sm outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/20"
            >
              <option value="Asia/Kolkata">India Standard Time (IST)</option>
              <option value="Asia/Dubai">Gulf Standard Time (GST)</option>
              <option value="UTC">UTC</option>
            </select>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function NotificationSettings() {
  const [emailAppts, setEmailAppts] = useAdminSetting("notif.emailAppointments", true);
  const [emailBilling, setEmailBilling] = useAdminSetting("notif.emailBilling", true);
  const [emailAlerts, setEmailAlerts] = useAdminSetting("notif.emailAlerts", false);
  const [pushAppts, setPushAppts] = useAdminSetting("notif.pushAppointments", true);
  const [pushAlerts, setPushAlerts] = useAdminSetting("notif.pushAlerts", true);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Notifications</h1>
        <p className="text-sm text-muted-foreground">Manage your notification preferences</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Email Notifications</CardTitle>
          <CardDescription>Choose which events trigger an email</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col">
          <ToggleItem
            id="email-appts"
            label="Appointments"
            description="New, cancelled, or rescheduled appointments"
            checked={emailAppts}
            onChange={setEmailAppts}
            icon={CalendarCheck}
          />
          <ToggleItem
            id="email-billing"
            label="Billing"
            description="Payment receipts and invoice updates"
            checked={emailBilling}
            onChange={setEmailBilling}
            icon={Envelope}
          />
          <ToggleItem
            id="email-alerts"
            label="System Alerts"
            description="Security and compliance alerts"
            checked={emailAlerts}
            onChange={setEmailAlerts}
            icon={ShieldCheck}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Push Notifications</CardTitle>
          <CardDescription>In-app and browser push notifications</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col">
          <ToggleItem
            id="push-appts"
            label="Appointments"
            description="Upcoming appointment reminders"
            checked={pushAppts}
            onChange={setPushAppts}
            icon={CalendarCheck}
          />
          <ToggleItem
            id="push-alerts"
            label="System Alerts"
            description="Real-time operational alerts"
            checked={pushAlerts}
            onChange={setPushAlerts}
            icon={Bell}
          />
        </CardContent>
      </Card>
    </div>
  );
}

function ReminderSettings() {
  const [apptReminder, setApptReminder] = useAdminSetting("reminder.apptHours", 24);
  const [medReminder, setMedReminder] = useAdminSetting("reminder.medHours", 12);
  const [taskReminder, setTaskReminder] = useAdminSetting("reminder.taskHours", 2);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Reminders</h1>
        <p className="text-sm text-muted-foreground">Configure reminder lead times</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Reminder Timing</CardTitle>
          <CardDescription>How far in advance to send reminders</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="appt-reminder">Appointment reminders</Label>
            <select
              id="appt-reminder"
              value={apptReminder}
              onChange={(e) => setApptReminder(Number(e.target.value))}
              className="h-10 rounded-md border border-input bg-background px-3 text-sm outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/20"
            >
              <option value={1}>1 hour before</option>
              <option value={2}>2 hours before</option>
              <option value={6}>6 hours before</option>
              <option value={12}>12 hours before</option>
              <option value={24}>24 hours before</option>
              <option value={48}>48 hours before</option>
            </select>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="med-reminder">Medication reminders</Label>
            <select
              id="med-reminder"
              value={medReminder}
              onChange={(e) => setMedReminder(Number(e.target.value))}
              className="h-10 rounded-md border border-input bg-background px-3 text-sm outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/20"
            >
              <option value={1}>1 hour before</option>
              <option value={2}>2 hours before</option>
              <option value={6}>6 hours before</option>
              <option value={12}>12 hours before</option>
              <option value={24}>24 hours before</option>
            </select>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="task-reminder">Task due reminders</Label>
            <select
              id="task-reminder"
              value={taskReminder}
              onChange={(e) => setTaskReminder(Number(e.target.value))}
              className="h-10 rounded-md border border-input bg-background px-3 text-sm outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/20"
            >
              <option value={1}>1 hour before</option>
              <option value={2}>2 hours before</option>
              <option value={4}>4 hours before</option>
              <option value={8}>8 hours before</option>
            </select>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function IntegrationSettings() {
  const [webhookUrl, setWebhookUrl] = useAdminSetting("integration.webhookUrl", "");
  const [apiKey, setApiKey] = useAdminSetting("integration.apiKey", "");
  const [enabled, setEnabled] = useAdminSetting("integration.webhookEnabled", false);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Integrations</h1>
        <p className="text-sm text-muted-foreground">Manage third-party integrations</p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Database className="size-4 text-muted-foreground" />
            <CardTitle>Webhook</CardTitle>
          </div>
          <CardDescription>Receive real-time event payloads at your endpoint</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="webhook-enabled" className="text-sm font-medium">Enable webhook</Label>
            <Switch id="webhook-enabled" checked={enabled} onCheckedChange={setEnabled} />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="webhook-url">Endpoint URL</Label>
            <Input
              id="webhook-url"
              value={webhookUrl}
              onChange={(e) => setWebhookUrl(e.target.value)}
              placeholder="https://your-service.com/webhook"
              disabled={!enabled}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Flask className="size-4 text-muted-foreground" />
            <CardTitle>API Key</CardTitle>
          </div>
          <CardDescription>For external service authentication</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="api-key">Key</Label>
            <Input
              id="api-key"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="sk_live_..."
              type="password"
            />
            <p className="text-xs text-muted-foreground">Stored locally in your browser. Rotate regularly for security.</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function UpgradeSettings() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Upgrade to Pro</h1>
        <p className="text-sm text-muted-foreground">Unlock premium features for your hospital</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="border-primary/20">
          <CardHeader>
            <CardTitle>Current Plan</CardTitle>
            <CardDescription>You are on the Standard plan</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            <div className="flex items-center gap-2 text-sm">
              <Check className="size-4 text-success" />
              <span>Up to 50 staff members</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Check className="size-4 text-success" />
              <span>Basic analytics</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Check className="size-4 text-success" />
              <span>Email support</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-primary/5 border-primary/30">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkle className="size-4 text-warning" />
              Pro Plan
            </CardTitle>
            <CardDescription>Everything in Standard, plus</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            <div className="flex items-center gap-2 text-sm">
              <Check className="size-4 text-primary" />
              <span>Unlimited staff</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Check className="size-4 text-primary" />
              <span>Advanced AI insights</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Check className="size-4 text-primary" />
              <span>Priority support</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Check className="size-4 text-primary" />
              <span>Custom integrations</span>
            </div>
            <Button className="mt-2" disabled>
              Contact Sales
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
