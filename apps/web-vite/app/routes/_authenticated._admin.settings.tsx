import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@khanect/ui";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@khanect/ui";
import { useAppForm } from "../components/forms/form-hook";
import { FieldGroup } from "../components/forms/field";
import { UpdateProfileInputSchema } from "@khanect/data-layer";
import { updateProfileServerFn, getProfileServerFn } from "../lib/server-fns/settings";

export const Route = createFileRoute("/_authenticated/_admin/settings")({
  // Note: Data fetching moved to component (client-only) to avoid SSR auth issues
  loader: async () => {
    return null;
  },
  component: SettingsPage,
});

function SettingsPage() {
  const { data: profile, isLoading } = useQuery({
    queryKey: ['profile'],
    queryFn: () => getProfileServerFn(),
    enabled: typeof window !== 'undefined',
  });
  const [saved, setSaved] = useState(false);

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
    </div>
  );
}
