"use client";

import { useState, useEffect } from "react";
import {
  Drawer,
  DrawerDescription,
  DrawerFooter,
  DrawerPanel,
  DrawerPopup,
  DrawerTitle,
} from "@khanect/ui";
import { Avatar, AvatarFallback } from "@khanect/ui";
import { Button } from "@khanect/ui";
import { Input } from "@khanect/ui";
import { Field, FieldLabel } from "@khanect/ui";
import { Frame, FrameHeader, FramePanel, FrameTitle } from "@khanect/ui";
import { Select, SelectPopup, SelectItem, SelectTrigger, SelectValue } from "@khanect/ui";
import {
  BriefcaseIcon,
  CalendarIcon,
  CheckIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
  ShieldIcon,
  UserIcon,
  XIcon,
} from "lucide-react";
import type { StaffMember } from "@khanect/data-layer";
import { StaffRoleBadge } from "./StaffViewSheet";

interface StaffMemberWithUI extends StaffMember {
  job_title?: string;
  phone?: string;
  status?: "active" | "onboarding" | "terminated";
  nationality?: string;
  location?: string;
  join_date?: string;
  department?: string;
}

interface StaffEditSheetProps {
  staff?: StaffMemberWithUI | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (staff: StaffMemberWithUI) => void;
  viewSheetOpen?: boolean;
  mode?: "add" | "edit";
}

const STATUS_ITEMS = [
  { value: "active", label: "Active" },
  { value: "onboarding", label: "Onboarding" },
  { value: "terminated", label: "Terminated" },
];

const EMPTY_STAFF: StaffMemberWithUI = {
  id: "",
  first_name: "",
  last_name: "",
  email: "",
  role: "provider",
  role_override: undefined,
  created_at: new Date().toISOString(),
  job_title: "",
  phone: "",
  status: "active",
  nationality: "",
  location: "",
  join_date: "",
  department: "",
};

