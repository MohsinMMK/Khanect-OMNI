"use client";

import { useForm, useStore } from "@tanstack/react-form";
import { useSuspenseQuery } from "@tanstack/react-query";
import {
  Button,
  Card,
  CardPanel,
  Input,
  Label,
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
  Textarea,
  toastManager,
} from "@khanect/ui";
import {
  useAdmitPatientMutation,
  wardsListQueryOptions,
  type DataLayerRuntime,
} from "@khanect/data-layer";

interface AdmissionTabProps {
  patientId: string;
  runtime: DataLayerRuntime;
}

export function AdmissionTab({ patientId, runtime }: AdmissionTabProps) {
  const { data: wardsData } = useSuspenseQuery(wardsListQueryOptions(runtime));
  const mutation = useAdmitPatientMutation(runtime);

  const form = useForm({
    defaultValues: {
      wardId: "",
      bedId: "",
      admissionDiagnosis: "",
      expectedStayDays: 1,
    },
    onSubmit: async ({ value }) => {
      mutation.mutate(
        {
          patientId,
          wardId: value.wardId,
          bedId: value.bedId,
          admissionDiagnosis: value.admissionDiagnosis.trim(),
          expectedStayDays: value.expectedStayDays,
        },
        {
          onSuccess: () => {
            toastManager.add({ type: "success", title: "Patient admitted successfully" });
            form.reset();
          },
          onError: () => {
            toastManager.add({ type: "error", title: "Admission failed. Please try again." });
          },
        },
      );
    },
  });

  const selectedWardId = useStore(form.store, (state) => state.values.wardId);
  const selectedWard = wardsData.data.find((w) => w.id === selectedWardId);
  const availableBeds = selectedWard?.beds.filter((b) => b.status === "available") ?? [];
  const wardItems = wardsData.data.map((w) => ({ value: w.id, label: w.name }));
  const bedItems = availableBeds.map((b) => ({ value: b.id, label: `Bed ${b.bed_number}` }));

  return (
    <Card className="max-w-2xl mx-auto">
      <CardPanel className="p-6 gap-y-6">
        <div>
          <h2 className="text-lg font-semibold">Admit Patient</h2>
          <p className="text-sm text-muted-foreground">Assign the patient to a ward and bed</p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void form.handleSubmit();
          }}
          className="gap-y-5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <form.Field name="wardId">
              {(f) => (
                <div className="gap-y-1.5">
                  <Label htmlFor="ward-select" className="text-sm">
                    Ward
                  </Label>
                  <Select
                    items={wardItems}
                    value={f.state.value}
                    onValueChange={(v) => {
                      f.handleChange(v ?? "");
                      form.setFieldValue("bedId", "");
                    }}
                    required
                  >
                    <SelectTrigger id="ward-select">
                      <SelectValue placeholder="Select a ward" />
                    </SelectTrigger>
                    <SelectPopup>
                      {wardItems.map((item) => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectPopup>
                  </Select>
                </div>
              )}
            </form.Field>

            <form.Field name="bedId">
              {(f) => (
                <div className="gap-y-1.5">
                  <Label htmlFor="bed-select" className="text-sm">
                    Bed
                  </Label>
                  <Select
                    items={bedItems}
                    value={f.state.value}
                    onValueChange={(v) => f.handleChange(v ?? "")}
                    disabled={!selectedWardId}
                    required
                  >
                    <SelectTrigger id="bed-select">
                      <SelectValue
                        placeholder={selectedWardId ? "Select a bed" : "Select a ward first"}
                      />
                    </SelectTrigger>
                    <SelectPopup>
                      {bedItems.map((item) => (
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

          <form.Field name="admissionDiagnosis">
            {(f) => (
              <div className="gap-y-1.5">
                <Label htmlFor="admission-diagnosis" className="text-sm">
                  Admission Diagnosis
                </Label>
                <Textarea
                  id="admission-diagnosis"
                  rows={4}
                  placeholder="Admission diagnosis…"
                  value={f.state.value}
                  onChange={(e) => f.handleChange(e.target.value)}
                  required
                />
              </div>
            )}
          </form.Field>

          <form.Field name="expectedStayDays">
            {(f) => (
              <div className="gap-y-1.5">
                <Label htmlFor="expected-stay" className="text-sm">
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

          <div className="flex justify-end">
            <Button
              type="submit"
              disabled={!form.state.values.wardId || !form.state.values.bedId || mutation.isPending}
            >
              {mutation.isPending ? "Admitting…" : "Admit patient"}
            </Button>
          </div>
        </form>
      </CardPanel>
    </Card>
  );
}
