import { Card, CardContent } from "@khanect/ui";
import { Avatar, AvatarFallback } from "@khanect/ui";
import { Badge } from "@khanect/ui";
import { Button } from "@khanect/ui";
import { cn } from "@khanect/ui/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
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

const STATUS_CONFIG: Record<string, { color: string; bg: string; label: string }> = {
  active: { color: "text-primary", bg: "bg-primary/10", label: "Active" },
  admitted: { color: "text-muted-foreground", bg: "bg-muted", label: "Admitted" },
  discharged: { color: "text-muted-foreground", bg: "bg-muted", label: "Discharged" },
  critical: { color: "text-destructive", bg: "bg-destructive-subtle", label: "Critical" },
};

const BLOOD_GROUP_COLORS: Record<string, string> = {
  "A+": "text-destructive bg-destructive-subtle",
  "A-": "text-destructive bg-destructive-subtle",
  "B+": "text-muted-foreground bg-muted",
  "B-": "text-muted-foreground bg-muted",
  "AB+": "text-chart-3 bg-chart-3/10",
  "AB-": "text-chart-3 bg-chart-3/10",
  "O+": "text-primary bg-primary/10",
  "O-": "text-primary bg-primary/10",
};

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
  const bloodGroup = patient.blood_group || "—";
  const bloodGroupStyle = BLOOD_GROUP_COLORS[bloodGroup] || "";

  return (
    <Card
      className="group relative overflow-hidden transition-all duration-200  cursor-pointer"
      onClick={() => {
        if (onNavigate) {
          onNavigate(patient.id);
        } else {
          onView?.(patient);
        }
      }}
    >
      <CardContent className="p-5">
        {/* Header with menu */}
        <div className="absolute right-3 top-3">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  className="opacity-0 transition-opacity group-hover:opacity-100"
                  aria-label={`${fullName} actions`}
                />
              }
            >
              <EllipsisIcon data-icon="inline-start" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuGroup>
                <DropdownMenuItem
                  onClick={(e) => {
                    e.stopPropagation();
                    onEmail?.(patient);
                  }}
                >
                  <MailIcon className="mr-2" />
                  Send Email
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={(e) => {
                    e.stopPropagation();
                    if (patient.phone) window.location.href = `tel:${patient.phone}`;
                  }}
                >
                  <PhoneIcon className="mr-2" />
                  Call
                </DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuItem
                  onClick={(e) => {
                    e.stopPropagation();
                    onView?.(patient);
                    onEdit?.();
                  }}
                >
                  <PencilIcon className="mr-2" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="text-destructive focus:text-destructive"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete?.(patient);
                  }}
                >
                  <Trash2Icon className="mr-2" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Avatar and Name */}
        <div className="flex flex-col items-center text-center">
          <Avatar className="size-20 ring-4 ring-background">
            <AvatarFallback className="text-lg font-medium bg-muted">{initials}</AvatarFallback>
          </Avatar>

          <h3 className="mt-3 font-semibold text-base">{fullName}</h3>
          <p className="text-xs text-muted-foreground">
            {patient.email || patient.phone || "No contact"}
          </p>

          {/* Blood Group Badge */}
          {bloodGroupStyle ? (
            <Badge
              variant="secondary"
              className={cn(
                "mt-3 gap-1.5 border-0 font-medium uppercase text-xs tracking-wide",
                bloodGroupStyle,
              )}
            >
              <DropletIcon className="size-3" />
              {bloodGroup}
            </Badge>
          ) : (
            <Badge
              variant="secondary"
              className="mt-3 gap-1.5 border-0 font-medium uppercase text-xs tracking-wide"
            >
              <DropletIcon className="size-3" />
              Unknown
            </Badge>
          )}
        </div>

        {/* Status */}
        <div className="mt-4 gap-y-2">
          <div className="flex items-center justify-center gap-2">
            <span
              className={cn("size-2 rounded-full", statusConfig.color.replace("text-", "bg-"))}
            />
            <Badge
              variant="secondary"
              className={cn(
                "border-0 font-medium uppercase text-xs tracking-wide",
                statusConfig.bg,
                statusConfig.color,
              )}
            >
              {statusConfig.label}
            </Badge>
          </div>
        </div>

        {/* Footer Info */}
        <div className="mt-4 flex items-center justify-between border-t pt-3 text-xs text-muted-foreground">
          <span>ID: {patient.id.slice(-6).toUpperCase()}</span>
          <span className="capitalize">{patient.gender || "—"}</span>
        </div>
      </CardContent>
    </Card>
  );
}
