"use client";

import { useState, useEffect } from "react";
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
import { InputGroup, InputGroupAddon, InputGroupInput } from "@khanect/ui";
import { Card, CardPanel, CardHeader, CardTitle } from "@khanect/ui";
import { Field, FieldLabel } from "@khanect/ui";
import { Calendar as CalendarPicker, Popover, PopoverPopup, PopoverTrigger } from "@khanect/ui";
import {
  Select,
  SelectPopup,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@khanect/ui";
import {
  CalendarIcon,
  CheckIcon,
  ChevronsUpDownIcon,
  CircleAlertIcon,
  DropletIcon,
  HeartIcon,
  IdCardIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
  UserIcon,
  XIcon,
} from "lucide-react";
import type { ComponentType } from "react";
import type {
  Patient,
  PatientDetail,
  CreatePatientInput,
  UpdatePatientInput,
} from "@khanect/data-layer";
import { FieldErrors } from "../forms/field";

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

const isFullNameValid = (value: string) => value.trim().split(/\s+/).length >= 2;
const isEmailValid = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
const isPhoneValid = (value: string) => value.replace(/\D/g, "").length >= 10;

function splitFullName(value: string) {
  const parts = value.trim().split(/\s+/).filter(Boolean);
  const firstName = parts.shift() ?? "";
  return {
    first_name: firstName,
    last_name: parts.join(" "),
  };
}

type PatientFieldIcon = ComponentType<{ className?: string }>;

function parseDateValue(value: string | null | undefined): Date | undefined {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

function formatDateValue(date: Date | undefined): string {
  if (!date) return "";
  return date.toISOString().split("T")[0];
}

function formatDisplayDate(value: string | null | undefined): string {
  const date = parseDateValue(value);
  if (!date) return "Select date";
  return date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

interface PatientTextFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  icon: PatientFieldIcon;
  required?: boolean;
  validate?: (value: string) => boolean;
  errorMessage?: string;
}

function PatientTextField({
  id,
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  icon: Icon,
  required = false,
  validate,
  errorMessage,
}: PatientTextFieldProps) {
  const trimmedValue = value.trim();
  const hasValue = trimmedValue.length > 0;
  const isValid = hasValue && (validate ? validate(trimmedValue) : true);
  const isInvalid = hasValue && !isValid;
  const showValid = isValid && (required || hasValue);

  return (
    <Field invalid={isInvalid} className="gap-1">
      <InputGroup className="h-16 rounded-4xl border border-border bg-background px-3 shadow-sm">
        <InputGroupAddon
          align="inline-start"
          className="h-full border-r border-border/70 px-3 text-foreground"
        >
          <Icon />
        </InputGroupAddon>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5 px-3">
          <FieldLabel htmlFor={id} className="text-xs font-medium text-muted-foreground">
            {label}
          </FieldLabel>
          <InputGroupInput
            id={id}
            type={type}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            placeholder={placeholder}
            aria-invalid={isInvalid || undefined}
            // coss puts className on the input-control span: style the <input> through it.
            className="contents text-sm font-semibold text-foreground *:data-[slot=input]:h-auto *:data-[slot=input]:p-0! *:data-[slot=input]:leading-5 *:data-[slot=input]:placeholder:text-muted-foreground/60"
          />
        </div>
        {showValid && (
          <InputGroupAddon align="inline-end" className="pr-3">
            <span className="flex size-7 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <CheckIcon />
            </span>
          </InputGroupAddon>
        )}
      </InputGroup>
      {isInvalid && errorMessage && <FieldErrors errors={[errorMessage]} />}
    </Field>
  );
}

interface PatientDateFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  icon: PatientFieldIcon;
}

function PatientDateField({ id, label, value, onChange, icon: Icon }: PatientDateFieldProps) {
  return (
    <Field className="gap-1">
      <InputGroup className="h-16 rounded-4xl border border-border bg-background px-3 shadow-sm">
        <InputGroupAddon
          align="inline-start"
          className="h-full border-r border-border/70 px-3 text-foreground"
        >
          <Icon />
        </InputGroupAddon>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5 px-3">
          <FieldLabel htmlFor={id} className="text-xs font-medium text-muted-foreground">
            {label}
          </FieldLabel>
          <Popover>
            <PopoverTrigger
              render={
                <Button
                  id={id}
                  variant="ghost"
                  className="h-auto justify-start gap-2 p-0 text-left text-sm font-semibold text-muted-foreground hover:bg-transparent"
                >
                  <span>{formatDisplayDate(value)}</span>
                  <ChevronsUpDownIcon data-icon="inline-end" />
                </Button>
              }
            />
            <PopoverPopup className="w-auto p-0">
              <CalendarPicker
                mode="single"
                captionLayout="dropdown"
                selected={parseDateValue(value)}
                onSelect={(date) => onChange(formatDateValue(date))}
                className="rounded-lg border"
              />
            </PopoverPopup>
          </Popover>
        </div>
        {value && (
          <InputGroupAddon align="inline-end" className="pr-3">
            <span className="flex size-7 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <CheckIcon />
            </span>
          </InputGroupAddon>
        )}
      </InputGroup>
    </Field>
  );
}

interface PatientSelectFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  icon: PatientFieldIcon;
  options: readonly { value: string; label: string }[];
}

