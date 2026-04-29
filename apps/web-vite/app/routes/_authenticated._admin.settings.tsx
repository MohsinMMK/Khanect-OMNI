"use client";

import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import {
  User,
  Gear,
  Palette,
  Bell,
  Clock,
  Code,
  Sparkle,
  Check,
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
} from "@khanect/ui";
import { useAppForm } from "../components/forms/form-hook";
import { FieldGroup } from "../components/forms/field";
import { UpdateProfileInputSchema } from "@khanect/data-layer";
import { updateProfileServerFn, getProfileServerFn } from "../lib/server-fns/settings";
import { useTheme, type AccentColor } from "../lib/theme";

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
        <nav className="space-y-1" role="tablist">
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
                  item.highlight && !isActive && "text-amber-500",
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
      <main className="flex-1 max-w-2xl">
        {activeTab === "account" && <AccountSettings profile={profile} />}
        {activeTab === "appearance" && <AppearanceSettings />}
        {activeTab === "general" && (
          <PlaceholderSettings title="General" description="General application settings" />
        )}
        {activeTab === "notifications" && (
          <PlaceholderSettings
            title="Notifications"
            description="Manage your notification preferences"
          />
        )}
        {activeTab === "reminders" && (
          <PlaceholderSettings title="Reminders" description="Configure reminder settings" />
        )}
        {activeTab === "integrations" && (
          <PlaceholderSettings title="Integrations" description="Manage third-party integrations" />
        )}
        {activeTab === "upgrade" && (
          <PlaceholderSettings title="Upgrade to Pro" description="Unlock premium features" />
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
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Account</h1>
        <p className="text-sm text-muted-foreground">Manage your account settings and profile</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Profile Information</CardTitle>
          <CardDescription>Update your profile details</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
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
            className="space-y-4"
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

// Appearance Settings Section
function AppearanceSettings() {
  const { accent, setAccent, isDark, setIsDark } = useTheme();
  const [selectedFont, setSelectedFont] = useState("sans");

  // Use the actual accent from theme
  const currentAccent = accent;

  // Detect system theme preference
  const [systemPrefersDark, setSystemPrefersDark] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    setSystemPrefersDark(media.matches);
    const listener = (e: MediaQueryListEvent) => setSystemPrefersDark(e.matches);
    media.addEventListener("change", listener);
    return () => media.removeEventListener("change", listener);
  }, []);

  return (
    <div className="space-y-6">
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
          <div 
            className="grid grid-cols-3 gap-4" 
            role="radiogroup" 
            aria-label="Theme selection"
          >
            <ThemeCard
              theme="light"
              label="Light"
              isSelected={!isDark}
              onClick={() => setIsDark(false)}
            />
            <ThemeCard
              theme="dark"
              label="Dark"
              isSelected={isDark}
              onClick={() => setIsDark(true)}
            />
            <ThemeCard
              theme="system"
              label="System"
              isSelected={false}
              onClick={() => setIsDark(systemPrefersDark)}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Accent Color</CardTitle>
          <CardDescription>Choose your preferred accent color</CardDescription>
        </CardHeader>
        <CardContent>
          <div 
            className="flex gap-3" 
            role="radiogroup" 
            aria-label="Accent color selection"
          >
            {ACCENT_COLORS.map((color) => (
              <button
                key={color.value}
                onClick={() => setAccent(color.value)}
                className={cn(
                  "size-10 rounded-full border-2 transition-all",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  currentAccent === color.value
                    ? "border-primary ring-2 ring-primary ring-offset-2 ring-offset-background"
                    : "border-transparent hover:scale-110",
                )}
                style={{ backgroundColor: color.color }}
                role="radio"
                aria-checked={currentAccent === color.value}
                aria-label={`Select ${color.label} accent color`}
                title={color.label}
                tabIndex={currentAccent === color.value ? 0 : -1}
              />
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Font Style</CardTitle>
          <CardDescription>Choose your preferred font style</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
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
        </CardContent>
      </Card>
    </div>
  );
}

// Theme Card Component
function ThemeCard({
  theme,
  label,
  isSelected,
  onClick,
}: {
  theme: "light" | "dark" | "system";
  label: string;
  isSelected: boolean;
  onClick: () => void;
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
      role="radio"
      aria-checked={isSelected}
      tabIndex={isSelected ? 0 : -1}
    >
      {/* Theme preview */}
      <div
        className={cn(
          "aspect-video rounded-md mb-3 border",
          theme === "light" && "bg-white border-gray-200",
          theme === "dark" && "bg-slate-900 border-slate-800",
          theme === "system" && "bg-gradient-to-r from-white to-slate-900 border-gray-300",
        )}
      >
        {/* Mock content lines */}
        <div className="p-2 space-y-1.5">
          <div
            className={cn(
              "h-1.5 rounded w-3/4",
              theme === "light" && "bg-gray-200",
              theme === "dark" && "bg-slate-800",
              theme === "system" && "bg-gray-300",
            )}
          />
          <div
            className={cn(
              "h-1.5 rounded w-1/2",
              theme === "light" && "bg-gray-200",
              theme === "dark" && "bg-slate-800",
              theme === "system" && "bg-gray-300",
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

// Placeholder for other settings sections
function PlaceholderSettings({ title, description }: { title: string; description: string }) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">{title}</h1>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Coming Soon</CardTitle>
          <CardDescription>This section is under development</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="size-12 rounded-full bg-muted flex items-center justify-center mb-4">
              <Gear className="size-6 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-medium">Work in Progress</h3>
            <p className="text-sm text-muted-foreground mt-1">
              This settings section will be available soon.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
