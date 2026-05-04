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
import { AlertCircle, UserPlus } from "@/components/icons/phosphor";
import { createPlatformHospitalUserServerFn } from "@/lib/server-fns/platform";

interface AddHospitalUserSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  hospitalId: string;
  hospitalName: string;
}

const ROLE_OPTIONS = [
  { value: "staff", label: "Staff" },
  { value: "doctor", label: "Doctor" },
  { value: "nurse", label: "Nurse" },
  { value: "admin", label: "Admin" },
  { value: "receptionist", label: "Receptionist" },
  { value: "pharmacist", label: "Pharmacist" },
  { value: "lab_technician", label: "Lab Technician" },
  { value: "radiologist", label: "Radiologist" },
];

export function AddHospitalUserSheet({
  open,
  onOpenChange,
  hospitalId,
  hospitalName,
}: AddHospitalUserSheetProps) {
  const queryClient = useQueryClient();
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState("staff");
  const [error, setError] = useState("");

  const inviteMutation = useMutation({
    mutationFn: () =>
      createPlatformHospitalUserServerFn({
        data: {
          tenantId: hospitalId,
          email: email.trim(),
          fullName: fullName.trim(),
          role,
        },
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["platform", "hospitals", hospitalId] });
      queryClient.invalidateQueries({ queryKey: ["platform", "users"] });
      queryClient.invalidateQueries({ queryKey: ["platform", "overview"] });
      resetForm();
      onOpenChange(false);
    },
    onError: (err: Error) => setError(err.message),
  });

  function resetForm() {
    setEmail("");
    setFullName("");
    setRole("staff");
    setError("");
  }

  function handleSubmit() {
    setError("");

    if (!email.trim()) {
      setError("Email is required");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address");
      return;
    }
    if (!fullName.trim()) {
      setError("Full name is required");
      return;
    }

    inviteMutation.mutate();
  }

  return (
    <Sheet open={open} onOpenChange={(isOpen) => !isOpen && resetForm() && onOpenChange(false)}>
      <SheetContent className="w-[480px] sm:max-w-[480px]">
        <SheetHeader className="pb-4">
          <div className="flex items-center gap-2">
            <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <UserPlus className="size-4" weight="duotone" />
            </div>
            <div>
              <SheetTitle>Add User</SheetTitle>
              <SheetDescription>
                Invite a new user to {hospitalName}. They will receive an email invitation.
              </SheetDescription>
            </div>
          </div>
        </SheetHeader>

        <div className="flex flex-col gap-5 py-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="user-email">Email</Label>
            <Input
              id="user-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="user@hospital.com"
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="user-full-name">Full Name</Label>
            <Input
              id="user-full-name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Dr. Jane Smith"
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="user-role">Role</Label>
            <Select value={role} onValueChange={(v) => setRole(v ?? "staff")}>
              <SelectTrigger id="user-role">
                <SelectValue placeholder="Select role" />
              </SelectTrigger>
              <SelectContent>
                {ROLE_OPTIONS.map((opt) => (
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
              disabled={inviteMutation.isPending}
              className="flex-1"
            >
              {inviteMutation.isPending ? "Sending Invite..." : "Send Invite"}
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