function PatientSelectField({
  id,
  label,
  value,
  onChange,
  placeholder,
  icon: Icon,
  options,
}: PatientSelectFieldProps) {
  return (
    <Field className="gap-1">
      <InputGroup className="h-16 rounded-4xl border border-border bg-background px-3 shadow-sm">
        <InputGroupAddon
          align="inline-start"
          className="h-full border-r border-border/70 px-3 text-foreground"
        >
          <Icon />
        </InputGroupAddon>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5 px-3">
          <FieldLabel htmlFor={id} className="text-xs font-medium text-muted-foreground">
            {label}
          </FieldLabel>
          <Select items={options} value={value} onValueChange={(next) => onChange(next ?? "")}>
            <SelectTrigger
              id={id}
              className="h-auto w-full border-0 bg-transparent p-0 text-sm font-semibold shadow-none focus:ring-0 focus-visible:ring-0"
            >
              <SelectValue placeholder={placeholder} />
            </SelectTrigger>
            <SelectPopup
              align="start"
              alignItemWithTrigger={false}
              className="min-w-56"
              style={{ width: "14rem", minWidth: "14rem" }}
            >
              <SelectGroup>
                {options.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectPopup>
          </Select>
        </div>
        {value && (
          <InputGroupAddon align="inline-end" className="pr-3">
            <span className="flex size-7 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <CheckIcon />
            </span>
          </InputGroupAddon>
        )}
      </InputGroup>
    </Field>
  );
}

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
  const [fullNameDraft, setFullNameDraft] = useState("");

  // Initialize form data when patient changes or mode changes
  useEffect(() => {
    if (isAddMode) {
      setFormData({ ...EMPTY_PATIENT });
      setFullNameDraft("");
    } else if (patient) {
      setFormData({ ...patient });
      setFullNameDraft(`${patient.first_name} ${patient.last_name}`.trim());
    }
  }, [patient?.id, open, isAddMode]);

  if (!formData) return null;

  const patientName = fullNameDraft.trim();
  const fullName = isAddMode ? "New Patient" : patientName;
  const initials = isAddMode
    ? "+"
    : `${formData.first_name[0] ?? ""}${formData.last_name[0] ?? ""}`.toUpperCase();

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

  const updateFullName = (value: string) => {
    setFullNameDraft(value);
    const next = splitFullName(value);
    setFormData((prev) => (prev ? { ...prev, ...next } : null));
  };

  const isFormValid =
    isFullNameValid(patientName) &&
    (!formData.email || isEmailValid(formData.email)) &&
    (!formData.phone || isPhoneValid(formData.phone)) &&
    (!formData.emergency_contact_phone || isPhoneValid(formData.emergency_contact_phone));

  return (
    <Drawer open={open} onOpenChange={onOpenChange} position="right">
      <DrawerPopup
        showCloseButton
        portalProps={{ render: <div data-drawer-stack={viewSheetOpen ? "front" : undefined} /> }}
        className="!w-[1100px] !max-w-[1100px] sm:max-w-none p-0 overflow-hidden flex-col transition-all duration-300 rounded-4xl"
        style={{
          width: "1100px",
          maxWidth: "1100px",
          right: isAddMode ? "8px" : viewSheetOpen ? "107px" : "0px",
          top: "16px",
          bottom: "16px",
          height: "calc(100vh - 32px)",
        }}
      >
        <DrawerHeader className="sr-only">
          <DrawerTitle>{isAddMode ? "Add Patient" : "Edit Patient"}</DrawerTitle>
          <DrawerDescription>Edit details for {fullName}</DrawerDescription>
        </DrawerHeader>

        <DrawerPanel className="p-5">
          {/* Profile Header - Compact in Edit Mode */}
          <div className="flex items-center gap-4 mb-4">
            <Avatar className="size-16 ring-2 ring-background shadow-sm">
              <AvatarFallback className="text-xl font-medium bg-muted">{initials}</AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-lg truncate text-muted-foreground">{fullName}</p>
              <Badge
                variant="secondary"
                className="mt-1 gap-1.5 text-primary bg-primary/10 border-0 font-medium uppercase text-xs"
              >
                <HeartIcon />
                Patient
              </Badge>
            </div>
          </div>

          <Card className="min-h-0 border-0 shadow-none">
            <CardHeader className="px-4 py-3">
              <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
                Patient Information
              </CardTitle>
            </CardHeader>
            <CardPanel className="grid grid-cols-2 gap-5 px-4 pb-4">
              <div className="flex flex-col gap-8">
                <section className="grid gap-3">
                  <h3 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Personal
                  </h3>
                  <PatientTextField
                    id="fullName"
                    label="Full Name"
                    value={fullNameDraft}
                    onChange={updateFullName}
                    placeholder="Enter full name"
                    icon={UserIcon}
                    required
                    validate={isFullNameValid}
                    errorMessage="Enter first and last name."
                  />

                  <div className="grid grid-cols-2 gap-3">
                    <PatientDateField
                      id="dateOfBirth"
                      label="Date of Birth"
                      value={formData.date_of_birth || ""}
                      onChange={(value) => updateField("date_of_birth", value)}
                      icon={CalendarIcon}
                    />
                    <PatientSelectField
                      id="gender"
                      label="Gender"
                      value={formData.gender || ""}
                      onChange={(value) => updateField("gender", value || undefined)}
                      placeholder="Select gender"
                      icon={UserIcon}
                      options={GENDER_OPTIONS}
                    />
                  </div>
                </section>

                <section className="grid gap-3">
                  <h3 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Contact
                  </h3>
                  <PatientTextField
                    id="email"
                    label="Email Address"
                    type="email"
                    value={formData.email || ""}
                    onChange={(value) => updateField("email", value)}
                    placeholder="email@example.com"
                    icon={MailIcon}
                    validate={isEmailValid}
                    errorMessage="Enter a valid email address."
                  />

                  <div className="grid grid-cols-2 gap-3">
                    <PatientTextField
                      id="phone"
                      label="Phone"
                      value={formData.phone || ""}
                      onChange={(value) => updateField("phone", value)}
                      placeholder="+91 98765 43210"
                      icon={PhoneIcon}
                      validate={isPhoneValid}
                      errorMessage="Enter at least 10 digits."
                    />
                    <PatientTextField
                      id="abhaId"
                      label="ABHA ID"
                      value={formData.abha_id || ""}
                      onChange={(value) => updateField("abha_id", value)}
                      placeholder="Enter ABHA ID"
                      icon={IdCardIcon}
                    />
                  </div>

                  <PatientTextField
                    id="address"
                    label="Address"
                    value={formData.address || ""}
                    onChange={(value) => updateField("address", value)}
                    placeholder="Full address"
                    icon={MapPinIcon}
                  />
                </section>
              </div>

              <div className="flex flex-col gap-8">
                <section className="grid gap-3">
                  <h3 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Medical
                  </h3>
                  <div className="grid grid-cols-2 gap-3">
                    <PatientSelectField
                      id="bloodGroup"
                      label="Blood Group"
                      value={formData.blood_group || ""}
                      onChange={(value) => updateField("blood_group", value || undefined)}
                      placeholder="Select blood group"
                      icon={DropletIcon}
                      options={BLOOD_GROUPS.map((bg) => ({ value: bg, label: bg }))}
                    />
                    <PatientTextField
                      id="allergies"
                      label="Allergies"
                      value={formData.allergies || ""}
                      onChange={(value) => updateField("allergies", value)}
                      placeholder="List any known allergies"
                      icon={CircleAlertIcon}
                    />
                  </div>
                </section>

                <section className="grid gap-3">
                  <h3 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Emergency Contact
                  </h3>
                  <div className="grid grid-cols-2 gap-3">
                    <PatientTextField
                      id="emergencyName"
                      label="Contact Name"
                      value={formData.emergency_contact_name || ""}
                      onChange={(value) => updateField("emergency_contact_name", value)}
                      placeholder="Emergency contact name"
                      icon={UserIcon}
                    />
                    <PatientTextField
                      id="emergencyPhone"
                      label="Contact Phone"
                      value={formData.emergency_contact_phone || ""}
                      onChange={(value) => updateField("emergency_contact_phone", value)}
                      placeholder="Emergency contact phone"
                      icon={PhoneIcon}
                      validate={isPhoneValid}
                      errorMessage="Enter at least 10 digits."
                    />
                  </div>
                </section>
              </div>
            </CardPanel>
          </Card>
        </DrawerPanel>

        {/* Footer Actions */}
        <DrawerFooter className="shrink-0 gap-3 p-4">
          <Button variant="outline" onClick={handleCancel}>
            <XIcon data-icon="inline-start" />
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={!isFormValid}>
            <CheckIcon data-icon="inline-start" />
            {isAddMode ? "Create" : "Save"}
          </Button>
        </DrawerFooter>
      </DrawerPopup>
    </Drawer>
  );
}
