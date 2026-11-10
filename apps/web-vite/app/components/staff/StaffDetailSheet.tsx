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
import { Field, FieldLabel } from "@khanect/ui";
import { Input } from "@khanect/ui";
import { Separator } from "@khanect/ui";
import { Select, SelectPopup, SelectItem, SelectTrigger, SelectValue } from "@khanect/ui";
import {
  BriefcaseIcon,
  CalendarIcon,
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  HashIcon,
  MailIcon,
  MapPinIcon,
  PencilIcon,
  PhoneIcon,
  ShieldIcon,
  Trash2Icon,
  UserIcon,
  XIcon,
} from "lucide-react";
import type { StaffMember } from "@khanect/data-layer";
import { StaffFact, StaffRoleBadge, StaffStatusBadge, nationalityFlag } from "./StaffViewSheet";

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

const STATUS_ITEMS = [
  { value: "active", label: "Active" },
  { value: "onboarding", label: "Onboarding" },
  { value: "terminated", label: "Terminated" },
];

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

  const fullName = `${formData.first_name} ${formData.last_name}`;
  const initials = `${formData.first_name[0]}${formData.last_name[0]}`.toUpperCase();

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
        <DrawerHeader>
          <DrawerTitle className="sr-only">Staff Details</DrawerTitle>
          <DrawerDescription className="sr-only">
            Detailed information about {fullName}
          </DrawerDescription>
          {/* Expand / collapse between the peek summary and the edit form */}
          <Button
            variant="ghost"
            size="icon-sm"
            className="self-start"
            onClick={() => setIsExpanded(!isExpanded)}
            aria-label={isExpanded ? "Collapse panel" : "Expand panel"}
          >
            {isExpanded ? <ChevronRightIcon /> : <ChevronLeftIcon />}
          </Button>
        </DrawerHeader>

        <DrawerPanel className="flex flex-col gap-6">
          {/* Profile Header */}
          <div className="flex flex-col items-center gap-1 text-center">
            <Avatar className={cn("mb-2 transition-all duration-300", isExpanded ? "size-24" : "size-16")}>
              <AvatarFallback className="text-xl">{initials}</AvatarFallback>
            </Avatar>

            <h2
              className={cn(
                "font-semibold transition-all duration-300",
                isExpanded ? "text-xl" : "text-base",
              )}
            >
              {fullName}
            </h2>

            {!isExpanded && (
              <p className="text-sm text-muted-foreground">
                {formData.job_title || staff.role.replace(/_/g, " ")}
              </p>
            )}

            <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
              <StaffRoleBadge role={staff.role} />
              <StaffStatusBadge status={formData.status} />
            </div>
          </div>

          <Separator />

          {/* Content: Peek Mode vs Expanded Mode */}
          {isExpanded ? (
            // EXPANDED MODE: Full Edit Form
            <div className="flex flex-col gap-6">
              <div className="grid grid-cols-2 gap-3">
                <Field>
                  <FieldLabel htmlFor="firstName">First Name</FieldLabel>
                  <Input
                    id="firstName"
                    value={formData.first_name}
                    onChange={(e) => updateField("first_name", e.target.value)}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="lastName">Last Name</FieldLabel>
                  <Input
                    id="lastName"
                    value={formData.last_name}
                    onChange={(e) => updateField("last_name", e.target.value)}
                  />
                </Field>
              </div>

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

              <Separator />

              <section className="flex flex-col gap-3">
                <h3 className="text-sm font-medium">Contact Information</h3>
                <Field>
                  <FieldLabel htmlFor="email">
                    <MailIcon aria-hidden="true" />
                    Email
                  </FieldLabel>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => updateField("email", e.target.value)}
                  />
                </Field>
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
              </section>

              <Separator />

              <section className="flex flex-col gap-3">
                <h3 className="text-sm font-medium">Additional Details</h3>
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
                <div className="grid grid-cols-2 gap-3">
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
                </div>
              </section>

              <Separator />

              <section className="flex flex-col gap-3">
                <h3 className="text-sm font-medium">Staff ID</h3>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm">#{staff.id.toUpperCase()}</span>
                  <Badge variant="outline">
                    {staff.role_override ? "Role Override Active" : "Standard Access"}
                  </Badge>
                </div>
              </section>
            </div>
          ) : (
            // PEEK MODE: Summary View
            <dl className="flex flex-col gap-4">
              <StaffFact icon={<MailIcon />} label="Email">
                {formData.email}
              </StaffFact>
              <StaffFact icon={<PhoneIcon />} label="Phone">
                {formData.phone || "-"}
              </StaffFact>
              <StaffFact icon={nationalityFlag(formData.nationality)} label="Nationality">
                <span className="capitalize">{formData.nationality || "-"}</span>
              </StaffFact>
              <StaffFact icon={<HashIcon />} label="Staff ID">
                <span className="flex items-center gap-2">
                  #{staff.id.slice(-6).toUpperCase()}
                  <Badge variant="outline">{staff.role_override ? "Override" : "Standard"}</Badge>
                </span>
              </StaffFact>
            </dl>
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
                aria-label={`Email ${fullName}`}
                onClick={() => onEmail?.(staff)}
              >
                <MailIcon />
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="flex-1"
                aria-label={`Edit ${fullName}`}
                onClick={() => setIsExpanded(true)}
              >
                <PencilIcon />
              </Button>
              <Button
                variant="destructive-outline"
                size="sm"
                className="flex-1"
                aria-label={`Delete ${fullName}`}
                onClick={() => {
                  onOpenChange(false);
                  onDelete?.(staff);
                }}
              >
                <Trash2Icon />
              </Button>
            </div>
          )}
        </DrawerFooter>
      </DrawerPopup>
    </Drawer>
  );
}
