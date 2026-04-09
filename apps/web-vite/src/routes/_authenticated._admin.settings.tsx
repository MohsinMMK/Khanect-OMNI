"use client";

import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Moon, Sun } from "@phosphor-icons/react";
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  Label,
  Separator,
  Switch,
  cn,
} from "@khanect/ui";
import { useAppForm } from "../components/forms/form-hook";
import { FieldGroup } from "../components/forms/field";
import { UpdateProfileInputSchema } from "@khanect/data-layer";
import { updateProfileServerFn, getProfileServerFn } from "../lib/server-fns/settings";
import { useTheme, type AccentColor } from "../lib/theme";

export const Route = createFileRoute("/_authenticated/_admin/settings")({
  // Note: Data fetching moved to component (client-only) to avoid SSR auth issues
  loader: async () => {
    return null;
  },
  component: SettingsPage,
});

const ACCENT_COLORS: { value: AccentColor; label: string; color: string }[] = [
  { value: "emerald", label: "Emerald", color: "oklch(0.508 0.118 165.612)" },
  { value: "sky", label: "Sky", color: "oklch(0.539 0.128 234.462)" },
  { value: "teal", label: "Teal", color: "oklch(0.511 0.096 186.391)" },
];

function SettingsPage() {
  const { data: profile, isLoading } = useQuery({
    queryKey: ["profile"],
    queryFn: () => getProfileServerFn(),
    enabled: typeof window !== "undefined",
  });
  const [saved, setSaved] = useState(false);
  const { accent, setAccent, isDark, toggleDark } = useTheme();

  const mutation = useMutation({
    mutationFn: (data: unknown) => updateProfileServerFn({ data }),
    onSuccess: () => {
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    },
  });

  // All hooks before any early return (Rules of Hooks)
  const form = useAppForm({
    defaultValues: {
      fullName: profile?.fullName ?? "",
    },
    validators: {
      onChange: UpdateProfileInputSchema,
    },
    onSubmit: async ({ value }) => {
      await mutation.mutateAsync(value);
    },
  });

  if (isLoading || !profile) {
    return (
      <div className="max-w-2xl space-y-6 p-4">
        <div>
          <h1 className="text-2xl font-semibold">Settings</h1>
          <p className="text-sm text-muted-foreground">Manage your account and preferences</p>
        </div>
        <Card className="border border-border/70 py-0">
          <CardContent className="py-12">
            <div className="flex flex-col items-center justify-center text-center">
              <h3 className="text-lg font-semibold">Loading...</h3>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-2xl space-y-6 p-4">
      <div>
        <h1 className="text-2xl font-semibold">Settings</h1>
        <p className="text-sm text-muted-foreground">Manage your account and preferences</p>
      </div>

      {/* Account Settings Card */}
      <Card className="border border-border/70 py-0">
        <CardHeader>
          <CardTitle>Account Settings</CardTitle>
          <CardDescription>Update the profile information shown across the web app.</CardDescription>
        </CardHeader>
        <CardContent>
          {mutation.error && (
            <Alert variant="destructive" className="mb-4">
              <AlertTitle>Update failed</AlertTitle>
              <AlertDescription>{mutation.error.message}</AlertDescription>
            </Alert>
          )}

          {saved && (
            <Alert className="mb-4">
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
                {(field) => <field.TextField label="Name" placeholder="Enter your full name" />}
              </form.AppField>
            </FieldGroup>

            <form.AppForm>
              <form.SubmitButton label="Save Changes" loadingLabel="Saving..." />
            </form.AppForm>
          </form>
        </CardContent>
      </Card>

      {/* Appearance Card */}
      <Card className="border border-border/70 py-0">
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
          <CardDescription>Customize your interface theme and preferences</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Dark Mode Toggle */}
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                {isDark ? (
                  <Moon className="size-4 text-muted-foreground" weight="fill" />
                ) : (
                  <Sun className="size-4 text-muted-foreground" weight="fill" />
                )}
                <Label htmlFor="dark-mode">Dark Mode</Label>
              </div>
              <p className="text-sm text-muted-foreground">Toggle between light and dark interface</p>
            </div>
            <Switch
              id="dark-mode"
              checked={isDark}
              onCheckedChange={toggleDark}
              aria-label="Toggle dark mode"
            />
          </div>

          <Separator />

          {/* Accent Color Selector */}
          <div className="space-y-3">
            <Label>Accent Color</Label>
            <p className="text-sm text-muted-foreground">Choose your preferred accent color theme</p>
            <div
              className="grid grid-cols-3 gap-3"
              role="radiogroup"
              aria-label="Select accent color theme"
            >
              {ACCENT_COLORS.map((theme) => {
                const isSelected = accent === theme.value;
                return (
                  <button
                    key={theme.value}
                    type="button"
                    onClick={() => setAccent(theme.value)}
                    className={cn(
                      "flex flex-col items-center gap-2 rounded-lg border py-3 px-4 transition-all",
                      "hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      isSelected
                        ? "border-primary bg-primary/5 ring-1 ring-primary"
                        : "border-border bg-card"
                    )}
                    role="radio"
                    aria-checked={isSelected}
                    aria-label={`Select ${theme.label} theme`}
                  >
                    <div
                      className="size-8 rounded-full"
                      style={{ backgroundColor: theme.color }}
                      aria-hidden="true"
                    />
                    <span className="text-sm font-medium">{theme.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
