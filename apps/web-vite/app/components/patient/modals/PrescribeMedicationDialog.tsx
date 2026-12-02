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
  usePrescribeMedicationMutation,
  useCreateQueueItemMutation,
  type DataLayerRuntime,
} from "@khanect/data-layer";

type MedicationRoute = "Oral" | "IV" | "IM" | "Subcutaneous" | "Topical" | "Inhaled";

const ROUTE_ITEMS: { value: MedicationRoute; label: string }[] = [
  { value: "Oral", label: "Oral" },
  { value: "IV", label: "IV" },
  { value: "IM", label: "IM" },
  { value: "Subcutaneous", label: "Subcutaneous" },
  { value: "Topical", label: "Topical" },
  { value: "Inhaled", label: "Inhaled" },
];

interface Props {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  patientId: string;
  runtime: DataLayerRuntime;
}

export function PrescribeMedicationDialog({ open, onOpenChange, patientId, runtime }: Props) {
  const mutation = usePrescribeMedicationMutation(runtime, patientId);
  const createQueueItemMutation = useCreateQueueItemMutation(runtime);
  const form = useForm({
    defaultValues: {
      name: "",
      dosage: "",
      frequency: "",
      route: "Oral" as MedicationRoute,
      durationDays: "",
      instructions: "",
    },
    onSubmit: async ({ value }) => {
      if (!value.name.trim()) return;
      mutation.mutate(
        {
          patientId,
          name: value.name.trim(),
          dosage: value.dosage.trim() || undefined,
          frequency: value.frequency.trim() || undefined,
          route: value.route,
          durationDays: value.durationDays ? Number(value.durationDays) : undefined,
          instructions: value.instructions.trim() || undefined,
        },
        {
          onSuccess: () => {
            toastManager.add({ type: "success", title: "Medication prescribed" });
            toastManager.add({ type: "info", title: "Prescription added to pharmacy queue." });
            createQueueItemMutation.mutate({
              type: "prescription",
              priority: "routine",
              patientId,
              itemName: value.name.trim(),
              quantity: 1,
              notes: value.instructions || undefined,
            });
            form.reset();
            onOpenChange(false);
          },
          onError: () =>
            toastManager.add({ type: "error", title: "Failed to prescribe medication" }),
        },
      );
    },
  });
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogPopup className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Prescribe medication</DialogTitle>
        </DialogHeader>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void form.handleSubmit();
          }}
          className="contents"
        >
          <DialogPanel className="flex flex-col gap-3">
            <form.Field name="name">
              {(f) => (
                <div className="flex flex-col gap-1">
                  <Label htmlFor="rx-name" className="text-xs">
                    Medication name *
                  </Label>
                  <Input
                    id="rx-name"
                    placeholder="e.g. Metformin"
                    value={f.state.value}
                    onChange={(e) => f.handleChange(e.target.value)}
                    required
                  />
                </div>
              )}
            </form.Field>
            <div className="grid grid-cols-2 gap-3">
              <form.Field name="dosage">
                {(f) => (
                  <div className="flex flex-col gap-1">
                    <Label htmlFor="rx-dosage" className="text-xs">
                      Dosage
                    </Label>
                    <Input
                      id="rx-dosage"
                      placeholder="e.g. 500mg"
                      value={f.state.value}
                      onChange={(e) => f.handleChange(e.target.value)}
                    />
                  </div>
                )}
              </form.Field>
              <form.Field name="frequency">
                {(f) => (
                  <div className="flex flex-col gap-1">
                    <Label htmlFor="rx-frequency" className="text-xs">
                      Frequency
                    </Label>
                    <Input
                      id="rx-frequency"
                      placeholder="e.g. Twice daily"
                      value={f.state.value}
                      onChange={(e) => f.handleChange(e.target.value)}
                    />
                  </div>
                )}
              </form.Field>
              <form.Field name="route">
                {(f) => (
                  <div className="flex flex-col gap-1">
                    <Label htmlFor="rx-route" className="text-xs">
                      Route
                    </Label>
                    <Select
                      items={ROUTE_ITEMS}
                      value={f.state.value}
                      onValueChange={(v) => {
                        if (v !== null) f.handleChange(v);
                      }}
                    >
                      <SelectTrigger id="rx-route">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectPopup>
                        {ROUTE_ITEMS.map((item) => (
                          <SelectItem key={item.value} value={item.value}>
                            {item.label}
                          </SelectItem>
                        ))}
                      </SelectPopup>
                    </Select>
                  </div>
                )}
              </form.Field>
              <form.Field name="durationDays">
                {(f) => (
                  <div className="flex flex-col gap-1">
                    <Label htmlFor="rx-duration" className="text-xs">
                      Duration (days)
                    </Label>
                    <Input
                      id="rx-duration"
                      type="number"
                      placeholder="Leave empty = ongoing"
                      value={f.state.value}
                      onChange={(e) => f.handleChange(e.target.value)}
                    />
                  </div>
                )}
              </form.Field>
            </div>
            <form.Field name="instructions">
              {(f) => (
                <div className="flex flex-col gap-1">
                  <Label htmlFor="rx-instructions" className="text-xs">
                    Instructions
                  </Label>
                  <Input
                    id="rx-instructions"
                    placeholder="e.g. Take with meals"
                    value={f.state.value}
                    onChange={(e) => f.handleChange(e.target.value)}
                  />
                </div>
              )}
            </form.Field>
          </DialogPanel>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? "Prescribing…" : "Prescribe"}
            </Button>
          </DialogFooter>
        </form>
      </DialogPopup>
    </Dialog>
  );
}
