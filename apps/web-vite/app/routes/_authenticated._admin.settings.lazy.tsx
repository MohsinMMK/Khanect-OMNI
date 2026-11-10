"use client";

import { createLazyFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import type * as React from "react";
import {
  BellIcon,
  CheckIcon,
  ClockIcon,
  CodeIcon,
  MonitorIcon,
  MoonIcon,
  PaletteIcon,
  SettingsIcon,
  SparklesIcon,
  SunIcon,
  UserIcon,
} from "lucide-react";
import {
  Card,
  CardPanel,
  CardHeader,
  CardTitle,
  CardDescription,
  cn,
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  Frame,
  FrameDescription,
  FrameHeader,
  FramePanel,
  FrameTitle,
  Label,
  Button,
  Radio,
  RadioGroup,
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
  Skeleton,
  Tabs,
  TabsList,
  TabsPanel,
  TabsTab,
} from "@khanect/ui";
import { getProfileServerFn } from "../lib/server-fns/settings";
import { ReminderSettings } from "../components/settings/ReminderSettings";
import { NotificationSettings } from "../components/settings/NotificationSettings";
import { IntegrationSettings } from "../components/settings/IntegrationSettings";
import { AccountSettings } from "../components/settings/AccountSettings";
import { useTheme, type ThemeMode } from "../lib/theme";
import { PageHeader, PageSection, PageSurface } from "../components/shell/PageSurface";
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
  { id: "upgrade", label: "Upgrade to Pro", icon: SparklesIcon },
];

const FONT_STYLES = [
  { id: "sans", label: "Default", preview: "Ag" },
  { id: "rounded", label: "Rounded", preview: "Ag" },
  { id: "serif", label: "Serif", preview: "Ag" },
];

/**
 * Section nav: coss vertical underline Tabs (particle p-tabs-11). The Tabs root is `contents`, so
 * the nav column and the panel column share one responsive row (stacked below `lg`).
 */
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
      <Tabs
        className="contents"
        orientation="vertical"
        value={activeTab}
        onValueChange={(value) => setActiveTab(String(value))}
      >
        <div className="flex flex-col gap-6 lg:flex-row">
          <aside className="shrink-0 lg:w-64">
            <div className="border-s">
              <TabsList variant="underline" className="w-full" aria-label="Settings sections">
                {SETTINGS_NAV.map((item) => {
                  const Icon = item.icon;
                  return (
                    <TabsTab key={item.id} value={item.id}>
                      <Icon aria-hidden="true" />
                      {item.label}
                    </TabsTab>
                  );
                })}
              </TabsList>
            </div>
          </aside>

          <div className="w-full min-w-0 max-w-2xl flex-1">
            <TabsPanel value="account">
              {isLoading ? (
                <Skeleton className="h-96" />
              ) : !profile ? (
                <Card>
                  <Empty>
                    <EmptyHeader>
                      <EmptyMedia variant="icon">
                        <UserIcon />
                      </EmptyMedia>
                      <EmptyTitle>Unable to load profile</EmptyTitle>
                    </EmptyHeader>
                  </Empty>
                </Card>
              ) : (
                <AccountSettings profile={profile} />
              )}
            </TabsPanel>
            <TabsPanel value="general">
              <GeneralSettings />
            </TabsPanel>
            <TabsPanel value="appearance">
              <AppearanceSettings />
            </TabsPanel>
            <TabsPanel value="notifications">
              <NotificationSettings />
            </TabsPanel>
            <TabsPanel value="reminders">
              <ReminderSettingsPanel />
            </TabsPanel>
            <TabsPanel value="integrations">
              <IntegrationSettings />
            </TabsPanel>
            <TabsPanel value="upgrade">
              <UpgradeSettings />
            </TabsPanel>
          </div>
        </div>
      </Tabs>
    </PageSurface>
  );
}

/** One settings block: coss Frame with a header above a single panel (particle p-frame-1). */
function SettingsFrame({
  title,
  description,
  children,
  className,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Frame>
      <FrameHeader>
        <FrameTitle>{title}</FrameTitle>
        <FrameDescription>{description}</FrameDescription>
      </FrameHeader>
      <FramePanel className={className}>{children}</FramePanel>
    </Frame>
  );
}

