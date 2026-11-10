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
import { Badge } from "@khanect/ui";
import { Button } from "@khanect/ui";
import { Input } from "@khanect/ui";
import { Label } from "@khanect/ui";
import { Card, CardPanel, CardHeader, CardTitle } from "@khanect/ui";
import { Select, SelectPopup, SelectItem, SelectTrigger, SelectValue } from "@khanect/ui";
import {
  BriefcaseIcon,
  BuildingIcon,
  CalendarIcon,
  CheckIcon,
  MailIcon,
  MapPinIcon,
  PackageIcon,
  PhoneIcon,
  ShieldIcon,
  StethoscopeIcon,
  UserIcon,
  UsersIcon,
  XIcon,
} from "lucide-react";
import type { StaffMember } from "@khanect/data-layer";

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

const ROLE_CONFIG: Record<
  string,
  { icon: React.ComponentType; label: string; color: string; bg: string }
> = {
  admin: { icon: ShieldIcon, label: "Administrator", color: "text-primary", bg: "bg-primary/10" },
  provider: {
    icon: StethoscopeIcon,
    label: "Healthcare Provider",
    color: "text-primary",
    bg: "bg-primary/10",
  },
  fulfillment: {
    icon: PackageIcon,
    label: "Fulfillment Staff",
    color: "text-muted-foreground",
    bg: "bg-muted",
  },
  facilities: {
    icon: BuildingIcon,
    label: "Facilities Staff",
    color: "text-muted-foreground",
    bg: "bg-muted",
  },
  super_admin: {
    icon: ShieldIcon,
    label: "Super Admin",
    color: "text-destructive",
    bg: "bg-destructive-subtle",
  },
};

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

  const roleConfig = ROLE_CONFIG[formData.role.toLowerCase()] || {
    icon: UsersIcon,
    label: formData.role.replace(/_/g, " "),
    color: "text-muted-foreground",
    bg: "bg-muted",
  };
  const RoleIcon = roleConfig.icon;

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

        <DrawerPanel>
          {/* Profile Header - Compact in Edit Mode */}
          <div className="flex items-center gap-4 mb-6">
            <Avatar className="size-16 ring-2 ring-background">
              <AvatarFallback className="text-xl font-medium bg-muted">{initials}</AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-lg truncate text-muted-foreground">{fullName}</p>
              <Badge
                variant="secondary"
                className={`mt-1 gap-1.5 ${roleConfig.bg} ${roleConfig.color} border-0 font-medium uppercase text-xs`}
              >
                <RoleIcon />
                {roleConfig.label}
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
            <CardPanel className="grid gap-4">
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
                  <Label htmlFor="jobTitle" className="text-sm flex items-center gap-2">
                    <BriefcaseIcon />
                    Job Title
                  </Label>
                  <Input
                    id="jobTitle"
                    value={formData.job_title || ""}
                    onChange={(e) => updateField("job_title", e.target.value)}
                    placeholder="Enter job title"
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="status" className="text-sm">
                    Status
                  </Label>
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
                </div>
              </div>
            </CardPanel>
          </Card>

          {/* Contact Information Card */}
          <Card className="mb-4">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
                Contact Information
              </CardTitle>
            </CardHeader>
            <CardPanel className="grid gap-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="email" className="text-sm flex items-center gap-2">
                  <MailIcon />
                  Email Address
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => updateField("email", e.target.value)}
                  placeholder="email@example.com"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="phone" className="text-sm flex items-center gap-2">
                    <PhoneIcon />
                    Phone
                  </Label>
                  <Input
                    id="phone"
                    value={formData.phone || ""}
                    onChange={(e) => updateField("phone", e.target.value)}
                    placeholder="+1 234 567 8900"
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="location" className="text-sm flex items-center gap-2">
                    <MapPinIcon />
                    Location
                  </Label>
                  <Input
                    id="location"
                    value={formData.location || ""}
                    onChange={(e) => updateField("location", e.target.value)}
                    placeholder="City, Country"
                  />
                </div>
              </div>
            </CardPanel>
          </Card>

          {/* Additional Details Card */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
                Additional Details
              </CardTitle>
            </CardHeader>
            <CardPanel className="grid gap-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="nationality" className="text-sm flex items-center gap-2">
                    <UserIcon />
                    Nationality
                  </Label>
                  <Input
                    id="nationality"
                    value={formData.nationality || ""}
                    onChange={(e) => updateField("nationality", e.target.value)}
                    placeholder="e.g., American"
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="joinDate" className="text-sm flex items-center gap-2">
                    <CalendarIcon />
                    Join Date
                  </Label>
                  <Input
                    id="joinDate"
                    type="date"
                    value={formData.join_date || ""}
                    onChange={(e) => updateField("join_date", e.target.value)}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="department" className="text-sm flex items-center gap-2">
                  <ShieldIcon />
                  Department
                </Label>
                <Input
                  id="department"
                  value={formData.department || ""}
                  onChange={(e) => updateField("department", e.target.value)}
                  placeholder="e.g., General"
                />
              </div>
            </CardPanel>
          </Card>
        </DrawerPanel>

        {/* Footer Actions */}
        <DrawerFooter>
          <div className="flex flex-1 gap-3">
            <Button variant="outline" className="flex-1" onClick={handleCancel}>
              <XIcon data-icon="inline-start" />
              <span className="ml-2">Cancel</span>
            </Button>
            <Button className="flex-1" onClick={handleSave}>
              <CheckIcon data-icon="inline-start" />
              <span className="ml-2">{isAddMode ? "Create" : "Save"}</span>
            </Button>
          </div>
        </DrawerFooter>
      </DrawerPopup>
    </Drawer>
  );
}
