"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@khanect/ui";
import { Input } from "@khanect/ui";
import { Label } from "@khanect/ui";
import { Button } from "@khanect/ui";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@khanect/ui";
import { AlertCircle, Buildings } from "@/components/icons/phosphor";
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
    onError: (err: Error) => setError(err.message),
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
    <Sheet open={open} onOpenChange={(isOpen) => !isOpen && resetForm() && onOpenChange(false)}>
      <SheetContent className="w-[480px] sm:max-w-[480px]">
        <SheetHeader className="pb-4">
          <div className="flex items-center gap-2">
            <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Buildings className="size-4" weight="duotone" />
            </div>
            <div>
              <SheetTitle>Add Hospital</SheetTitle>
              <SheetDescription>Create a new hospital tenant on the platform.</SheetDescription>
            </div>
          </div>
        </SheetHeader>

        <div className="flex flex-col gap-5 py-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="hospital-name">Hospital Name</Label>
            <Input
              id="hospital-name"
              value={name}
              onChange={(e) => generateSlugFromName(e.target.value)}
              placeholder="e.g., Apollo Hospitals"
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="hospital-slug">Slug</Label>
            <Input
              id="hospital-slug"
              value={slug}
              onChange={(e) => { setSlugManuallyEdited(true); setSlug(e.target.value); }}
              placeholder="e.g., apollo-hospitals"
              aria-describedby="slug-hint"
            />
            <p id="slug-hint" className="text-xs text-muted-foreground">
              {slugManuallyEdited
                ? "Manual override active. Auto-suggestion disabled until you clear this field."
                : "Auto-suggested from name. Edit to override."}
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="hospital-plan">Plan Type</Label>
            <Select value={planType} onValueChange={(v) => setPlanType(v ?? "active")}>
              <SelectTrigger id="hospital-plan">
                <SelectValue placeholder="Select plan type" />
              </SelectTrigger>
              <SelectContent>
                {PLAN_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-md bg-destructive/10 p-3 text-sm text-destructive">
              <AlertCircle className="size-4 shrink-0" />
              {error}
            </div>
          )}

          <div className="flex gap-3 pt-2">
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
            <Button
              onClick={handleSubmit}
              disabled={createMutation.isPending}
              className="flex-1"
            >
              {createMutation.isPending ? "Creating..." : "Create Hospital"}
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
