"use client";

import {
  Drawer,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerPanel,
  DrawerPopup,
  DrawerTitle,
} from "@khanect/ui";
import { Avatar, AvatarFallback } from "@khanect/ui";
import { Badge } from "@khanect/ui";
import { Button } from "@khanect/ui";
import {
  CalendarIcon,
  CircleAlertIcon,
  DropletIcon,
  HeartIcon,
  MailIcon,
  MapPinIcon,
  PencilIcon,
  PhoneIcon,
  Trash2Icon,
  UserIcon,
  type LucideIcon,
} from "lucide-react";
import type { Patient, PatientDetail } from "@khanect/data-layer";
import { cn } from "@khanect/ui";
import { DataCard } from "@/components/shell/page-kit";

type PatientWithDetail = Patient & Partial<Omit<PatientDetail, keyof Patient>>;

interface PatientViewSheetProps {
  patient: PatientWithDetail | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEdit: () => void;
  onDelete?: (patient: PatientWithDetail) => void;
  onEmail?: (patient: PatientWithDetail) => void;
  editOpen?: boolean;
}

const GENDER_LABELS: Record<string, string> = {
  male: "Male",
  female: "Female",
  other: "Other",
  prefer_not_to_say: "Prefer not to say",
};

function formatDate(value: string | null | undefined) {
  if (!value) return "-";
  return new Date(value).toLocaleDateString([], {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

interface DetailItemProps {
  icon: LucideIcon;
  label: string;
  value: string;
  className?: string;
}

/** One labelled detail in a section's <dl>: muted label above its value. */
function DetailItem({ icon: Icon, label, value, className }: DetailItemProps) {
  return (
    <div className={cn("flex items-start gap-3", className)}>
      <Icon aria-hidden className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
      <div className="flex min-w-0 flex-col gap-0.5">
        <dt className="text-xs text-muted-foreground">{label}</dt>
        <dd className="text-sm font-medium break-words">{value}</dd>
      </div>
    </div>
  );
}

function calculateAge(dateOfBirth: string | null | undefined): string {
  if (!dateOfBirth) return "-";
  const birthDate = new Date(dateOfBirth);
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return `${age} years`;
}

export function PatientViewSheet({
  patient,
  open,
  onOpenChange,
  onEdit,
  onDelete,
  onEmail,
  editOpen = false,
}: PatientViewSheetProps) {
  if (!patient) return null;

  const fullName = `${patient.first_name} ${patient.last_name}`;
  const initials = `${patient.first_name[0]}${patient.last_name[0]}`.toUpperCase();
  const genderLabel = GENDER_LABELS[patient.gender || ""] || patient.gender || "-";
  const bloodGroup = patient.blood_group || "Unknown";

  return (
    <Drawer open={open} onOpenChange={onOpenChange} position="right">
      <DrawerPopup
        showCloseButton
        portalProps={{ render: <div data-drawer-stack={editOpen ? "behind" : undefined} /> }}
        className={cn(
          "!w-[800px] !max-w-[800px] sm:max-w-none p-0 overflow-hidden flex-col rounded-2xl transition-all",
          editOpen && "translate-x-[84%]",
        )}
        style={{
          width: "800px",
          maxWidth: "800px",
          top: "16px",
          bottom: "16px",
          height: "calc(100vh - 32px)",
          right: editOpen ? "0px" : "8px",
        }}
      >
        <DrawerHeader className="sr-only">
          <DrawerTitle>Patient Details</DrawerTitle>
          <DrawerDescription>View details for {fullName}</DrawerDescription>
        </DrawerHeader>

        <DrawerPanel className="flex flex-col gap-4 p-6">
          {/* Profile Header */}
          <div className="flex flex-col items-center gap-3 pb-2 text-center">
            <Avatar className="size-24">
              <AvatarFallback className="text-2xl">{initials}</AvatarFallback>
            </Avatar>

            <div className="flex flex-col">
              <h2 className="font-heading text-xl font-bold">{fullName}</h2>
              <p className="text-sm text-muted-foreground">
                Patient ID: #{patient.id.slice(-8).toUpperCase()}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <Badge variant="outline">
                <DropletIcon />
                {bloodGroup}
              </Badge>
              {patient.gender && (
                <div className="flex items-center gap-2">
                  <UserIcon className="size-4 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">{genderLabel}</span>
                </div>
              )}
            </div>
          </div>

          <DataCard title="Contact Information">
            <dl className="grid gap-4">
              <DetailItem icon={MailIcon} label="Email Address" value={patient.email || "Not provided"} />
              <DetailItem icon={PhoneIcon} label="Phone Number" value={patient.phone || "Not provided"} />
              <DetailItem icon={MapPinIcon} label="Address" value={patient.address || "Not provided"} />
            </dl>
          </DataCard>

          <DataCard title="Medical Information">
            <dl className="grid grid-cols-2 gap-4">
              <DetailItem
                icon={CalendarIcon}
                label={`DOB (${calculateAge(patient.date_of_birth)})`}
                value={formatDate(patient.date_of_birth)}
              />
              <DetailItem icon={DropletIcon} label="Blood Group" value={patient.blood_group || "-"} />
              <DetailItem
                icon={CircleAlertIcon}
                label="Allergies"
                value={patient.allergies || "No known allergies"}
                className="col-span-2"
              />
            </dl>
          </DataCard>

          {patient.abha_id && (
            <DataCard title="ABHA (Ayushman Bharat)">
              <dl>
                <DetailItem icon={HeartIcon} label="ABHA ID" value={patient.abha_id} />
              </dl>
            </DataCard>
          )}

          <DataCard title="Emergency Contact">
            <dl className="grid gap-3">
              <DetailItem
                icon={UserIcon}
                label="Name"
                value={patient.emergency_contact_name || patient.emergency_contact || "Not provided"}
              />
              {patient.emergency_contact_phone && (
                <DetailItem icon={PhoneIcon} label="Phone" value={patient.emergency_contact_phone} />
              )}
            </dl>
          </DataCard>
        </DrawerPanel>

        {/* Footer Actions */}
        <DrawerFooter className="shrink-0 p-4">
          <div className="flex w-full gap-3">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => onEmail?.(patient)}
              disabled={!patient.email}
            >
              <MailIcon data-icon="inline-start" />
              Email
            </Button>
            <Button className="flex-1" onClick={onEdit}>
              <PencilIcon data-icon="inline-start" />
              Edit
            </Button>
            <Button
              variant="destructive-outline"
              className="flex-1"
              onClick={() => {
                onOpenChange(false);
                onDelete?.(patient);
              }}
            >
              <Trash2Icon data-icon="inline-start" />
              Delete
            </Button>
          </div>
        </DrawerFooter>
      </DrawerPopup>
    </Drawer>
  );
}
