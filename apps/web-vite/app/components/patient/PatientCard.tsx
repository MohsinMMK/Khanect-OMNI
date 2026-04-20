import { Card, CardContent } from "@khanect/ui";
import { Avatar, AvatarFallback } from "@khanect/ui";
import { Badge } from "@khanect/ui";
import { Button } from "@khanect/ui";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@khanect/ui";
import { DotsThree, Envelope, Phone, Pencil, Trash, Drop } from "@/components/icons/phosphor";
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
  active: { color: "text-emerald-600", bg: "bg-emerald-50", label: "Active" },
  admitted: { color: "text-blue-600", bg: "bg-blue-50", label: "Admitted" },
  discharged: { color: "text-amber-600", bg: "bg-amber-50", label: "Discharged" },
  critical: { color: "text-red-600", bg: "bg-red-50", label: "Critical" },
};

const BLOOD_GROUP_COLORS: Record<string, string> = {
  "A+": "text-red-600 bg-red-50",
  "A-": "text-red-700 bg-red-100",
  "B+": "text-blue-600 bg-blue-50",
  "B-": "text-blue-700 bg-blue-100",
  "AB+": "text-purple-600 bg-purple-50",
  "AB-": "text-purple-700 bg-purple-100",
  "O+": "text-green-600 bg-green-50",
  "O-": "text-green-700 bg-green-100",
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
      className="group relative overflow-hidden transition-all duration-200 hover:shadow-md cursor-pointer"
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
            <DropdownMenuTrigger>
              <Button
                variant="ghost"
                size="icon"
                className="size-8 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <DotsThree className="size-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                onClick={(e) => {
                  e.stopPropagation();
                  onEmail?.(patient);
                }}
              >
                <Envelope className="mr-2 size-4" />
                Send Email
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={(e) => {
                  e.stopPropagation();
                  if (patient.phone) window.location.href = `tel:${patient.phone}`;
                }}
              >
                <Phone className="mr-2 size-4" />
                Call
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={(e) => {
                  e.stopPropagation();
                  onView?.(patient);
                  onEdit?.();
                }}
              >
                <Pencil className="mr-2 size-4" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem
                className="text-red-600 focus:text-red-600"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete?.(patient);
                }}
              >
                <Trash className="mr-2 size-4" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Avatar and Name */}
        <div className="flex flex-col items-center text-center">
          <Avatar className="size-20 ring-4 ring-background">
            <AvatarFallback className="text-lg font-medium bg-gradient-to-br from-primary/20 to-primary/5">
              {initials}
            </AvatarFallback>
          </Avatar>

          <h3 className="mt-3 font-semibold text-base">{fullName}</h3>
          <p className="text-xs text-muted-foreground">
            {patient.email || patient.phone || "No contact"}
          </p>

          {/* Blood Group Badge */}
          {bloodGroupStyle ? (
            <Badge
              variant="secondary"
              className={`mt-3 gap-1.5 ${bloodGroupStyle} border-0 font-medium uppercase text-[10px] tracking-wide`}
            >
              <Drop className="size-3" />
              {bloodGroup}
            </Badge>
          ) : (
            <Badge
              variant="secondary"
              className="mt-3 gap-1.5 border-0 font-medium uppercase text-[10px] tracking-wide"
            >
              <Drop className="size-3" />
              Unknown
            </Badge>
          )}
        </div>

        {/* Status */}
        <div className="mt-4 space-y-2">
          <div className="flex items-center justify-center gap-2">
            <span
              className={`size-2 rounded-full ${statusConfig.color === "text-emerald-600" ? "bg-emerald-500" : statusConfig.color === "text-blue-600" ? "bg-blue-500" : statusConfig.color === "text-amber-600" ? "bg-amber-500" : "bg-red-500"}`}
            />
            <Badge
              variant="secondary"
              className={`${statusConfig.bg} ${statusConfig.color} border-0 font-medium uppercase text-[10px] tracking-wide`}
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
