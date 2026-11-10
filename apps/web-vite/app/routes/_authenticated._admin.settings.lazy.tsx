"use client";

import { createLazyFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState, useRef, useCallback } from "react";
import {
  BellIcon,
  CheckIcon,
  ClockIcon,
  CodeIcon,
  PaletteIcon,
  SettingsIcon,
  SparklesIcon,
  UserIcon,
} from "lucide-react";
import {
  Card,
  CardPanel,
  CardHeader,
  CardTitle,
  CardDescription,
  cn,
  Label,
  Button,
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@khanect/ui";
import { getProfileServerFn } from "../lib/server-fns/settings";
import { ReminderSettings } from "../components/settings/ReminderSettings";
import { NotificationSettings } from "../components/settings/NotificationSettings";
import { IntegrationSettings } from "../components/settings/IntegrationSettings";
import { AccountSettings } from "../components/settings/AccountSettings";
import { useTheme, type ThemeMode } from "../lib/theme";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_admin/settings")({
  component: SettingsPage,
});

const SETTINGS_NAV = [
  { id: "account", label: "Account", icon: UserIcon },
  { id: "general", label: "General", icon: SettingsIcon },
  { id: "appearance", label: "Appearance", icon: PaletteIcon },
  { id: "notifications", label: "Notifications", icon: BellIcon },
  { id: "reminders", label: "Reminders", icon: ClockIcon },
  { id: "integrations", label: "Integrations", icon: CodeIcon },
  { id: "upgrade", label: "Upgrade to Pro", icon: SparklesIcon, highlight: true },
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

  return (
    <PageSurface>
      <PageHeader
        title="Settings"
        description="Manage account, notifications, theme, and integration preferences."
      />
      <div className="flex flex-col gap-6 lg:flex-row">
        <aside className="shrink-0 lg:w-64">
          <nav className="flex flex-col gap-1" role="tablist" aria-label="Settings sections">
            {SETTINGS_NAV.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-2 rounded-3xl text-sm font-medium transition-colors",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    isActive
                      ? "bg-muted text-foreground"
                      : "text-muted-foreground hover:bg-muted/50 hover:text-foreground",
                    item.highlight && !isActive && "text-muted-foreground",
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

        <section className="w-full max-w-2xl flex-1" role="tabpanel" id={`${activeTab}-panel`}>
          {activeTab === "account" &&
            (isLoading ? (
              <div className="h-96 rounded-2xl bg-muted animate-pulse" />
            ) : !profile ? (
              <div className="flex h-96 items-center justify-center rounded-2xl border border-border bg-card text-muted-foreground">
                Unable to load profile
              </div>
            ) : (
              <AccountSettings profile={profile} />
            ))}
          {activeTab === "appearance" && <AppearanceSettings />}
          {activeTab === "general" && <GeneralSettings />}
          {activeTab === "notifications" && <NotificationSettings />}
          {activeTab === "reminders" && <ReminderSettingsPanel />}
          {activeTab === "integrations" && <IntegrationSettings />}
          {activeTab === "upgrade" && <UpgradeSettings />}
        </section>
      </div>
    </PageSurface>
  );
}

// Radio group hook for mutually exclusive button groups (WAI-ARIA APG pattern)
function useRadioGroup<T extends string>(items: T[], selected: T, onSelect: (v: T) => void) {
  const refs = useRef<Map<T, HTMLButtonElement | null>>(new Map());

  const setRef = useCallback(
    (value: T) => (el: HTMLButtonElement | null) => {
      refs.current.set(value, el);
    },
    [],
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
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
    },
    [items, selected, onSelect],
  );

  const getRadioProps = useCallback(
    (value: T) => ({
      role: "radio" as const,
      "aria-checked": selected === value,
      tabIndex: selected === value ? (0 as const) : (-1 as const),
      ref: setRef(value),
    }),
    [selected, setRef],
  );

  return { handleKeyDown, getRadioProps };
}

