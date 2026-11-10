/**
 * Create Referral Modal — send a patient to another hospital.
 */

import { useState } from "react";
import {
  Button,
  Dialog,
  DialogPopup,
  DialogHeader,
  DialogTitle,
  Select,
  SelectPopup,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Textarea,
  Input,
} from "@khanect/ui";
import { useCreateReferral, useNetworkHospitals, type DataLayerRuntime } from "@khanect/data-layer";
import { BuildingIcon, CircleAlertIcon, UserIcon } from "lucide-react";

interface CreateReferralModalProps {
  patientId: string;
  patientName: string;
  onClose: () => void;
  runtime: DataLayerRuntime;
}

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
  const [priority, setPriority] = useState<"routine" | "urgent" | "emergency">("routine");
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
      setError(e instanceof Error ? e.message : "Failed to create referral");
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
        <div className="flex flex-col gap-4 py-2">
          {/* Patient info */}
          <div className="flex items-center gap-2 rounded-lg bg-muted/50 p-3">
            <UserIcon className="size-4 text-primary" />
            <span className="text-sm font-medium">{patientName}</span>
          </div>

          {/* Target hospital */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-muted-foreground">Target Hospital</label>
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
          </div>

          {/* Priority */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-muted-foreground">Priority</label>
            <div className="flex gap-2">
              {(["routine", "urgent", "emergency"] as const).map((p) => (
                <button
                  key={p}
                  onClick={() => setPriority(p)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    priority === p
                      ? p === "emergency"
                        ? "bg-destructive/10 text-destructive"
                        : p === "urgent"
                          ? "bg-muted text-muted-foreground"
                          : "bg-primary/10 text-primary"
                      : "bg-muted text-muted-foreground hover:bg-muted/80"
                  }`}
                >
                  {p.charAt(0).toUpperCase() + p.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Reason */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-muted-foreground">Reason for Referral</label>
            <Input
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g., Cardiac surgery required"
            />
          </div>

          {/* Clinical notes */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-muted-foreground">Clinical Notes</label>
            <Textarea
              value={clinicalNotes}
              onChange={(e) => setClinicalNotes(e.target.value)}
              placeholder="Patient history, current medications, etc."
              rows={4}
            />
          </div>

          {error && (
            <div className="flex items-center gap-1.5 rounded-md bg-destructive/10 p-2 text-xs text-destructive">
              <CircleAlertIcon className="size-3.5" />
              {error}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button size="sm" onClick={handleSubmit} disabled={createMutation.isPending}>
              {createMutation.isPending ? "Sending..." : "Send Referral"}
            </Button>
          </div>
        </div>
      </DialogPopup>
    </Dialog>
  );
}
