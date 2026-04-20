"use client";

import { useForm } from "@tanstack/react-form";
import {
  Button,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
  Label,
  NativeSelect,
} from "@khanect/ui";
import {
  useUpdatePatientMutation,
  type DataLayerRuntime,
  type PatientDetail,
} from "@khanect/data-layer";
import { toast } from "sonner";

interface Props {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  patient: PatientDetail;
  runtime: DataLayerRuntime;
}

export function EditPatientDialog({ open, onOpenChange, patient, runtime }: Props) {
  const mutation = useUpdatePatientMutation(runtime, patient.id);
  const form = useForm({
    defaultValues: {
      first_name: patient.first_name,
      last_name: patient.last_name,
      date_of_birth: patient.date_of_birth ?? "",
      gender: patient.gender ?? "",
      phone: patient.phone ?? "",
      email: patient.email ?? "",
    },
    onSubmit: async ({ value }) => {
      mutation.mutate(
        {
          id: patient.id,
          first_name: value.first_name || undefined,
          last_name: value.last_name || undefined,
          date_of_birth: value.date_of_birth || undefined,
          gender: value.gender as "male" | undefined,
          phone: value.phone || undefined,
          email: value.email || undefined,
        },
        {
          onSuccess: () => {
            toast.success("Patient updated");
            onOpenChange(false);
          },
          onError: () => toast.error("Failed to update patient"),
        },
      );
    },
  });
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md motion-safe:data-[state=open]:slide-in-from-right-[400px] motion-safe:data-[state=open]:duration-300 motion-safe:data-[state=open]:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:data-[state=closed]:slide-out-to-right-[400px] motion-safe:data-[state=closed]:duration-300">
        <DialogHeader>
          <DialogTitle>Edit patient demographics</DialogTitle>
        </DialogHeader>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void form.handleSubmit();
          }}
          className="space-y-3"
        >
          <div className="grid grid-cols-2 gap-3">
            <form.Field name="first_name">
              {(f) => (
                <div className="space-y-1">
                  <Label htmlFor="pt-first_name" className="text-xs">
                    First name
                  </Label>
                  <Input
                    id="pt-first_name"
                    value={f.state.value}
                    onChange={(e) => f.handleChange(e.target.value)}
                  />
                </div>
              )}
            </form.Field>
            <form.Field name="last_name">
              {(f) => (
                <div className="space-y-1">
                  <Label htmlFor="pt-last_name" className="text-xs">
                    Last name
                  </Label>
                  <Input
                    id="pt-last_name"
                    value={f.state.value}
                    onChange={(e) => f.handleChange(e.target.value)}
                  />
                </div>
              )}
            </form.Field>
            <form.Field name="date_of_birth">
              {(f) => (
                <div className="space-y-1">
                  <Label htmlFor="pt-dob" className="text-xs">
                    Date of birth
                  </Label>
                  <Input
                    id="pt-dob"
                    type="date"
                    value={f.state.value}
                    onChange={(e) => f.handleChange(e.target.value)}
                  />
                </div>
              )}
            </form.Field>
            <form.Field name="gender">
              {(f) => (
                <div className="space-y-1">
                  <Label htmlFor="pt-gender" className="text-xs">
                    Gender
                  </Label>
                  <NativeSelect
                    id="pt-gender"
                    value={f.state.value}
                    onChange={(e) => f.handleChange(e.target.value)}
                  >
                    <option value="">—</option>
                    {["male", "female", "other", "prefer_not_to_say"].map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </NativeSelect>
                </div>
              )}
            </form.Field>
            <form.Field name="phone">
              {(f) => (
                <div className="space-y-1">
                  <Label htmlFor="pt-phone" className="text-xs">
                    Phone
                  </Label>
                  <Input
                    id="pt-phone"
                    value={f.state.value}
                    onChange={(e) => f.handleChange(e.target.value)}
                  />
                </div>
              )}
            </form.Field>
            <form.Field name="email">
              {(f) => (
                <div className="space-y-1">
                  <Label htmlFor="pt-email" className="text-xs">
                    Email
                  </Label>
                  <Input
                    id="pt-email"
                    type="email"
                    value={f.state.value}
                    onChange={(e) => f.handleChange(e.target.value)}
                  />
                </div>
              )}
            </form.Field>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? "Saving…" : "Save changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
