"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Alert,
  AlertDescription,
  Button,
  Drawer,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerPanel,
  DrawerPopup,
  DrawerTitle,
  Field,
  FieldDescription,
  FieldLabel,
  Input,
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@khanect/ui";
import { CircleAlertIcon } from "lucide-react";
import { createPlatformHospitalServerFn } from "@/lib/server-fns/platform";

interface CreateHospitalSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const PLAN_OPTIONS = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
  { value: "trial", label: "Trial" },
  { value: "enterprise", label: "Enterprise" },
];

/** The one failure createPlatformHospitalServerFn words for the user (Postgres 23505 on the slug). */
const DUPLICATE_SLUG_MESSAGE = "A hospital with this slug already exists";

/**
 * SafeMessage: only ever returns one of these fixed strings, so a server error's own text
 * (table names, constraints, SQL states) never reaches the screen.
 */
function createFailureMessage({ message }: Error): string {
  return message === DUPLICATE_SLUG_MESSAGE
    ? DUPLICATE_SLUG_MESSAGE
    : "Couldn't create the hospital. Try again.";
}

export function CreateHospitalSheet({ open, onOpenChange }: CreateHospitalSheetProps) {
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [planType, setPlanType] = useState("active");
  const [error, setError] = useState("");

  const createMutation = useMutation({
    mutationFn: () =>
      createPlatformHospitalServerFn({
        data: { name: name.trim(), slug: slug.trim(), planType },
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["platform", "hospitals"] });
      queryClient.invalidateQueries({ queryKey: ["platform", "overview"] });
      resetForm();
      onOpenChange(false);
    },
    onError: (err: Error) => {
      console.error("Hospital creation failed", err);
      setError(createFailureMessage(err));
    },
  });

  function resetForm() {
    setName("");
    setSlug("");
    setPlanType("active");
    setError("");
  }

  function handleSubmit() {
    setError("");

    if (!name.trim()) {
      setError("Hospital name is required");
      return;
    }
    if (!slug.trim()) {
      setError("Slug is required");
      return;
    }
    if (!/^[a-z0-9-]+$/.test(slug.trim())) {
      setError("Slug must contain only lowercase letters, numbers, and hyphens");
      return;
    }

    createMutation.mutate();
  }

  function generateSlugFromName(value: string) {
    setName(value);
    if (!slugManuallyEdited) {
      const autoSlug = value
        .toLowerCase()
        .replace(/\s+/g, "-")
        .replace(/[^a-z0-9-]/g, "");
      setSlug(autoSlug);
    }
  }

  return (
    <Drawer
      open={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) {
          resetForm();
          onOpenChange(false);
        }
      }}
      position="right"
    >
      <DrawerPopup showCloseButton className="w-[480px] sm:max-w-[480px]">
        <DrawerHeader>
          <DrawerTitle>Add Hospital</DrawerTitle>
          <DrawerDescription>Create a new hospital tenant on the platform.</DrawerDescription>
        </DrawerHeader>

        <DrawerPanel className="flex flex-col gap-5">
          <Field>
            <FieldLabel>Hospital Name</FieldLabel>
            <Input
              id="hospital-name"
              value={name}
              onChange={(e) => generateSlugFromName(e.target.value)}
              placeholder="e.g., Apollo Hospitals"
            />
          </Field>

          <Field>
            <FieldLabel>Slug</FieldLabel>
            <Input
              id="hospital-slug"
              value={slug}
              onChange={(e) => {
                setSlugManuallyEdited(true);
                setSlug(e.target.value);
              }}
              placeholder="e.g., apollo-hospitals"
            />
            <FieldDescription>
              {slugManuallyEdited
                ? "Manual override active. Auto-suggestion disabled until you clear this field."
                : "Auto-suggested from name. Edit to override."}
            </FieldDescription>
          </Field>

          <Field>
            <FieldLabel>Plan Type</FieldLabel>
            <Select
              items={PLAN_OPTIONS}
              value={planType}
              onValueChange={(v) => setPlanType(v ?? "active")}
            >
              <SelectTrigger id="hospital-plan">
                <SelectValue placeholder="Select plan type" />
              </SelectTrigger>
              <SelectPopup>
                {PLAN_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectPopup>
            </Select>
          </Field>

          {error && (
            <Alert variant="error">
              <CircleAlertIcon aria-hidden="true" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
        </DrawerPanel>

        <DrawerFooter>
          <Button
            variant="outline"
            onClick={() => {
              resetForm();
              onOpenChange(false);
            }}
            className="flex-1"
          >
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={createMutation.isPending} className="flex-1">
            {createMutation.isPending ? "Creating..." : "Create Hospital"}
          </Button>
        </DrawerFooter>
      </DrawerPopup>
    </Drawer>
  );
}
