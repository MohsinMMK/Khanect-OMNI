"use client";

import { useState, useEffect } from "react";
import { cn } from "@khanect/ui";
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
import { Input } from "@khanect/ui";
import { Label } from "@khanect/ui";
import { Separator } from "@khanect/ui";
import { Select, SelectPopup, SelectItem, SelectTrigger, SelectValue } from "@khanect/ui";
import {
  BriefcaseIcon,
  BuildingIcon,
  CalendarIcon,
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  MailIcon,
  MapPinIcon,
  PackageIcon,
  PencilIcon,
  PhoneIcon,
  ShieldIcon,
  StethoscopeIcon,
  Trash2Icon,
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

interface StaffDetailSheetProps {
  staff: StaffMemberWithUI | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEdit?: (staff: StaffMemberWithUI) => void;
  onDelete?: (staff: StaffMemberWithUI) => void;
  onEmail?: (staff: StaffMemberWithUI) => void;
  onSave?: (staff: StaffMemberWithUI) => void;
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

const STATUS_CONFIG: Record<string, { dot: string; label: string }> = {
  active: { dot: "bg-chart-2", label: "Active" },
  onboarding: { dot: "bg-chart-3", label: "Onboarding" },
  terminated: { dot: "bg-destructive", label: "Terminated" },
};

const STATUS_ITEMS = Object.entries(STATUS_CONFIG).map(([value, { label }]) => ({ value, label }));

const COUNTRY_FLAGS: Record<string, string> = {
  japanese: "🇯🇵",
  american: "🇺🇸",
  brazilian: "🇧🇷",
  korean: "🇰🇷",
  indonesian: "🇮🇩",
};

export function StaffDetailSheet({
  staff,
  open,
  onOpenChange,
  onEdit,
  onDelete,
  onEmail,
  onSave,
}: StaffDetailSheetProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [formData, setFormData] = useState<StaffMemberWithUI | null>(null);

  // Initialize form data when staff changes
  useEffect(() => {
    if (staff) {
      setFormData({ ...staff });
      setIsExpanded(false); // Reset to peek mode on new staff
    }
  }, [staff?.id, open]);

  // Close sheet when pressing Escape in peek mode
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isExpanded) {
        setIsExpanded(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isExpanded]);

  if (!staff || !formData) return null;

  const roleConfig = ROLE_CONFIG[staff.role.toLowerCase()] || {
    icon: UsersIcon,
    label: staff.role.replace(/_/g, " "),
    color: "text-muted-foreground",
    bg: "bg-muted",
  };
  const RoleIcon = roleConfig.icon;

  const statusConfig = STATUS_CONFIG[formData.status || "active"] || STATUS_CONFIG.active;
  const fullName = `${formData.first_name} ${formData.last_name}`;
  const initials = `${formData.first_name[0]}${formData.last_name[0]}`.toUpperCase();
  const flag = COUNTRY_FLAGS[formData.nationality?.toLowerCase() || ""] || "🌍";

  const handleSave = () => {
    onSave?.(formData);
    onEdit?.(formData);
    setIsExpanded(false); // Collapse back to peek mode
  };

  const handleCancel = () => {
    setFormData({ ...staff });
    setIsExpanded(false); // Collapse back to peek mode
  };

  const updateField = (field: keyof StaffMemberWithUI, value: string) => {
    setFormData((prev) => (prev ? { ...prev, [field]: value } : null));
  };

  return (
    <Drawer open={open} onOpenChange={onOpenChange} position="right">
      <DrawerPopup
        showCloseButton
        className={cn(
          "transition-all duration-300 ease-in-out overflow-hidden",
          isExpanded ? "w-full sm:max-w-2xl" : "w-80",
        )}
      >
        {/* Expand/Collapse Toggle Button */}
        <Button
          variant="secondary"
          size="icon"
          className="absolute -left-4 top-20 h-8 w-4 rounded-l-md rounded-r-none z-50 p-0 min-w-0"
          onClick={() => setIsExpanded(!isExpanded)}
          aria-label={isExpanded ? "Collapse panel" : "Expand panel"}
        >
          {isExpanded ? (
            <ChevronLeftIcon data-icon="inline-end" />
          ) : (
            <ChevronRightIcon data-icon="inline-end" />
          )}
        </Button>

        <DrawerHeader>
          <DrawerTitle className="sr-only">Staff Details</DrawerTitle>
          <DrawerDescription className="sr-only">
            Detailed information about {fullName}
          </DrawerDescription>
        </DrawerHeader>

        <DrawerPanel className="px-0">
          {/* Profile Header */}
          <div className="flex flex-col items-center text-center px-6 pb-6">
            <Avatar
              className={cn(
                "ring-4 ring-background transition-all duration-300",
                isExpanded ? "size-24" : "size-16",
              )}
            >
              <AvatarFallback className="text-xl font-medium bg-muted">{initials}</AvatarFallback>
            </Avatar>

            <h2
              className={cn(
                "mt-3 font-semibold transition-all duration-300",
                isExpanded ? "text-xl" : "text-base",
              )}
            >
              {fullName}
            </h2>

            {!isExpanded && (
              <p className="text-sm text-muted-foreground mt-1">
                {formData.job_title || staff.role.replace(/_/g, " ")}
              </p>
            )}

            {/* Role Badge */}
            <Badge
              variant="secondary"
              className={cn(
                "mt-2 gap-1.5 border-0 font-medium uppercase tracking-wide",
                roleConfig.bg,
                roleConfig.color,
                isExpanded ? "text-xs" : "text-xs",
              )}
            >
              <RoleIcon />
              {roleConfig.label}
            </Badge>

            {/* Status */}
            <div className="flex items-center gap-2 mt-2">
              <span
                className={cn("rounded-full", statusConfig.dot, isExpanded ? "size-2" : "size-1.5")}
              />
              <span className={cn("text-muted-foreground", isExpanded ? "text-sm" : "text-xs")}>
                {statusConfig.label}
              </span>
            </div>
          </div>

          <Separator />

          {/* Content: Peek Mode vs Expanded Mode */}
          {isExpanded ? (
            // EXPANDED MODE: Full Edit Form
            <div className="px-6 py-6 gap-y-6">
              {/* Name Fields */}
              <div className="grid grid-cols-2 gap-3">
                <div className="gap-y-1.5">
                  <Label htmlFor="firstName" className="text-xs">
                    First Name
                  </Label>
                  <Input
                    id="firstName"
                    value={formData.first_name}
                    onChange={(e) => updateField("first_name", e.target.value)}
                    className="h-9"
                  />
                </div>
                <div className="gap-y-1.5">
                  <Label htmlFor="lastName" className="text-xs">
                    Last Name
                  </Label>
                  <Input
                    id="lastName"
                    value={formData.last_name}
                    onChange={(e) => updateField("last_name", e.target.value)}
                    className="h-9"
                  />
                </div>
              </div>

              {/* Job Title */}
              <div className="gap-y-1.5">
                <Label htmlFor="jobTitle" className="text-xs flex items-center gap-1.5">
                  <BriefcaseIcon className="size-3" />
                  Job Title
                </Label>
                <Input
                  id="jobTitle"
                  value={formData.job_title || ""}
                  onChange={(e) => updateField("job_title", e.target.value)}
                  className="h-9"
                  placeholder="Enter job title"
                />
              </div>

              {/* Status */}
              <div className="gap-y-1.5">
                <Label htmlFor="status" className="text-xs">
                  Status
                </Label>
                <Select
                  items={STATUS_ITEMS}
                  value={formData.status || "active"}
                  onValueChange={(value) => {
                    if (value) updateField("status", value);
                  }}
                >
                  <SelectTrigger id="status" className="h-9">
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

              <Separator />

              {/* Contact Information */}
              <div className="gap-y-3">
                <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Contact Information
                </h3>

                <div className="gap-y-1.5">
                  <Label htmlFor="email" className="text-xs flex items-center gap-1.5">
                    <MailIcon className="size-3" />
                    Email
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => updateField("email", e.target.value)}
                    className="h-9"
                  />
                </div>

                <div className="gap-y-1.5">
                  <Label htmlFor="phone" className="text-xs flex items-center gap-1.5">
                    <PhoneIcon className="size-3" />
                    Phone
                  </Label>
                  <Input
                    id="phone"
                    value={formData.phone || ""}
                    onChange={(e) => updateField("phone", e.target.value)}
                    className="h-9"
                    placeholder="+1 234 567 8900"
                  />
                </div>

                <div className="gap-y-1.5">
                  <Label htmlFor="location" className="text-xs flex items-center gap-1.5">
                    <MapPinIcon className="size-3" />
                    Location
                  </Label>
                  <Input
                    id="location"
                    value={formData.location || ""}
                    onChange={(e) => updateField("location", e.target.value)}
                    className="h-9"
                    placeholder="City, Country"
                  />
                </div>
              </div>

              <Separator />

              {/* Additional Details */}
              <div className="gap-y-3">
                <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Additional Details
                </h3>

                <div className="gap-y-1.5">
                  <Label htmlFor="nationality" className="text-xs flex items-center gap-1.5">
                    <UserIcon className="size-3" />
                    Nationality
                  </Label>
                  <Input
                    id="nationality"
                    value={formData.nationality || ""}
                    onChange={(e) => updateField("nationality", e.target.value)}
                    className="h-9"
                    placeholder="e.g., American"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="gap-y-1.5">
                    <Label htmlFor="joinDate" className="text-xs flex items-center gap-1.5">
                      <CalendarIcon className="size-3" />
                      Join Date
                    </Label>
                    <Input
                      id="joinDate"
                      type="date"
                      value={formData.join_date || ""}
                      onChange={(e) => updateField("join_date", e.target.value)}
                      className="h-9"
                    />
                  </div>
                  <div className="gap-y-1.5">
                    <Label htmlFor="department" className="text-xs flex items-center gap-1.5">
                      <ShieldIcon className="size-3" />
                      Department
                    </Label>
                    <Input
                      id="department"
                      value={formData.department || ""}
                      onChange={(e) => updateField("department", e.target.value)}
                      className="h-9"
                      placeholder="e.g., General"
                    />
                  </div>
                </div>
              </div>

              <Separator />

              {/* Staff ID */}
              <div>
                <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-3">
                  Staff ID
                </h3>
                <div className="flex items-center justify-between p-3 rounded-3xl bg-muted">
                  <span className="text-sm font-mono">#{staff.id.toUpperCase()}</span>
                  <Badge variant="outline" className="text-xs">
                    {staff.role_override ? "Role Override Active" : "Standard Access"}
                  </Badge>
                </div>
              </div>
            </div>
          ) : (
            // PEEK MODE: Summary View
            <div className="px-6 py-4 gap-y-4">
              {/* Quick Info */}
              <div className="gap-y-3">
                <div className="flex items-center gap-3">
                  <div className="flex items-center justify-center size-8 rounded-3xl bg-muted">
                    <MailIcon className="size-4 text-muted-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate text-muted-foreground">{formData.email}</p>
                    <p className="text-xs text-muted-foreground">Email</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex items-center justify-center size-8 rounded-3xl bg-muted">
                    <PhoneIcon className="size-4 text-muted-foreground" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-muted-foreground">{formData.phone || "-"}</p>
                    <p className="text-xs text-muted-foreground">Phone</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex items-center justify-center size-8 rounded-3xl bg-muted text-base">
                    {flag}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium capitalize text-muted-foreground">{formData.nationality || "-"}</p>
                    <p className="text-xs text-muted-foreground">Nationality</p>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Staff ID Summary */}
              <div className="flex items-center justify-between p-2 rounded-3xl bg-muted">
                <span className="text-xs font-mono text-muted-foreground">
                  #{staff.id.slice(-6).toUpperCase()}
                </span>
                <Badge variant="outline" className="text-xs">
                  {staff.role_override ? "Override" : "Standard"}
                </Badge>
              </div>
            </div>
          )}
        </DrawerPanel>

        {/* Footer Actions */}
        <DrawerFooter>
          {isExpanded ? (
            // Expanded: Save/Cancel
            <div className="flex flex-1 gap-2">
              <Button variant="outline" className="flex-1" onClick={handleCancel}>
                <XIcon data-icon="inline-start" />
                Cancel
              </Button>
              <Button className="flex-1" onClick={handleSave}>
                <CheckIcon data-icon="inline-start" />
                Save
              </Button>
            </div>
          ) : (
            // Peek: Email/Edit/Delete
            <div className="flex flex-1 gap-2">
              <Button
                variant="outline"
                size="sm"
                className="flex-1"
                onClick={() => onEmail?.(staff)}
              >
                <MailIcon data-icon="inline-end" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="flex-1"
                onClick={() => setIsExpanded(true)}
              >
                <PencilIcon data-icon="inline-end" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="flex-1 text-destructive hover:text-destructive hover:bg-destructive-subtle"
                onClick={() => {
                  onOpenChange(false);
                  onDelete?.(staff);
                }}
              >
                <Trash2Icon data-icon="inline-start" />
              </Button>
            </div>
          )}
        </DrawerFooter>
      </DrawerPopup>
    </Drawer>
  );
}
