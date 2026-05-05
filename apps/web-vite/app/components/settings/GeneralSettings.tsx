"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@khanect/ui";
import { useAppForm } from "../forms/form-hook";
import { toast } from "sonner";
import * as v from "valibot";
import { UpdateGeneralSettingsInputSchema } from "@khanect/data-layer";
import {
  getUserSettingsServerFn,
  updateUserSettingsServerFn,
} from "../../lib/server-fns/user-settings";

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

export function GeneralSettings() {
  const {
    data: settings,
    isLoading,
    error: queryError,
  } = useQuery({
    queryKey: ["user-settings"],
    queryFn: () => getUserSettingsServerFn(),
    enabled: typeof window !== "undefined",
  });

  const mutation = useMutation({
    mutationFn: (data: unknown) => updateUserSettingsServerFn({ data }),
    onSuccess: () => {
      toast.success("General settings saved successfully");
    },
    onError: (err: Error) => {
      toast.error(err.message ?? "Failed to save settings");
    },
  });

  const form = useAppForm({
    defaultValues: {
      language: settings?.language ?? "en",
      timezone: settings?.timezone ?? "Asia/Kolkata",
    },
    validators: {
      onChange: v.required(UpdateGeneralSettingsInputSchema),
    },
    onSubmit: async ({ value }) => {
      await mutation.mutateAsync(value);
    },
  });

  // Sync form defaults when settings load
  if (settings && !form.state.isTouched) {
    form.setFieldValue("language", settings.language);
    form.setFieldValue("timezone", settings.timezone);
  }

  if (isLoading) {
    return (
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-2xl font-semibold">General</h1>
          <p className="text-sm text-muted-foreground">
            General application settings
          </p>
        </div>
        <div className="h-48 rounded-lg bg-muted animate-pulse" />
      </div>
    );
  }

  if (queryError) {
    return (
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-2xl font-semibold">General</h1>
          <p className="text-sm text-muted-foreground">
            General application settings
          </p>
        </div>
        <div className="rounded-lg border border-destructive bg-destructive/5 p-4 text-sm text-destructive">
          Failed to load settings: {queryError.message}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">General</h1>
        <p className="text-sm text-muted-foreground">
          General application settings
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Regional</CardTitle>
          <CardDescription>Language and timezone preferences</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              form.handleSubmit();
            }}
            className="flex flex-col gap-4"
          >
            <form.AppField
              name="language"
              children={(field) => (
                <field.SelectField
                  label="Language"
                  placeholder="Select language"
                  options={LANGUAGE_OPTIONS}
                />
              )}
            />

            <form.AppField
              name="timezone"
              children={(field) => (
                <field.SelectField
                  label="Timezone"
                  placeholder="Select timezone"
                  options={TIMEZONE_OPTIONS}
                />
              )}
            />

            <form.AppForm>
              <form.SubmitButton
                label="Save Changes"
                loadingLabel="Saving..."
              />
            </form.AppForm>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
