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
import { useAddDiagnosisMutation, type DataLayerRuntime } from "@khanect/data-layer";

type DiagnosisSystem = "ICD-10" | "ICD-11" | "SNOMED";
type DiagnosisStatus = "active" | "resolved" | "inactive";

const SYSTEM_ITEMS: { value: DiagnosisSystem; label: string }[] = [
  { value: "ICD-10", label: "ICD-10" },
  { value: "ICD-11", label: "ICD-11" },
  { value: "SNOMED", label: "SNOMED" },
];

const STATUS_ITEMS: { value: DiagnosisStatus; label: string }[] = [
  { value: "active", label: "Active" },
  { value: "resolved", label: "Resolved" },
  { value: "inactive", label: "Inactive" },
];

interface Props {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  patientId: string;
  runtime: DataLayerRuntime;
}

export function AddDiagnosisDialog({ open, onOpenChange, patientId, runtime }: Props) {
  const mutation = useAddDiagnosisMutation(runtime, patientId);
  const form = useForm({
    defaultValues: {
      label: "",
      code: "",
      system: "ICD-10" as DiagnosisSystem,
      status: "active" as DiagnosisStatus,
      notes: "",
    },
    onSubmit: async ({ value }) => {
      if (!value.label.trim()) return;
      mutation.mutate(
        {
          patientId,
          label: value.label.trim(),
          code: value.code.trim() || undefined,
          system: value.system,
          status: value.status,
          notes: value.notes.trim() || undefined,
        },
        {
          onSuccess: () => {
            toastManager.add({ type: "success", title: "Diagnosis added" });
            form.reset();
            onOpenChange(false);
          },
          onError: () => toastManager.add({ type: "error", title: "Failed to add diagnosis" }),
        },
      );
    },
  });
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogPopup className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add diagnosis</DialogTitle>
        </DialogHeader>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void form.handleSubmit();
          }}
          className="contents"
        >
          <DialogPanel className="flex flex-col gap-3">
            <form.Field name="label">
              {(f) => (
                <div className="flex flex-col gap-1">
                  <Label htmlFor="dx-label" className="text-xs">
                    Diagnosis *
                  </Label>
                  <Input
                    id="dx-label"
                    placeholder="e.g. Essential hypertension"
                    value={f.state.value}
                    onChange={(e) => f.handleChange(e.target.value)}
                    required
                  />
                </div>
              )}
            </form.Field>
            <div className="grid grid-cols-2 gap-3">
              <form.Field name="code">
                {(f) => (
                  <div className="flex flex-col gap-1">
                    <Label htmlFor="dx-code" className="text-xs">
                      Code
                    </Label>
                    <Input
                      id="dx-code"
                      placeholder="e.g. I10"
                      value={f.state.value}
                      onChange={(e) => f.handleChange(e.target.value)}
                    />
                  </div>
                )}
              </form.Field>
              <form.Field name="system">
                {(f) => (
                  <div className="flex flex-col gap-1">
                    <Label htmlFor="dx-system" className="text-xs">
                      System
                    </Label>
                    <Select
                      items={SYSTEM_ITEMS}
                      value={f.state.value}
                      onValueChange={(v) => {
                        if (v !== null) f.handleChange(v);
                      }}
                    >
                      <SelectTrigger id="dx-system">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectPopup>
                        {SYSTEM_ITEMS.map((item) => (
                          <SelectItem key={item.value} value={item.value}>
                            {item.label}
                          </SelectItem>
                        ))}
                      </SelectPopup>
                    </Select>
                  </div>
                )}
              </form.Field>
            </div>
            <form.Field name="status">
              {(f) => (
                <div className="flex flex-col gap-1">
                  <Label htmlFor="dx-status" className="text-xs">
                    Status
                  </Label>
                  <Select
                    items={STATUS_ITEMS}
                    value={f.state.value}
                    onValueChange={(v) => {
                      if (v !== null) f.handleChange(v);
                    }}
                  >
                    <SelectTrigger id="dx-status">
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
              )}
            </form.Field>
            <form.Field name="notes">
              {(f) => (
                <div className="flex flex-col gap-1">
                  <Label htmlFor="dx-notes" className="text-xs">
                    Notes
                  </Label>
                  <Input
                    id="dx-notes"
                    placeholder="Optional clinical notes"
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
              {mutation.isPending ? "Adding…" : "Add diagnosis"}
            </Button>
          </DialogFooter>
        </form>
      </DialogPopup>
    </Dialog>
  );
}
