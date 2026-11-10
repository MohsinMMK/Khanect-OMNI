import type * as React from "react";
import { createLazyFileRoute } from "@tanstack/react-router";
import {
  Button,
  Checkbox,
  Frame,
  FrameDescription,
  FrameHeader,
  FramePanel,
  FrameTitle,
  Input,
  Label,
} from "@khanect/ui";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { Field, FieldLabel } from "../components/forms/field";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";

export const Route = createLazyFileRoute("/_authenticated/_provider/provider_/settings")({
  component: ProviderSettingsPage,
  pendingComponent: ContentSkeleton,
});

const NOTIFICATION_OPTIONS = [
  {
    id: "notify-new-appointments",
    label: "Email notifications for new appointments",
    defaultChecked: true,
  },
  { id: "notify-urgent-updates", label: "SMS alerts for urgent patient updates", defaultChecked: true },
  { id: "notify-daily-summary", label: "Daily schedule summary", defaultChecked: false },
] as const;

/** coss settings section (p-frame-1): frame header above one frame panel. */
function SettingsSection({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <Frame>
      <FrameHeader>
        <FrameTitle role="heading" aria-level={2}>
          {title}
        </FrameTitle>
        <FrameDescription>{description}</FrameDescription>
      </FrameHeader>
      <FramePanel>{children}</FramePanel>
    </Frame>
  );
}

function ProviderSettingsPage() {
  const { session } = Route.useLoaderData() as {
    session: { profile?: { fullName?: string; email?: string } };
  };
  const profile = session?.profile;

  return (
    <PageSurface>
      <PageHeader title="Settings" description="Configure your preferences and account settings" />

      <SettingsSection
        title="Profile Information"
        description="Review the basic profile fields used across the provider app."
      >
        <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-2">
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
        </div>
      </SettingsSection>

      <SettingsSection
        title="Notifications"
        description="Choose which reminders and summaries you want to receive."
      >
        <div className="flex w-full flex-col gap-4">
          {NOTIFICATION_OPTIONS.map((option) => (
            <div key={option.id} className="flex items-center gap-2">
              <Checkbox id={option.id} defaultChecked={option.defaultChecked} />
              <Label htmlFor={option.id}>{option.label}</Label>
            </div>
          ))}
        </div>
      </SettingsSection>

      <SettingsSection
        title="Availability"
        description="Set the default hours used for schedule planning."
      >
        <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-2">
          <Field>
            <FieldLabel>Working Hours Start</FieldLabel>
            <Input type="time" defaultValue="08:00" />
          </Field>
          <Field>
            <FieldLabel>Working Hours End</FieldLabel>
            <Input type="time" defaultValue="16:00" />
          </Field>
        </div>
      </SettingsSection>

      <div className="flex justify-end">
        <Button type="button" onClick={() => alert("Settings saved! (Demo only)")}>
          Save Changes
        </Button>
      </div>
    </PageSurface>
  );
}