// Appearance Settings Section
function AppearanceSettings() {
  const { themeMode, setThemeMode } = useTheme();
  const [selectedFont, setSelectedFont] = useState("sans");

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-2xl font-semibold">Appearance</h2>
        <p className="text-sm text-muted-foreground">
          Official taupe preset — light, dark, or system. No custom accent palettes.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Theme</CardTitle>
          <CardDescription>Choose light, dark, or system</CardDescription>
        </CardHeader>
        <CardPanel>
          <ThemeRadioGroup themeMode={themeMode} setThemeMode={setThemeMode} />
        </CardPanel>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Font Style</CardTitle>
          <CardDescription>Choose your preferred font style</CardDescription>
        </CardHeader>
        <CardPanel>
          <FontRadioGroup selectedFont={selectedFont} setSelectedFont={setSelectedFont} />
        </CardPanel>
      </Card>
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
    <div className="flex gap-4" role="radiogroup" aria-label="Font style" onKeyDown={handleKeyDown}>
      {FONT_STYLES.map((font) => (
        <button
          key={font.id}
          onClick={() => setSelectedFont(font.id)}
          className={cn(
            "flex flex-col items-center gap-2 px-6 py-4 rounded-2xl border-2 transition-all",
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
  themeMode,
  setThemeMode,
}: {
  themeMode: ThemeMode;
  setThemeMode: (v: ThemeMode) => void;
}) {
  type ThemeValue = "light" | "dark" | "system";
  const items: ThemeValue[] = ["light", "dark", "system"];
  const selected: ThemeValue = themeMode;

  const { handleKeyDown, getRadioProps } = useRadioGroup(items, selected, setThemeMode);

  return (
    <div
      className="grid grid-cols-1 gap-4 sm:grid-cols-3"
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
          onClick={() => setThemeMode(theme)}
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
        "relative rounded-2xl border-2 p-3 text-left transition-all",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        isSelected
          ? "border-primary bg-primary/5"
          : "border-border bg-card hover:border-muted-foreground/50",
      )}
      {...radioProps}
    >
      {/* Theme preview — official semantic tokens only */}
      <div
        className={cn(
          "mb-3 aspect-video rounded-3xl border",
          theme === "light" && "border-border bg-background",
          theme === "dark" && "border-border bg-foreground",
          theme === "system" && "border-border bg-muted",
        )}
      >
        <div className="flex flex-col gap-1.5 p-2">
          <div
            className={cn(
              "h-1.5 w-3/4 rounded",
              theme === "light" && "bg-muted-foreground/30",
              theme === "dark" && "bg-background/40",
              theme === "system" && "bg-muted-foreground/40",
            )}
          />
          <div
            className={cn(
              "h-1.5 w-1/2 rounded",
              theme === "light" && "bg-muted",
              theme === "dark" && "bg-background/25",
              theme === "system" && "bg-muted-foreground/25",
            )}
          />
        </div>
      </div>

      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">{label}</span>
        {isSelected && <CheckIcon className="size-4 text-primary" />}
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

const LANGUAGE_OPTIONS = [
  { value: "en", label: "English" },
  { value: "hi", label: "Hindi" },
  { value: "te", label: "Telugu" },
];

const TIMEZONE_OPTIONS = [
  { value: "Asia/Kolkata", label: "India Standard Time (IST)" },
  { value: "Asia/Dubai", label: "Gulf Standard Time (GST)" },
  { value: "UTC", label: "UTC" },
];

function GeneralSettings() {
  const [language, setLanguage] = useAdminSetting("general.language", "en");
  const [timezone, setTimezone] = useAdminSetting("general.timezone", "Asia/Kolkata");

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-2xl font-semibold">General</h2>
        <p className="text-sm text-muted-foreground">General application settings</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Regional</CardTitle>
          <CardDescription>Language and timezone preferences</CardDescription>
        </CardHeader>
        <CardPanel className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="lang">Language</Label>
            <Select
              items={LANGUAGE_OPTIONS}
              value={language}
              onValueChange={(value) => value != null && setLanguage(value)}
            >
              <SelectTrigger id="lang">
                <SelectValue />
              </SelectTrigger>
              <SelectPopup>
                {LANGUAGE_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectPopup>
            </Select>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="tz">Timezone</Label>
            <Select
              items={TIMEZONE_OPTIONS}
              value={timezone}
              onValueChange={(value) => value != null && setTimezone(value)}
            >
              <SelectTrigger id="tz">
                <SelectValue />
              </SelectTrigger>
              <SelectPopup>
                {TIMEZONE_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectPopup>
            </Select>
          </div>
        </CardPanel>
      </Card>
    </div>
  );
}

function ReminderSettingsPanel() {
  return <ReminderSettings />;
}

function UpgradeSettings() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-2xl font-semibold">Upgrade to Pro</h2>
        <p className="text-sm text-muted-foreground">Unlock premium features for your hospital</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="border-primary/20">
          <CardHeader>
            <CardTitle>Current Plan</CardTitle>
            <CardDescription>You are on the Standard plan</CardDescription>
          </CardHeader>
          <CardPanel className="flex flex-col gap-2">
            <div className="flex items-center gap-2 text-sm">
              <CheckIcon className="size-4 text-primary" />
              <span>Up to 50 staff members</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <CheckIcon className="size-4 text-primary" />
              <span>Basic analytics</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <CheckIcon className="size-4 text-primary" />
              <span>Email support</span>
            </div>
          </CardPanel>
        </Card>

        <Card className="bg-primary/5 border-primary/30">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <SparklesIcon className="size-4 text-muted-foreground" />
              Pro Plan
            </CardTitle>
            <CardDescription>Everything in Standard, plus</CardDescription>
          </CardHeader>
          <CardPanel className="flex flex-col gap-2">
            <div className="flex items-center gap-2 text-sm">
              <CheckIcon className="size-4 text-primary" />
              <span>Unlimited staff</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <CheckIcon className="size-4 text-primary" />
              <span>Advanced AI insights</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <CheckIcon className="size-4 text-primary" />
              <span>Priority support</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <CheckIcon className="size-4 text-primary" />
              <span>Custom integrations</span>
            </div>
            <Button className="mt-2" disabled>
              Contact Sales
            </Button>
          </CardPanel>
        </Card>
      </div>
    </div>
  );
}
