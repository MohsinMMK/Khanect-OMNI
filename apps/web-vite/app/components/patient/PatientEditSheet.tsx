"use client";

import { useState, useEffect } from "react";
import { cn } from "@khanect/ui";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@khanect/ui";
import { Avatar, AvatarFallback } from "@khanect/ui";
import { Badge } from "@khanect/ui";
import { Button } from "@khanect/ui";
import { Input } from "@khanect/ui";
import { Label } from "@khanect/ui";
import { Card, CardContent, CardHeader, CardTitle } from "@khanect/ui";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@khanect/ui";
import {
  Envelope,
  Phone,
  MapPin,
  Calendar,
  User,
  Drop,
  WarningCircle,
  Heart,
  X,
  Check,
  IdentificationCard,
} from "@/components/icons/hugeicons";
import type {
  Patient,
  PatientDetail,
  CreatePatientInput,
  UpdatePatientInput,
} from "@khanect/data-layer";

type PatientWithDetail = Patient & Partial<Omit<PatientDetail, keyof Patient>>;
type PatientFormData = PatientWithDetail;

interface PatientEditSheetProps {
  patient?: PatientWithDetail | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (data: CreatePatientInput | UpdatePatientInput) => void;
  viewSheetOpen?: boolean;
  mode?: "add" | "edit";
}

const EMPTY_PATIENT: PatientFormData = {
  id: "",
  first_name: "",
  last_name: "",
  email: "",
  phone: "",
  date_of_birth: "",
  gender: undefined,
  abha_id: "",
  address: "",
  blood_group: "",
  allergies: "",
  emergency_contact: "",
  emergency_contact_name: "",
  emergency_contact_phone: "",
  created_at: new Date().toISOString(),
};

const GENDER_OPTIONS = [
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
  { value: "other", label: "Other" },
  { value: "prefer_not_to_say", label: "Prefer not to say" },
] as const;

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] as const;

