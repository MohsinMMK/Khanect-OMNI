/**
 * Create Referral Modal — send a patient to another hospital.
 */

import { useState } from "react";
import {
  Alert,
  AlertDescription,
  Button,
  Dialog,
  DialogFooter,
  DialogHeader,
  DialogPanel,
  DialogPopup,
  DialogTitle,
  Field,
  FieldLabel,
  Select,
  SelectPopup,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Textarea,
  Input,
  ToggleGroup,
  ToggleGroupItem,
} from "@khanect/ui";
import { useCreateReferral, useNetworkHospitals, type DataLayerRuntime } from "@khanect/data-layer";
import { BuildingIcon, CircleAlertIcon, UserIcon } from "lucide-react";

interface CreateReferralModalProps {
  patientId: string;
  patientName: string;
  onClose: () => void;
  runtime: DataLayerRuntime;
}

const PRIORITIES = ["routine", "urgent", "emergency"] as const;
type Priority = (typeof PRIORITIES)[number];

export function CreateReferralModal({
  patientId,
  patientName,
  onClose,
  runtime,
}: CreateReferralModalProps) {
  const { data: networkData } = useNetworkHospitals(runtime);
  const createMutation = useCreateReferral(runtime);

  const [toHospitalId, setToHospitalId] = useState("");
  const [reason, setReason] = useState("");
  const [priority, setPriority] = useState<Priority>("routine");
  const [clinicalNotes, setClinicalNotes] = useState("");
  const [error, setError] = useState("");

  const hospitals = networkData?.hospitals ?? [];
  const hospitalItems = hospitals.map((h) => ({ value: h.id, label: h.name }));

  async function handleSubmit() {
    if (!toHospitalId || !reason.trim()) {
      setError("Target hospital and reason are required");
      return;
    }
    setError("");
    try {
      await createMutation.mutateAsync({
        patient_id: patientId,
        to_hospital_id: toHospitalId,
        reason: reason.trim(),
        priority,
        clinical_notes: clinicalNotes.trim() || undefined,
      });
      onClose();
    } catch (e) {
      console.error("Referral creation failed", e);
      setError("Couldn't create the referral. Try again.");
    }
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogPopup className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>Create Referral</DialogTitle>
        </DialogHeader>
        <DialogPanel className="flex flex-col gap-4">
          {/* Patient info */}
          <div className="flex items-center gap-2">
            <UserIcon className="size-4 text-muted-foreground" />
            <span className="text-sm font-medium">{patientName}</span>
          </div>

          {/* Target hospital */}
          <Field>
            <FieldLabel>Target Hospital</FieldLabel>
            <Select
              items={hospitalItems}
              value={toHospitalId}
              onValueChange={(v: string | null) => setToHospitalId(v ?? "")}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select hospital..." />
              </SelectTrigger>
              <SelectPopup>
                {hospitals.map((h) => (
                  <SelectItem key={h.id} value={h.id}>
                    <div className="flex items-center gap-2">
                      <BuildingIcon className="size-3.5" />
                      <span>{h.name}</span>
                      <span className="text-xs text-muted-foreground">({h.city})</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectPopup>
            </Select>
          </Field>

          {/* Priority */}
          <div className="flex flex-col gap-2">
            <span id="referral-priority-label" className="text-sm font-medium">
              Priority
            </span>
            <ToggleGroup
              aria-labelledby="referral-priority-label"
              variant="outline"
              size="sm"
              value={[priority]}
              onValueChange={(next) => {
                const selected = next[0] as Priority | undefined;
                if (selected) setPriority(selected);
              }}
            >
              {PRIORITIES.map((p) => (
                <ToggleGroupItem
                  key={p}
                  value={p}
                  className={p === "emergency" ? "data-pressed:text-destructive" : undefined}
                >
                  {p.charAt(0).toUpperCase() + p.slice(1)}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>

          {/* Reason */}
          <Field>
            <FieldLabel>Reason for Referral</FieldLabel>
            <Input
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g., Cardiac surgery required"
            />
          </Field>

          {/* Clinical notes */}
          <Field>
            <FieldLabel>Clinical Notes</FieldLabel>
            <Textarea
              value={clinicalNotes}
              onChange={(e) => setClinicalNotes(e.target.value)}
              placeholder="Patient history, current medications, etc."
              rows={4}
            />
          </Field>

          {error && (
            <Alert variant="error">
              <CircleAlertIcon />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
        </DialogPanel>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={createMutation.isPending}>
            {createMutation.isPending ? "Sending..." : "Send Referral"}
          </Button>
        </DialogFooter>
      </DialogPopup>
    </Dialog>
  );
}