export function StaffEditSheet({
  staff,
  open,
  onOpenChange,
  onSave,
  viewSheetOpen = false,
  mode = "edit",
}: StaffEditSheetProps) {
  const isAddMode = mode === "add";
  const [formData, setFormData] = useState<StaffMemberWithUI | null>(null);

  // Initialize form data when staff changes or mode changes
  useEffect(() => {
    if (isAddMode) {
      setFormData({ ...EMPTY_STAFF });
    } else if (staff) {
      setFormData({ ...staff });
    }
  }, [staff?.id, open, isAddMode]);

  if (!formData) return null;

  const fullName = isAddMode ? "New Staff" : `${formData.first_name} ${formData.last_name}`;
  const initials = isAddMode
    ? "+"
    : `${formData.first_name[0]}${formData.last_name[0]}`.toUpperCase();

  const handleSave = () => {
    onSave(formData);
    onOpenChange(false);
  };

  const handleCancel = () => {
    if (isAddMode) {
      setFormData({ ...EMPTY_STAFF });
    } else if (staff) {
      setFormData({ ...staff });
    }
    onOpenChange(false);
  };

  const updateField = (field: keyof StaffMemberWithUI, value: string) => {
    setFormData((prev) => (prev ? { ...prev, [field]: value } : null));
  };

  return (
    <Drawer open={open} onOpenChange={onOpenChange} position="right">
      <DrawerPopup
        showCloseButton
        portalProps={{ render: <div data-drawer-stack={viewSheetOpen ? "front" : undefined} /> }}
        className="!w-[620px] sm:max-w-none overflow-hidden transition-all duration-300 rounded-2xl"
        style={{
          right: isAddMode ? "8px" : viewSheetOpen ? "107px" : "0px",
          top: "16px",
          bottom: "16px",
          height: "calc(100vh - 32px)",
        }}
      >
        <DrawerTitle className="sr-only">{isAddMode ? "Add Staff" : "Edit Staff"}</DrawerTitle>
        <DrawerDescription className="sr-only">Edit details for {fullName}</DrawerDescription>

        <DrawerPanel className="flex flex-col gap-4">
          {/* Profile Header - Compact in Edit Mode */}
          <div className="flex items-center gap-4 pb-2">
            <Avatar className="size-16">
              <AvatarFallback className="text-xl">{initials}</AvatarFallback>
            </Avatar>
            <div className="flex min-w-0 flex-1 flex-col items-start gap-1">
              <p className="w-full truncate text-lg font-semibold">{fullName}</p>
              <StaffRoleBadge role={formData.role} />
            </div>
          </div>

          {/* Personal Information */}
          <Frame>
            <FrameHeader>
              <FrameTitle>Personal Information</FrameTitle>
            </FrameHeader>
            <FramePanel className="grid gap-4">
              <div className="grid grid-cols-2 gap-4">
                <Field>
                  <FieldLabel htmlFor="firstName">First Name</FieldLabel>
                  <Input
                    id="firstName"
                    value={formData.first_name}
                    onChange={(e) => updateField("first_name", e.target.value)}
                    placeholder="Enter first name"
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="lastName">Last Name</FieldLabel>
                  <Input
                    id="lastName"
                    value={formData.last_name}
                    onChange={(e) => updateField("last_name", e.target.value)}
                    placeholder="Enter last name"
                  />
                </Field>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Field>
                  <FieldLabel htmlFor="jobTitle">
                    <BriefcaseIcon aria-hidden="true" />
                    Job Title
                  </FieldLabel>
                  <Input
                    id="jobTitle"
                    value={formData.job_title || ""}
                    onChange={(e) => updateField("job_title", e.target.value)}
                    placeholder="Enter job title"
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="status">Status</FieldLabel>
                  <Select
                    items={STATUS_ITEMS}
                    value={formData.status || "active"}
                    onValueChange={(value) => {
                      if (value) updateField("status", value);
                    }}
                  >
                    <SelectTrigger id="status">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectPopup>
                      {STATUS_ITEMS.map((item) => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectPopup>
                  </Select>
                </Field>
              </div>
            </FramePanel>
          </Frame>

          {/* Contact Information */}
          <Frame>
            <FrameHeader>
              <FrameTitle>Contact Information</FrameTitle>
            </FrameHeader>
            <FramePanel className="grid gap-4">
              <Field>
                <FieldLabel htmlFor="email">
                  <MailIcon aria-hidden="true" />
                  Email Address
                </FieldLabel>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => updateField("email", e.target.value)}
                  placeholder="email@example.com"
                />
              </Field>

              <div className="grid grid-cols-2 gap-4">
                <Field>
                  <FieldLabel htmlFor="phone">
                    <PhoneIcon aria-hidden="true" />
                    Phone
                  </FieldLabel>
                  <Input
                    id="phone"
                    value={formData.phone || ""}
                    onChange={(e) => updateField("phone", e.target.value)}
                    placeholder="+1 234 567 8900"
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="location">
                    <MapPinIcon aria-hidden="true" />
                    Location
                  </FieldLabel>
                  <Input
                    id="location"
                    value={formData.location || ""}
                    onChange={(e) => updateField("location", e.target.value)}
                    placeholder="City, Country"
                  />
                </Field>
              </div>
            </FramePanel>
          </Frame>

          {/* Additional Details */}
          <Frame>
            <FrameHeader>
              <FrameTitle>Additional Details</FrameTitle>
            </FrameHeader>
            <FramePanel className="grid gap-4">
              <div className="grid grid-cols-2 gap-4">
                <Field>
                  <FieldLabel htmlFor="nationality">
                    <UserIcon aria-hidden="true" />
                    Nationality
                  </FieldLabel>
                  <Input
                    id="nationality"
                    value={formData.nationality || ""}
                    onChange={(e) => updateField("nationality", e.target.value)}
                    placeholder="e.g., American"
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="joinDate">
                    <CalendarIcon aria-hidden="true" />
                    Join Date
                  </FieldLabel>
                  <Input
                    id="joinDate"
                    type="date"
                    value={formData.join_date || ""}
                    onChange={(e) => updateField("join_date", e.target.value)}
                  />
                </Field>
              </div>

              <Field>
                <FieldLabel htmlFor="department">
                  <ShieldIcon aria-hidden="true" />
                  Department
                </FieldLabel>
                <Input
                  id="department"
                  value={formData.department || ""}
                  onChange={(e) => updateField("department", e.target.value)}
                  placeholder="e.g., General"
                />
              </Field>
            </FramePanel>
          </Frame>
        </DrawerPanel>

        {/* Footer Actions */}
        <DrawerFooter>
          <div className="flex flex-1 gap-3">
            <Button variant="outline" className="flex-1" onClick={handleCancel}>
              <XIcon data-icon="inline-start" />
              Cancel
            </Button>
            <Button className="flex-1" onClick={handleSave}>
              <CheckIcon data-icon="inline-start" />
              {isAddMode ? "Create" : "Save"}
            </Button>
          </div>
        </DrawerFooter>
      </DrawerPopup>
    </Drawer>
  );
}
