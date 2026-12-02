"use client";

import { useForm, useStore } from "@tanstack/react-form";
import { useSuspenseQuery } from "@tanstack/react-query";
import {
  Button,
  Card,
  CardDescription,
  CardHeader,
  CardPanel,
  CardTitle,
  Field,
  FieldLabel,
  Input,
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
    <Card className="mx-auto w-full max-w-2xl">
      <CardHeader>
        <CardTitle render={<h2 />}>Admit Patient</CardTitle>
        <CardDescription>Assign the patient to a ward and bed</CardDescription>
      </CardHeader>
      <CardPanel>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void form.handleSubmit();
          }}
          className="flex flex-col gap-5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <form.Field name="wardId">
              {(f) => (
                <Field className="items-stretch">
                  <FieldLabel htmlFor="ward-select">
                    Ward
                  </FieldLabel>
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
                </Field>
              )}
            </form.Field>

            <form.Field name="bedId">
              {(f) => (
                <Field className="items-stretch">
                  <FieldLabel htmlFor="bed-select">
                    Bed
                  </FieldLabel>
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
                </Field>
              )}
            </form.Field>
          </div>

          <form.Field name="admissionDiagnosis">
            {(f) => (
              <Field className="items-stretch">
                <FieldLabel htmlFor="admission-diagnosis">
                  Admission Diagnosis
                </FieldLabel>
                <Textarea
                  id="admission-diagnosis"
                  rows={4}
                  placeholder="Admission diagnosis…"
                  value={f.state.value}
                  onChange={(e) => f.handleChange(e.target.value)}
                  required
                />
              </Field>
            )}
          </form.Field>

          <form.Field name="expectedStayDays">
            {(f) => (
              <Field className="items-stretch">
                <FieldLabel htmlFor="expected-stay">
                  Expected Stay (days)
                </FieldLabel>
                <Input
                  id="expected-stay"
                  type="number"
                  min={1}
                  value={f.state.value}
                  onChange={(e) => f.handleChange(Number(e.target.value))}
                  required
                />
              </Field>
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