// Appearance Settings Section
function AppearanceSettings() {
  const { themeMode, setThemeMode } = useTheme();
  const [selectedFont, setSelectedFont] = useState("sans");

  return (
    <PageSection
      title="Appearance"
      description="Official taupe preset — light, dark, or system. No custom accent palettes."
    >
      <div className="flex flex-col gap-6">
        <SettingsFrame title="Theme" description="Choose light, dark, or system">
          <ThemeRadioGroup themeMode={themeMode} setThemeMode={setThemeMode} />
        </SettingsFrame>

        <SettingsFrame title="Font Style" description="Choose your preferred font style">
          <FontRadioGroup selectedFont={selectedFont} setSelectedFont={setSelectedFont} />
        </SettingsFrame>
      </div>
    </PageSection>
  );
}

/** Option-card label, as in the coss particle p-radio-group-4. */
const optionCardClassName =
  "flex items-start gap-2 rounded-lg border p-3 hover:bg-accent/50 has-data-checked:border-primary/48 has-data-checked:bg-accent/50";

// Font Style Radio Group (coss RadioGroup option cards, particle p-radio-group-4)
function FontRadioGroup({
  selectedFont,
  setSelectedFont,
}: {
  selectedFont: string;
  setSelectedFont: (v: string) => void;
}) {
  return (
    <RadioGroup
      aria-label="Font style"
      className="grid grid-cols-1 gap-4 sm:grid-cols-3"
      value={selectedFont}
      onValueChange={(value) => setSelectedFont(String(value))}
    >
      {FONT_STYLES.map((font) => (
        <Label key={font.id} className={optionCardClassName}>
          <Radio value={font.id} />
          <div className="flex flex-col gap-1">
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
            <span className="text-muted-foreground text-xs">{font.label}</span>
          </div>
        </Label>
      ))}
    </RadioGroup>
  );
}

type ThemeValue = "light" | "dark" | "system";

const THEME_ICONS = { light: SunIcon, dark: MoonIcon, system: MonitorIcon } as const;

function isThemeValue(value: unknown): value is ThemeValue {
  return value === "light" || value === "dark" || value === "system";
}

// Theme Radio Group (coss RadioGroup with preview cards, as the Cal.com example's ImageRadioOption)
function ThemeRadioGroup({
  themeMode,
  setThemeMode,
}: {
  themeMode: ThemeMode;
  setThemeMode: (v: ThemeMode) => void;
}) {
  const items: ThemeValue[] = ["light", "dark", "system"];
  const selected: ThemeValue = themeMode;

  return (
    <RadioGroup
      aria-label="Theme"
      className="grid grid-cols-1 gap-4 sm:grid-cols-3"
      value={selected}
      onValueChange={(theme) => {
        if (isThemeValue(theme)) setThemeMode(theme);
      }}
    >
      {items.map((theme) => (
        <ThemeOption
          key={theme}
          theme={theme}
          label={theme.charAt(0).toUpperCase() + theme.slice(1)}
        />
      ))}
    </RadioGroup>
  );
}

// Theme option: preview swatch above the radio and its label (Cal.com ImageRadioOption layout)
function ThemeOption({ theme, label }: { theme: ThemeValue; label: string }) {
  const Icon = THEME_ICONS[theme];
  return (
    <Label className="grid w-full cursor-pointer grid-cols-[auto_1fr] grid-rows-[auto_auto] gap-x-2 gap-y-3">
      <Radio className="peer col-start-1 row-start-2" value={theme} />
      {/* Theme preview — official semantic tokens only */}
      <span
        aria-hidden="true"
        className={cn(
          "col-span-2 row-start-1 flex aspect-video items-center justify-center rounded-lg border transition-[box-shadow,opacity] not-peer-data-checked:opacity-80 peer-data-checked:ring-2 peer-data-checked:ring-primary peer-data-checked:ring-offset-1 peer-data-checked:ring-offset-background",
          theme === "light" && "border-border bg-background",
          theme === "dark" && "border-border bg-foreground",
          theme === "system" && "border-border bg-muted",
        )}
      >
        <Icon
          className={cn(
            "size-5",
            theme === "light" && "text-foreground",
            theme === "dark" && "text-background",
            theme === "system" && "text-muted-foreground",
          )}
        />
      </span>
      <span className="col-start-2 row-start-2 self-center">{label}</span>
    </Label>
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
    <PageSection title="General" description="General application settings">
      <SettingsFrame
        title="Regional"
        description="Language and timezone preferences"
        className="flex flex-col gap-4"
      >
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
      </SettingsFrame>
    </PageSection>
  );
}

function ReminderSettingsPanel() {
  return <ReminderSettings />;
}

function UpgradeSettings() {
  return (
    <PageSection title="Upgrade to Pro" description="Unlock premium features for your hospital">
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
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

        <Card>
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
    </PageSection>
  );
}
