import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { Button } from "@khanect/ui";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@khanect/ui";
import { Input } from "@khanect/ui";
import { Field, FieldGroup, FieldLabel } from "../components/forms/field";

export const Route = createLazyFileRoute("/_authenticated/_provider/provider_/settings")({
  component: ProviderSettingsPage,
  pendingComponent: ContentSkeleton,
});

function ProviderSettingsPage() {
  const { session } = Route.useLoaderData() as {
    session: { profile?: { fullName?: string; email?: string } };
  };
  const profile = session?.profile;

  return (
    <div className="flex flex-col gap-6 p-4">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold">Settings</h1>
        <p className="text-muted-foreground">Configure your preferences and account settings</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Profile Information</CardTitle>
          <CardDescription>
            Review the basic profile fields used across the provider app.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Field>
              <FieldLabel>Full Name</FieldLabel>
              <Input
                type="text"
                defaultValue={profile?.fullName ?? ""}
                placeholder="Your full name"
              />
            </Field>
            <Field>
              <FieldLabel>Email</FieldLabel>
              <Input type="email" defaultValue={profile?.email ?? ""} disabled />
            </Field>
          </FieldGroup>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Notifications</CardTitle>
          <CardDescription>
            Choose which reminders and summaries you want to receive.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <FieldGroup className="gap-4">
            <label className="flex items-center gap-3 text-sm">
              <input type="checkbox" defaultChecked className="size-4 rounded border-input" />
              <span>Email notifications for new appointments</span>
            </label>
            <label className="flex items-center gap-3 text-sm">
              <input type="checkbox" defaultChecked className="size-4 rounded border-input" />
              <span>SMS alerts for urgent patient updates</span>
            </label>
            <label className="flex items-center gap-3 text-sm">
              <input type="checkbox" className="size-4 rounded border-input" />
              <span>Daily schedule summary</span>
            </label>
          </FieldGroup>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Availability</CardTitle>
          <CardDescription>Set the default hours used for schedule planning.</CardDescription>
        </CardHeader>
        <CardContent>
          <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Field>
              <FieldLabel>Working Hours Start</FieldLabel>
              <Input type="time" defaultValue="08:00" />
            </Field>
            <Field>
              <FieldLabel>Working Hours End</FieldLabel>
              <Input type="time" defaultValue="16:00" />
            </Field>
          </FieldGroup>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button type="button" onClick={() => alert("Settings saved! (Demo only)")}>
          Save Changes
        </Button>
      </div>
    </div>
  );
}
