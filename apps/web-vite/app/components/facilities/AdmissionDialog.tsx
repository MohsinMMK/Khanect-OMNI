"use client";

import { useForm } from "@tanstack/react-form";
import {
  Button,
  Dialog,
  DialogPopup,
  DialogFooter,
  DialogHeader,
  DialogPanel,
  DialogTitle,
  Input,
  Label,
  Textarea,
  toastManager,
} from "@khanect/ui";
import { useAdmitPatientMutation, type DataLayerRuntime, type WardBed } from "@khanect/data-layer";
import { wardsListQueryOptions } from "@khanect/data-layer";
import { useSuspenseQuery } from "@tanstack/react-query";

interface AdmissionDialogProps {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  bed: WardBed | null;
  runtime: DataLayerRuntime;
  prefilledPatientId?: string | null;
}

export function AdmissionDialog({
  open,
  onOpenChange,
  bed,
  runtime,
  prefilledPatientId,
}: AdmissionDialogProps) {
  const mutation = useAdmitPatientMutation(runtime);
  const { data: wardsData } = useSuspenseQuery(wardsListQueryOptions(runtime));

  const wardName = wardsData.data.find((w) => w.id === bed?.ward_id)?.name ?? bed?.ward_id ?? "";

  const form = useForm({
    defaultValues: {
      wardId: bed?.ward_id ?? "",
      bedId: bed?.id ?? "",
      patientId: prefilledPatientId ?? "",
      admissionDiagnosis: "",
      expectedStayDays: 1,
    },
    onSubmit: async ({ value }) => {
      mutation.mutate(
        {
          wardId: value.wardId,
          bedId: value.bedId,
          patientId: value.patientId,
          admissionDiagnosis: value.admissionDiagnosis.trim(),
          expectedStayDays: value.expectedStayDays,
        },
        {
          onSuccess: () => {
            toastManager.add({ type: "success", title: "Patient admitted" });
            form.reset();
            onOpenChange(false);
          },
          onError: () => {
            toastManager.add({ type: "error", title: "Admission failed" });
          },
        },
      );
    },
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogPopup className="sm:max-w-lg">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void form.handleSubmit();
          }}
          className="contents"
        >
          <DialogHeader>
            <DialogTitle>Admit Patient</DialogTitle>
          </DialogHeader>
          <DialogPanel className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <Label className="text-xs">Ward</Label>
              <Input value={wardName} disabled readOnly />
            </div>

            <div className="flex flex-col gap-1">
              <Label className="text-xs">Bed</Label>
              <Input value={bed?.bed_number ?? ""} disabled readOnly />
            </div>

            {!prefilledPatientId && (
              <form.Field name="patientId">
                {(f) => (
                  <div className="flex flex-col gap-1">
                    <Label htmlFor="patient-id" className="text-xs">
                      Patient ID
                    </Label>
                    <Input
                      id="patient-id"
                      placeholder="Enter patient ID"
                      value={f.state.value}
                      onChange={(e) => f.handleChange(e.target.value)}
                      required
                    />
                  </div>
                )}
              </form.Field>
            )}

            <form.Field name="admissionDiagnosis">
              {(f) => (
                <div className="flex flex-col gap-1">
                  <Label htmlFor="admission-diagnosis" className="text-xs">
                    Admission Diagnosis
                  </Label>
                  <Textarea
                    id="admission-diagnosis"
                    placeholder="e.g. Acute appendicitis"
                    rows={3}
                    value={f.state.value}
                    onChange={(e) => f.handleChange(e.target.value)}
                    required
                  />
                </div>
              )}
            </form.Field>

            <form.Field name="expectedStayDays">
              {(f) => (
                <div className="flex flex-col gap-1">
                  <Label htmlFor="expected-stay" className="text-xs">
                    Expected Stay (days)
                  </Label>
                  <Input
                    id="expected-stay"
                    type="number"
                    min={1}
                    value={f.state.value}
                    onChange={(e) => f.handleChange(Number(e.target.value))}
                    required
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
              {mutation.isPending ? "Admitting…" : "Admit"}
            </Button>
          </DialogFooter>
        </form>
      </DialogPopup>
    </Dialog>
  );
}
