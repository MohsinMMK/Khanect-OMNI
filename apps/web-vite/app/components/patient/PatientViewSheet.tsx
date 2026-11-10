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
import { Card, CardPanel, CardHeader, CardTitle } from "@khanect/ui";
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
} from "lucide-react";
import type { Patient, PatientDetail } from "@khanect/data-layer";
import { cn } from "@khanect/ui";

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

function formatDate(value: string | null | undefined) {
  if (!value) return "-";
  return new Date(value).toLocaleDateString([], {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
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
  const bloodGroupStyle = BLOOD_GROUP_COLORS[bloodGroup] || "text-muted-foreground bg-muted";

  return (
    <Drawer open={open} onOpenChange={onOpenChange} position="right">
      <DrawerPopup
        showCloseButton
        portalProps={{ render: <div data-drawer-stack={editOpen ? "behind" : undefined} /> }}
        className={cn(
          "!w-[800px] !max-w-[800px] sm:max-w-none p-0 overflow-hidden flex-col rounded-4xl transition-all",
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

        <DrawerPanel className="p-6">
          {/* Profile Header */}
          <div className="flex flex-col items-center text-center mb-6">
            <Avatar className="size-24 ring-4 ring-background">
              <AvatarFallback className="text-2xl font-medium bg-muted">{initials}</AvatarFallback>
            </Avatar>

            <h2 className="mt-4 text-xl font-semibold">{fullName}</h2>
            <p className="text-sm text-muted-foreground">
              Patient ID: #{patient.id.slice(-8).toUpperCase()}
            </p>

            <div className="flex items-center gap-3 mt-3">
              <Badge
                variant="secondary"
                className={`gap-1.5 ${bloodGroupStyle} border-0 font-medium uppercase text-xs tracking-wide`}
              >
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

          {/* Contact Information Card */}
          <Card className="mb-4">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
                Contact Information
              </CardTitle>
            </CardHeader>
            <CardPanel className="grid gap-4">
              <div className="flex items-center gap-4">
                <div className="flex items-center justify-center size-10 rounded-2xl bg-muted">
                  <MailIcon />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-muted-foreground">{patient.email || "Not provided"}</p>
                  <p className="text-xs text-muted-foreground">Email Address</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex items-center justify-center size-10 rounded-2xl bg-muted">
                  <PhoneIcon />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-muted-foreground">{patient.phone || "Not provided"}</p>
                  <p className="text-xs text-muted-foreground">Phone Number</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex items-center justify-center size-10 rounded-2xl bg-muted">
                  <MapPinIcon />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-muted-foreground">{patient.address || "Not provided"}</p>
                  <p className="text-xs text-muted-foreground">Address</p>
                </div>
              </div>
            </CardPanel>
          </Card>

          {/* Medical Information Card */}
          <Card className="mb-4">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
                Medical Information
              </CardTitle>
            </CardHeader>
            <CardPanel>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-3">
                  <div className="flex items-center justify-center size-10 rounded-2xl bg-muted">
                    <CalendarIcon />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">{formatDate(patient.date_of_birth)}</p>
                    <p className="text-xs text-muted-foreground">
                      DOB ({calculateAge(patient.date_of_birth)})
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex items-center justify-center size-10 rounded-2xl bg-muted">
                    <DropletIcon />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">{patient.blood_group || "-"}</p>
                    <p className="text-xs text-muted-foreground">Blood Group</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 col-span-2">
                  <div className="flex items-center justify-center size-10 rounded-2xl bg-muted">
                    <CircleAlertIcon />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-muted-foreground">
                      {patient.allergies || "No known allergies"}
                    </p>
                    <p className="text-xs text-muted-foreground">Allergies</p>
                  </div>
                </div>
              </div>
            </CardPanel>
          </Card>

          {/* ABHA ID Card */}
          {patient.abha_id && (
            <Card className="mb-4">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
                  ABHA (Ayushman Bharat)
                </CardTitle>
              </CardHeader>
              <CardPanel>
                <div className="flex items-center gap-3">
                  <div className="flex items-center justify-center size-10 rounded-2xl bg-primary/10 text-primary">
                    <HeartIcon />
                  </div>
                  <div>
                    <p className="text-sm font-medium font-mono text-muted-foreground">{patient.abha_id}</p>
                    <p className="text-xs text-muted-foreground">ABHA ID</p>
                  </div>
                </div>
              </CardPanel>
            </Card>
          )}

          {/* Emergency Contact Card */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
                Emergency Contact
              </CardTitle>
            </CardHeader>
            <CardPanel>
              <div className="grid gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex items-center justify-center size-10 rounded-2xl bg-muted">
                    <UserIcon />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">
                      {patient.emergency_contact_name ||
                        patient.emergency_contact ||
                        "Not provided"}
                    </p>
                    <p className="text-xs text-muted-foreground">Name</p>
                  </div>
                </div>

                {patient.emergency_contact_phone && (
                  <div className="flex items-center gap-3">
                    <div className="flex items-center justify-center size-10 rounded-2xl bg-muted">
                      <PhoneIcon />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">{patient.emergency_contact_phone}</p>
                      <p className="text-xs text-muted-foreground">Phone</p>
                    </div>
                  </div>
                )}
              </div>
            </CardPanel>
          </Card>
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
              <MailIcon data-icon="inline-end" />
              <span className="ml-2">Email</span>
            </Button>
            <Button className="flex-1" onClick={onEdit}>
              <PencilIcon data-icon="inline-start" />
              <span className="ml-2">Edit</span>
            </Button>
            <Button
              variant="outline"
              className="flex-1 text-destructive hover:text-destructive hover:bg-destructive/10"
              onClick={() => {
                onOpenChange(false);
                onDelete?.(patient);
              }}
            >
              <Trash2Icon data-icon="inline-start" />
              <span className="ml-2">Delete</span>
            </Button>
          </div>
        </DrawerFooter>
      </DrawerPopup>
    </Drawer>
  );
}
