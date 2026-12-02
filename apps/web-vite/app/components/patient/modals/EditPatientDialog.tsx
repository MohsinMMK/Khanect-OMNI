"use client";

import { useForm } from "@tanstack/react-form";
import {
  Button,
  Dialog,
  DialogPopup,
  DialogFooter,
  DialogPanel,
  DialogHeader,
  DialogTitle,
  Input,
  Label,
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
  toastManager,
} from "@khanect/ui";
import {
  useUpdatePatientMutation,
  type DataLayerRuntime,
  type PatientDetail,
} from "@khanect/data-layer";

const GENDER_ITEMS: { value: string; label: string }[] = [
  { value: "", label: "—" },
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
  { value: "other", label: "Other" },
  { value: "prefer_not_to_say", label: "Prefer not to say" },
];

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
            toastManager.add({ type: "success", title: "Patient updated" });
            onOpenChange(false);
          },
          onError: () => toastManager.add({ type: "error", title: "Failed to update patient" }),
        },
      );
    },
  });
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogPopup className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit patient demographics</DialogTitle>
        </DialogHeader>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void form.handleSubmit();
          }}
          className="contents"
        >
          <DialogPanel className="flex flex-col gap-3">
            <div className="grid grid-cols-2 gap-3">
              <form.Field name="first_name">
                {(f) => (
                  <div className="flex flex-col gap-1">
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
                  <div className="flex flex-col gap-1">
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
                  <div className="flex flex-col gap-1">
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
                  <div className="flex flex-col gap-1">
                    <Label htmlFor="pt-gender" className="text-xs">
                      Gender
                    </Label>
                    <Select
                      items={GENDER_ITEMS}
                      value={f.state.value}
                      onValueChange={(v) => {
                        if (v !== null) f.handleChange(v);
                      }}
                    >
                      <SelectTrigger id="pt-gender">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectPopup>
                        {GENDER_ITEMS.map((item) => (
                          <SelectItem key={item.value} value={item.value}>
                            {item.label}
                          </SelectItem>
                        ))}
                      </SelectPopup>
                    </Select>
                  </div>
                )}
              </form.Field>
              <form.Field name="phone">
                {(f) => (
                  <div className="flex flex-col gap-1">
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
                  <div className="flex flex-col gap-1">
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
          </DialogPanel>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? "Saving…" : "Save changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogPopup>
    </Dialog>
  );
}
