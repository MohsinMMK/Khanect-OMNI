import { Button } from "@khanect/ui";
import {
  Building2Icon,
  DownloadIcon,
  MailIcon,
  PlusIcon,
  SettingsIcon,
  UserPlusIcon,
} from "lucide-react";

interface StaffActionsProps {
  role: string;
  onInvite?: () => void;
  onExport?: () => void;
  onBulkEmail?: () => void;
}

export function StaffActions({ role, onInvite, onExport, onBulkEmail }: StaffActionsProps) {
  if (role === "all") {
    return (
      <div className="flex flex-wrap gap-2">
        <Button onClick={onInvite}>
          <PlusIcon data-icon="inline-start" />
          Invite Staff
        </Button>
        <Button variant="outline" onClick={onExport}>
          <DownloadIcon data-icon="inline-start" />
          Export CSV
        </Button>
        <Button variant="outline" onClick={onBulkEmail}>
          <MailIcon data-icon="inline-start" />
          Bulk Email
        </Button>
      </div>
    );
  }

  if (role === "admin") {
    return (
      <div className="flex flex-wrap gap-2">
        <Button onClick={onInvite}>
          <UserPlusIcon data-icon="inline-start" />
          Invite Admin
        </Button>
        <Button variant="outline">
          <SettingsIcon data-icon="inline-start" />
          Audit Permissions
        </Button>
      </div>
    );
  }

  if (role === "provider") {
    return (
      <div className="flex flex-wrap gap-2">
        <Button onClick={onInvite}>
          <UserPlusIcon data-icon="inline-start" />
          Invite Provider
        </Button>
        <Button variant="outline">
          <Building2Icon data-icon="inline-start" />
          Assign Department
        </Button>
      </div>
    );
  }

  if (role === "fulfillment") {
    return (
      <div className="flex flex-wrap gap-2">
        <Button onClick={onInvite}>
          <UserPlusIcon data-icon="inline-start" />
          Invite Staff
        </Button>
        <Button variant="outline">
          <SettingsIcon data-icon="inline-start" />
          Assign Work Area
        </Button>
      </div>
    );
  }

  if (role === "facilities") {
    return (
      <div className="flex flex-wrap gap-2">
        <Button onClick={onInvite}>
          <UserPlusIcon data-icon="inline-start" />
          Invite Staff
        </Button>
        <Button variant="outline">
          <Building2Icon data-icon="inline-start" />
          Assign Zone
        </Button>
      </div>
    );
  }

  // Default for dynamic roles
  return (
    <div className="flex flex-wrap gap-2">
      <Button onClick={onInvite}>
        <UserPlusIcon data-icon="inline-start" />
        Invite Staff
      </Button>
      <Button variant="outline" onClick={onExport}>
        <DownloadIcon data-icon="inline-start" />
        Export
      </Button>
    </div>
  );
}