export function PatientEditSheet({
  patient,
  open,
  onOpenChange,
  onSave,
  viewSheetOpen = false,
  mode = "edit",
}: PatientEditSheetProps) {
  const isAddMode = mode === "add";
  const [formData, setFormData] = useState<PatientFormData | null>(null);

  // Initialize form data when patient changes or mode changes
  useEffect(() => {
    if (isAddMode) {
      setFormData({ ...EMPTY_PATIENT });
    } else if (patient) {
      setFormData({ ...patient });
    }
  }, [patient?.id, open, isAddMode]);

  if (!formData) return null;

  const fullName = isAddMode ? "New Patient" : `${formData.first_name} ${formData.last_name}`;
  const initials = isAddMode
    ? "+"
    : `${formData.first_name[0]}${formData.last_name[0]}`.toUpperCase();

  const handleSave = () => {
    if (isAddMode) {
      const createData: CreatePatientInput = {
        first_name: formData.first_name,
        last_name: formData.last_name,
        date_of_birth: formData.date_of_birth || undefined,
        gender: formData.gender as (typeof GENDER_OPTIONS)[number]["value"] | undefined,
        phone: formData.phone || undefined,
        email: formData.email || undefined,
        abha_id: formData.abha_id || undefined,
        address: formData.address || undefined,
        emergency_contact: formData.emergency_contact || undefined,
      };
      onSave(createData);
    } else {
      const updateData: UpdatePatientInput = {
        id: formData.id,
        first_name: formData.first_name,
        last_name: formData.last_name,
        date_of_birth: formData.date_of_birth || undefined,
        gender: formData.gender as (typeof GENDER_OPTIONS)[number]["value"] | undefined,
        phone: formData.phone || undefined,
        email: formData.email || undefined,
        abha_id: formData.abha_id || undefined,
        address: formData.address || undefined,
        emergency_contact: formData.emergency_contact || undefined,
      };
      onSave(updateData);
    }
    onOpenChange(false);
  };

  const handleCancel = () => {
    if (isAddMode) {
      setFormData({ ...EMPTY_PATIENT });
    } else if (patient) {
      setFormData({ ...patient });
    }
    onOpenChange(false);
  };

  const updateField = <K extends keyof PatientFormData>(field: K, value: PatientFormData[K]) => {
    setFormData((prev) => (prev ? { ...prev, [field]: value } : null));
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className={cn(
          "!w-[620px] sm:max-w-none p-0 overflow-hidden flex-col transition-all duration-300 rounded-4xl",
          viewSheetOpen && "z-[60]",
        )}
        style={{
          right: isAddMode ? "8px" : viewSheetOpen ? "107px" : "0px",
          top: "16px",
          bottom: "16px",
          height: "calc(100vh - 32px)",
        }}
      >
        <SheetHeader className="sr-only">
          <SheetTitle>{isAddMode ? "Add Patient" : "Edit Patient"}</SheetTitle>
          <SheetDescription>Edit details for {fullName}</SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto p-6">
          {/* Profile Header - Compact in Edit Mode */}
          <div className="flex items-center gap-4 mb-6">
            <Avatar className="size-16 ring-2 ring-background shadow-sm">
              <AvatarFallback className="text-xl font-medium bg-muted">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-lg truncate">{fullName}</p>
              <Badge
                variant="secondary"
                className="mt-1 gap-1.5 text-success bg-success-subtle border-0 font-medium uppercase text-xs"
              >
                <Heart weight="fill" />
                Patient
              </Badge>
            </div>
          </div>

          {/* Personal Information Card */}
          <Card className="mb-4">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
                Personal Information
              </CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="firstName" className="text-sm">
                    First Name
                  </Label>
                  <Input
                    id="firstName"
                    value={formData.first_name}
                    onChange={(e) => updateField("first_name", e.target.value)}
                    placeholder="Enter first name"
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="lastName" className="text-sm">
                    Last Name
                  </Label>
                  <Input
                    id="lastName"
                    value={formData.last_name}
                    onChange={(e) => updateField("last_name", e.target.value)}
                    placeholder="Enter last name"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="dateOfBirth" className="text-sm flex items-center gap-2">
                    <Calendar />
                    Date of Birth
                  </Label>
                  <Input
                    id="dateOfBirth"
                    type="date"
                    value={formData.date_of_birth || ""}
                    onChange={(e) => updateField("date_of_birth", e.target.value)}
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="gender" className="text-sm flex items-center gap-2">
                    <User />
                    Gender
                  </Label>
                  <Select
                    value={formData.gender || ""}
                    onValueChange={(value) => updateField("gender", value || undefined)}
                  >
                    <SelectTrigger id="gender">
                      <SelectValue placeholder="Select gender" />
                    </SelectTrigger>
                    <SelectContent>
                      {GENDER_OPTIONS.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Contact Information Card */}
          <Card className="mb-4">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
                Contact Information
              </CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="email" className="text-sm flex items-center gap-2">
                  <Envelope />
                  Email Address
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email || ""}
                  onChange={(e) => updateField("email", e.target.value)}
                  placeholder="email@example.com"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="phone" className="text-sm flex items-center gap-2">
                    <Phone />
                    Phone
                  </Label>
                  <Input
                    id="phone"
                    value={formData.phone || ""}
                    onChange={(e) => updateField("phone", e.target.value)}
                    placeholder="+91 98765 43210"
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="abhaId" className="text-sm flex items-center gap-2">
                    <IdentificationCard />
                    ABHA ID
                  </Label>
                  <Input
                    id="abhaId"
                    value={formData.abha_id || ""}
                    onChange={(e) => updateField("abha_id", e.target.value)}
                    placeholder="Enter ABHA ID"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="address" className="text-sm flex items-center gap-2">
                  <MapPin />
                  Address
                </Label>
                <Input
                  id="address"
                  value={formData.address || ""}
                  onChange={(e) => updateField("address", e.target.value)}
                  placeholder="Full address"
                />
              </div>
            </CardContent>
          </Card>

          {/* Medical Information Card */}
          <Card className="mb-4">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
                Medical Information
              </CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="bloodGroup" className="text-sm flex items-center gap-2">
                    <Drop />
                    Blood Group
                  </Label>
                  <Select
                    value={formData.blood_group || ""}
                    onValueChange={(value) => updateField("blood_group", value || undefined)}
                  >
                    <SelectTrigger id="bloodGroup">
                      <SelectValue placeholder="Select blood group" />
                    </SelectTrigger>
                    <SelectContent>
                      {BLOOD_GROUPS.map((bg) => (
                        <SelectItem key={bg} value={bg}>
                          {bg}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="allergies" className="text-sm flex items-center gap-2">
                  <WarningCircle />
                  Allergies
                </Label>
                <Input
                  id="allergies"
                  value={formData.allergies || ""}
                  onChange={(e) => updateField("allergies", e.target.value)}
                  placeholder="List any known allergies"
                />
              </div>
            </CardContent>
          </Card>

          {/* Emergency Contact Card */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
                Emergency Contact
              </CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="emergencyName" className="text-sm flex items-center gap-2">
                    <User />
                    Contact Name
                  </Label>
                  <Input
                    id="emergencyName"
                    value={formData.emergency_contact_name || ""}
                    onChange={(e) => updateField("emergency_contact_name", e.target.value)}
                    placeholder="Emergency contact name"
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="emergencyPhone" className="text-sm flex items-center gap-2">
                    <Phone />
                    Contact Phone
                  </Label>
                  <Input
                    id="emergencyPhone"
                    value={formData.emergency_contact_phone || ""}
                    onChange={(e) => updateField("emergency_contact_phone", e.target.value)}
                    placeholder="Emergency contact phone"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Footer Actions */}
        <div className="flex-shrink-0 p-4 border-t bg-muted/50">
          <div className="flex gap-3">
            <Button variant="outline" className="flex-1" onClick={handleCancel}>
              <X data-icon="inline-start" />
              <span className="ml-2">Cancel</span>
            </Button>
            <Button
              className="flex-1"
              onClick={handleSave}
              disabled={!formData.first_name || !formData.last_name}
            >
              <Check data-icon="inline-start" />
              <span className="ml-2">{isAddMode ? "Create" : "Save"}</span>
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
