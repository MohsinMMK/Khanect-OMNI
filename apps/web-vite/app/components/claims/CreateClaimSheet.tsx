"use client";

import { useState } from "react";
import {
  Drawer,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerPanel,
  DrawerPopup,
  DrawerTitle,
  Button,
  Input,
  Label,
  Textarea,
} from "@khanect/ui";
import { useCreateClaimMutation, type DataLayerRuntime } from "@khanect/data-layer";
import { CircleAlertIcon, PlusIcon, XIcon } from "lucide-react";

interface CreateClaimSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  runtime: DataLayerRuntime;
  defaultPatientId?: string;
}

export function CreateClaimSheet({
  open,
  onOpenChange,
  runtime,
  defaultPatientId = "",
}: CreateClaimSheetProps) {
  const createMutation = useCreateClaimMutation(runtime);
  const [patientId, setPatientId] = useState(defaultPatientId);
  const [policyId, setPolicyId] = useState("");
  const [claimAmount, setClaimAmount] = useState("");
  const [invoiceIds, setInvoiceIds] = useState<string[]>([""]);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");

  function addInvoiceField() {
    setInvoiceIds((prev) => [...prev, ""]);
  }

  function removeInvoiceField(index: number) {
    setInvoiceIds((prev) => prev.filter((_, i) => i !== index));
  }

  function updateInvoiceField(index: number, value: string) {
    setInvoiceIds((prev) => prev.map((v, i) => (i === index ? value : v)));
  }

  async function handleSubmit() {
    setError("");

    if (!patientId.trim()) {
      setError("Patient ID is required");
      return;
    }
    if (!policyId.trim()) {
      setError("Insurance policy ID is required");
      return;
    }
    const amount = parseFloat(claimAmount);
    if (isNaN(amount) || amount <= 0) {
      setError("Claim amount must be a positive number");
      return;
    }
    const validInvoices = invoiceIds.filter((id) => id.trim() !== "");
    if (validInvoices.length === 0) {
      setError("At least one invoice ID is required");
      return;
    }

    try {
      await createMutation.mutateAsync({
        patient_id: patientId.trim(),
        insurance_policy_id: policyId.trim(),
        invoice_ids: validInvoices,
        claim_amount: amount,
        notes: notes.trim() || undefined,
      });
      onOpenChange(false);
      // Reset form
      setPatientId(defaultPatientId);
      setPolicyId("");
      setClaimAmount("");
      setInvoiceIds([""]);
      setNotes("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to create claim");
    }
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange} position="right">
      <DrawerPopup showCloseButton className="sm:max-w-[480px]">
        <DrawerHeader>
          <DrawerTitle>New Insurance Claim</DrawerTitle>
          <DrawerDescription>Create a new TPA / insurance claim for a patient.</DrawerDescription>
        </DrawerHeader>

        <DrawerPanel className="flex flex-col gap-5">
          {/* Patient ID */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="claim-patient-id">Patient ID</Label>
            <Input
              id="claim-patient-id"
              value={patientId}
              onChange={(e) => setPatientId(e.target.value)}
              placeholder="Enter patient UUID"
            />
          </div>

          {/* Policy ID */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="claim-policy-id">Insurance Policy ID</Label>
            <Input
              id="claim-policy-id"
              value={policyId}
              onChange={(e) => setPolicyId(e.target.value)}
              placeholder="e.g., POL-123456"
            />
          </div>

          {/* Claim Amount */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="claim-amount">Claim Amount (₹)</Label>
            <Input
              id="claim-amount"
              type="number"
              min="0"
              step="0.01"
              value={claimAmount}
              onChange={(e) => setClaimAmount(e.target.value)}
              placeholder="0.00"
            />
          </div>

          {/* Invoice IDs */}
          <div className="flex flex-col gap-2">
            <Label>Invoice IDs</Label>
            {invoiceIds.map((id, index) => (
              <div key={index} className="flex gap-2">
                <Input
                  value={id}
                  onChange={(e) => updateInvoiceField(index, e.target.value)}
                  placeholder={`Invoice #${index + 1}`}
                />
                {invoiceIds.length > 1 && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="shrink-0"
                    onClick={() => removeInvoiceField(index)}
                  >
                    <XIcon data-icon="inline-end" />
                  </Button>
                )}
              </div>
            ))}
            <Button variant="outline" size="sm" className="w-fit" onClick={addInvoiceField}>
              <PlusIcon className="mr-1" data-icon="inline-start" />
              Add Invoice
            </Button>
          </div>

          {/* Notes */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="claim-notes">Notes</Label>
            <Textarea
              id="claim-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional notes about the claim"
              rows={3}
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-md bg-destructive/10 p-3 text-sm text-destructive">
              <CircleAlertIcon className="size-4 shrink-0" />
              {error}
            </div>
          )}
        </DrawerPanel>

        <DrawerFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={createMutation.isPending}>
            {createMutation.isPending ? "Creating..." : "Create Claim"}
          </Button>
        </DrawerFooter>
      </DrawerPopup>
    </Drawer>
  );
}
