"use client";

import { useForm, useStore } from "@tanstack/react-form";
import { useSuspenseQuery } from "@tanstack/react-query";
import {
  Button,
  Card,
  CardContent,
  Input,
  Label,
  NativeSelect,
  Textarea,
} from "@khanect/ui";
import { useAdmitPatientMutation, wardsListQueryOptions, type DataLayerRuntime } from "@khanect/data-layer";
import { toast } from "sonner";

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
            toast.success("Patient admitted successfully");
            form.reset();
          },
          onError: () => {
            toast.error("Admission failed. Please try again.");
          },
        },
      );
    },
  });

  const selectedWardId = useStore(form.store, (state) => state.values.wardId);
  const selectedWard = wardsData.data.find((w) => w.id === selectedWardId);
  const availableBeds = selectedWard?.beds.filter((b) => b.status === "available") ?? [];

  return (
    <Card className="max-w-2xl mx-auto">
      <CardContent className="p-6 space-y-6">
        <div>
          <h2 className="text-lg font-semibold">Admit Patient</h2>
          <p className="text-sm text-muted-foreground">
            Assign the patient to a ward and bed
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void form.handleSubmit();
          }}
          className="space-y-5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <form.Field name="wardId">
              {(f) => (
                <div className="space-y-1.5">
                  <Label htmlFor="ward-select" className="text-sm">
                    Ward
                  </Label>
                  <NativeSelect
                    id="ward-select"
                    value={f.state.value}
                    onChange={(e) => {
                      f.handleChange(e.target.value);
                      form.setFieldValue("bedId", "");
                    }}
                    required
                  >
                    <option value="">Select a ward</option>
                    {wardsData.data.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.name}
                      </option>
                    ))}
                  </NativeSelect>
                </div>
              )}
            </form.Field>

            <form.Field name="bedId">
              {(f) => (
                <div className="space-y-1.5">
                  <Label htmlFor="bed-select" className="text-sm">
                    Bed
                  </Label>
                  <NativeSelect
                    id="bed-select"
                    value={f.state.value}
                    onChange={(e) => f.handleChange(e.target.value)}
                    disabled={!selectedWardId}
                    required
                  >
                    <option value="">
                      {selectedWardId ? "Select a bed" : "Select a ward first"}
                    </option>
                    {availableBeds.map((b) => (
                      <option key={b.id} value={b.id}>
                        Bed {b.bed_number}
                      </option>
                    ))}
                  </NativeSelect>
                </div>
              )}
            </form.Field>
          </div>

          <form.Field name="admissionDiagnosis">
            {(f) => (
              <div className="space-y-1.5">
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
              <div className="space-y-1.5">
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
              disabled={
                !form.state.values.wardId || !form.state.values.bedId || mutation.isPending
              }
            >
              {mutation.isPending ? "Admitting…" : "Admit patient"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
