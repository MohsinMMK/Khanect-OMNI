import { Button } from "@khanect/ui";
import {
  Plus,
  Download,
  Envelope,
  UserPlus,
  Gear,
  BuildingOffice,
} from "@/components/icons/phosphor";

interface StaffActionsProps {
  role: string;
  onInvite?: () => void;
  onExport?: () => void;
  onBulkEmail?: () => void;
}

export function StaffActions({
  role,
  onInvite,
  onExport,
  onBulkEmail,
}: StaffActionsProps) {
  if (role === "all") {
    return (
      <div className="flex flex-wrap gap-2">
        <Button onClick={onInvite}>
          <Plus data-icon="inline-start" />
          Invite Staff
        </Button>
        <Button variant="outline" onClick={onExport}>
          <Download data-icon="inline-start" />
          Export CSV
        </Button>
        <Button variant="outline" onClick={onBulkEmail}>
          <Envelope data-icon="inline-start" />
          Bulk Email
        </Button>
      </div>
    );
  }

  if (role === "admin") {
    return (
      <div className="flex flex-wrap gap-2">
        <Button onClick={onInvite}>
          <UserPlus data-icon="inline-start" />
          Invite Admin
        </Button>
        <Button variant="outline">
          <Gear data-icon="inline-start" />
          Audit Permissions
        </Button>
      </div>
    );
  }

  if (role === "provider") {
    return (
      <div className="flex flex-wrap gap-2">
        <Button onClick={onInvite}>
          <UserPlus data-icon="inline-start" />
          Invite Provider
        </Button>
        <Button variant="outline">
          <BuildingOffice data-icon="inline-start" />
          Assign Department
        </Button>
      </div>
    );
  }

  if (role === "fulfillment") {
    return (
      <div className="flex flex-wrap gap-2">
        <Button onClick={onInvite}>
          <UserPlus data-icon="inline-start" />
          Invite Staff
        </Button>
        <Button variant="outline">
          <Gear data-icon="inline-start" />
          Assign Work Area
        </Button>
      </div>
    );
  }

  if (role === "facilities") {
    return (
      <div className="flex flex-wrap gap-2">
        <Button onClick={onInvite}>
          <UserPlus data-icon="inline-start" />
          Invite Staff
        </Button>
        <Button variant="outline">
          <BuildingOffice data-icon="inline-start" />
          Assign Zone
        </Button>
      </div>
    );
  }

  // Default for dynamic roles
  return (
    <div className="flex flex-wrap gap-2">
      <Button onClick={onInvite}>
        <UserPlus data-icon="inline-start" />
        Invite Staff
      </Button>
      <Button variant="outline" onClick={onExport}>
        <Download data-icon="inline-start" />
        Export
      </Button>
    </div>
  );
}
