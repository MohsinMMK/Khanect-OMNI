import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import {
  BellIcon,
  GlobeIcon,
  MoonIcon,
  SaveIcon,
  ShieldIcon,
  SmartphoneIcon,
  UserIcon,
} from "lucide-react";
import { useId, useState, type ReactNode } from "react";
import { Button, Frame, FrameHeader, FramePanel, FrameTitle, Label, Switch } from "@khanect/ui";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";

export const Route = createLazyFileRoute("/_authenticated/_facilities/facilities/settings")({
  component: FacilitiesSettingsPage,
  pendingComponent: ContentSkeleton,
});

/** Settings section: coss Frame with a header and one panel (p-frame-1). */
function SettingsSection({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <Frame>
      <FrameHeader>
        <FrameTitle className="flex items-center gap-2">
          {icon}
          {title}
        </FrameTitle>
      </FrameHeader>
      <FramePanel className="flex flex-col gap-4">{children}</FramePanel>
    </Frame>
  );
}

/** Settings toggle: a coss Label and Switch on one row (p-switch-3). */
function SettingsSwitch({
  label,
  checked,
  onCheckedChange,
}: {
  label: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}) {
  const id = useId();

  return (
    <div className="flex items-center justify-between gap-4">
      <Label htmlFor={id}>{label}</Label>
      <Switch id={id} checked={checked} onCheckedChange={onCheckedChange} />
    </div>
  );
}

function FacilitiesSettingsPage() {
  const [notifications, setNotifications] = useState({
    push: true,
    email: false,
    sms: true,
  });

  const [preferences, setPreferences] = useState({
    darkMode: false,
    compactView: false,
  });

  return (
    <PageSurface>
      <PageHeader title={"Settings"} description={"Manage your preferences and account settings"} />

      <div className="flex max-w-2xl flex-col gap-6">
        <SettingsSection icon={<BellIcon className="size-4 text-primary" />} title="Notifications">
          <SettingsSwitch
            label="Push notifications"
            checked={notifications.push}
            onCheckedChange={(push) => setNotifications((p) => ({ ...p, push }))}
          />
          <SettingsSwitch
            label="Email notifications"
            checked={notifications.email}
            onCheckedChange={(email) => setNotifications((p) => ({ ...p, email }))}
          />
          <SettingsSwitch
            label="SMS alerts"
            checked={notifications.sms}
            onCheckedChange={(sms) => setNotifications((p) => ({ ...p, sms }))}
          />
        </SettingsSection>

        <SettingsSection icon={<MoonIcon className="size-4 text-primary" />} title="Appearance">
          <SettingsSwitch
            label="Dark mode"
            checked={preferences.darkMode}
            onCheckedChange={(darkMode) => setPreferences((p) => ({ ...p, darkMode }))}
          />
          <SettingsSwitch
            label="Compact view"
            checked={preferences.compactView}
            onCheckedChange={(compactView) => setPreferences((p) => ({ ...p, compactView }))}
          />
        </SettingsSection>

        <SettingsSection icon={<UserIcon className="size-4 text-primary" />} title="Account">
          <Button variant="outline" className="w-full justify-start">
            <ShieldIcon data-icon="inline-start" />
            Change password
          </Button>
          <Button variant="outline" className="w-full justify-start">
            <SmartphoneIcon data-icon="inline-start" />
            Update phone number
          </Button>
          <Button variant="outline" className="w-full justify-start">
            <GlobeIcon data-icon="inline-start" />
            Language preferences
          </Button>
        </SettingsSection>

        <div className="flex justify-end">
          <Button>
            <SaveIcon data-icon="inline-start" />
            Save Changes
          </Button>
        </div>
      </div>
    </PageSurface>
  );
}
