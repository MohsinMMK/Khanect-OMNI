"use client";

import { useState } from "react";
import {
  Alert,
  AlertDescription,
  Drawer,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerPanel,
  DrawerPopup,
  DrawerTitle,
  Button,
  Field,
  FieldLabel,
  Fieldset,
  FieldsetLegend,
  Input,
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
      console.error("Claim creation failed", e);
      setError("Couldn't create the claim. Try again.");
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
          <Field>
            <FieldLabel>Patient ID</FieldLabel>
            <Input
              id="claim-patient-id"
              value={patientId}
              onChange={(e) => setPatientId(e.target.value)}
              placeholder="Enter patient UUID"
            />
          </Field>

          <Field>
            <FieldLabel>Insurance Policy ID</FieldLabel>
            <Input
              id="claim-policy-id"
              value={policyId}
              onChange={(e) => setPolicyId(e.target.value)}
              placeholder="e.g., POL-123456"
            />
          </Field>

          <Field>
            <FieldLabel>Claim Amount (₹)</FieldLabel>
            <Input
              id="claim-amount"
              type="number"
              min="0"
              step="0.01"
              value={claimAmount}
              onChange={(e) => setClaimAmount(e.target.value)}
              placeholder="0.00"
            />
          </Field>

          {/* Invoice IDs: one legend for the repeatable inputs (coss Fieldset). */}
          <Fieldset className="flex flex-col gap-2">
            <FieldsetLegend className="text-sm font-medium">Invoice IDs</FieldsetLegend>
            {invoiceIds.map((id, index) => (
              <div key={index} className="flex gap-2">
                <Input
                  aria-label={`Invoice ${index + 1}`}
                  value={id}
                  onChange={(e) => updateInvoiceField(index, e.target.value)}
                  placeholder={`Invoice #${index + 1}`}
                />
                {invoiceIds.length > 1 && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="shrink-0"
                    aria-label={`Remove invoice ${index + 1}`}
                    onClick={() => removeInvoiceField(index)}
                  >
                    <XIcon />
                  </Button>
                )}
              </div>
            ))}
            <Button variant="outline" size="sm" className="w-fit" onClick={addInvoiceField}>
              <PlusIcon data-icon="inline-start" />
              Add Invoice
            </Button>
          </Fieldset>

          <Field>
            <FieldLabel>Notes</FieldLabel>
            <Textarea
              id="claim-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional notes about the claim"
              rows={3}
            />
          </Field>

          {error && (
            <Alert variant="error">
              <CircleAlertIcon />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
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
