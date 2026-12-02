import type * as React from "react";
import {
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  Card,
  CardFooter,
  CardPanel,
  Menu,
  MenuGroup,
  MenuItem,
  MenuPopup,
  MenuSeparator,
  MenuTrigger,
} from "@khanect/ui";
import {
  DropletIcon,
  EllipsisIcon,
  MailIcon,
  PencilIcon,
  PhoneIcon,
  Trash2Icon,
} from "lucide-react";
import type { PatientWithUI } from "./types";

interface PatientCardProps {
  patient: PatientWithUI;
  onEdit?: () => void;
  onDelete?: (patient: PatientWithUI) => void;
  onEmail?: (patient: PatientWithUI) => void;
  onView?: (patient: PatientWithUI) => void;
  onNavigate?: (patientId: string) => void;
}

/** Only a critical patient is red (coss error Badge); every other status is a neutral Badge. */
const STATUS_CONFIG: Record<string, { variant: "secondary" | "destructive"; label: string }> = {
  active: { variant: "secondary", label: "Active" },
  admitted: { variant: "secondary", label: "Admitted" },
  discharged: { variant: "secondary", label: "Discharged" },
  critical: { variant: "destructive", label: "Critical" },
};

const KNOWN_BLOOD_GROUPS = new Set(["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]);

export function PatientCard({
  patient,
  onEdit,
  onDelete,
  onEmail,
  onView,
  onNavigate,
}: PatientCardProps) {
  const statusConfig = STATUS_CONFIG[patient.status || "active"] || STATUS_CONFIG.active;
  const fullName = `${patient.first_name} ${patient.last_name}`.trim();
  const initials = `${patient.first_name[0] || ""}${patient.last_name[0] || ""}`.toUpperCase();
  const bloodGroup = patient.blood_group && KNOWN_BLOOD_GROUPS.has(patient.blood_group) ? patient.blood_group : "Unknown";

  return (
    <Card
      className="group cursor-pointer"
      onClick={() => {
        if (onNavigate) {
          onNavigate(patient.id);
        } else {
          onView?.(patient);
        }
      }}
    >
      <CardPanel className="flex flex-col items-center gap-3 p-5 text-center">
        {/* Header with menu */}
        <div className="absolute right-3 top-3">
          <Menu>
            <MenuTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  className="opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
                  aria-label={`${fullName} actions`}
                  // Opening the menu must not also open the patient.
                  onClick={(e: React.MouseEvent) => e.stopPropagation()}
                />
              }
            >
              <EllipsisIcon />
            </MenuTrigger>
            <MenuPopup align="end">
              <MenuGroup>
                <MenuItem
                  onClick={(e) => {
                    e.stopPropagation();
                    onEmail?.(patient);
                  }}
                >
                  <MailIcon />
                  Send Email
                </MenuItem>
                <MenuItem
                  onClick={(e) => {
                    e.stopPropagation();
                    if (patient.phone) window.location.href = `tel:${patient.phone}`;
                  }}
                >
                  <PhoneIcon />
                  Call
                </MenuItem>
              </MenuGroup>
              <MenuSeparator />
              <MenuGroup>
                <MenuItem
                  onClick={(e) => {
                    e.stopPropagation();
                    onView?.(patient);
                    onEdit?.();
                  }}
                >
                  <PencilIcon />
                  Edit
                </MenuItem>
                <MenuItem
                  variant="destructive"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete?.(patient);
                  }}
                >
                  <Trash2Icon />
                  Delete
                </MenuItem>
              </MenuGroup>
            </MenuPopup>
          </Menu>
        </div>

        {/* Avatar and Name */}
        <Avatar className="size-20">
          <AvatarFallback className="text-lg">{initials}</AvatarFallback>
        </Avatar>
        <div className="flex flex-col">
          <h3 className="font-semibold text-base">{fullName}</h3>
          <p className="text-xs text-muted-foreground">
            {patient.email || patient.phone || "No contact"}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2">
          <Badge variant="outline">
            <DropletIcon />
            {bloodGroup}
          </Badge>
          <Badge variant={statusConfig.variant}>{statusConfig.label}</Badge>
        </div>
      </CardPanel>

      <CardFooter className="justify-between border-t px-5 py-3 text-xs text-muted-foreground">
        <span>ID: {patient.id.slice(-6).toUpperCase()}</span>
        <span className="capitalize">{patient.gender || "—"}</span>
      </CardFooter>
    </Card>
  );
}
