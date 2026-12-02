"use client";

import { useForm, useStore } from "@tanstack/react-form";
import {
  Button,
  Drawer,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerPanel,
  DrawerPopup,
  DrawerTitle,
  Textarea,
  Label,
  toastManager,
} from "@khanect/ui";
import {
  useDischargePatientMutation,
  type DataLayerRuntime,
  type WardBed,
} from "@khanect/data-layer";

interface DischargeSheetProps {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  bed: WardBed | null;
  runtime: DataLayerRuntime;
}

export function DischargeSheet({ open, onOpenChange, bed, runtime }: DischargeSheetProps) {
  const mutation = useDischargePatientMutation(runtime);

  const form = useForm({
    defaultValues: {
      dischargeSummary: "",
    },
    onSubmit: async ({ value }) => {
      if (!bed?.patient_id) return;
      mutation.mutate(
        {
          patientId: bed.patient_id,
          dischargeSummary: value.dischargeSummary.trim(),
        },
        {
          onSuccess: () => {
            toastManager.add({ type: "success", title: "Discharge finalized" });
            form.reset();
            onOpenChange(false);
          },
          onError: () => {
            toastManager.add({ type: "error", title: "Discharge failed" });
          },
        },
      );
    },
  });

  const summaryValue = useStore(form.store, (state) => state.values.dischargeSummary);
  const canSubmit = summaryValue.trim().length > 0 && !mutation.isPending;

  return (
    <Drawer open={open} onOpenChange={onOpenChange} position="right">
      <DrawerPopup showCloseButton className="w-[480px] sm:max-w-[480px]">
        <DrawerHeader className="border-b border-border">
          <DrawerTitle className="text-base font-semibold">Discharge Summary</DrawerTitle>
          <DrawerDescription>Bed {bed?.bed_number ?? "—"}</DrawerDescription>
        </DrawerHeader>

        <DrawerPanel className="flex flex-col gap-4">
          <form.Field name="dischargeSummary">
            {(f) => (
              <div className="flex flex-col gap-2">
                <Label htmlFor="discharge-summary" className="text-sm">
                  Discharge summary (required before finalize)
                </Label>
                <Textarea
                  id="discharge-summary"
                  rows={10}
                  placeholder="Enter discharge diagnosis, medications given, follow-up instructions…"
                  value={f.state.value}
                  onChange={(e) => f.handleChange(e.target.value)}
                />
              </div>
            )}
          </form.Field>
        </DrawerPanel>

        <DrawerFooter>
          <div className="flex w-full items-center justify-end gap-3">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="button" disabled={!canSubmit} onClick={() => void form.handleSubmit()}>
              {mutation.isPending ? "Finalizing…" : "Finalize Discharge"}
            </Button>
          </div>
        </DrawerFooter>
      </DrawerPopup>
    </Drawer>
  );
}
