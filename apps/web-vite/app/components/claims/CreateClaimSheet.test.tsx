import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vite-plus/test";
import type { DataLayerRuntime } from "@khanect/data-layer";

const mutateAsync = vi.fn();

vi.mock("@khanect/data-layer", () => ({
  useCreateClaimMutation: () => ({ mutateAsync, isPending: false }),
}));

import { CreateClaimSheet } from "./CreateClaimSheet";

function renderSheet(onOpenChange = vi.fn()) {
  render(<CreateClaimSheet open onOpenChange={onOpenChange} runtime={{} as DataLayerRuntime} />);
  return { onOpenChange };
}

describe("CreateClaimSheet", () => {
  it("labels every field through coss Field", () => {
    renderSheet();

    expect(screen.getByLabelText("Patient ID")).toHaveAttribute("placeholder", "Enter patient UUID");
    expect(screen.getByLabelText("Insurance Policy ID")).toBeInTheDocument();
    expect(screen.getByLabelText("Claim Amount (₹)")).toHaveAttribute("type", "number");
    expect(screen.getByLabelText("Notes")).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Invoice IDs" })).toBeInTheDocument();
  });

  it("shows validation errors as a coss error alert", async () => {
    const user = userEvent.setup({ delay: null });
    renderSheet();

    await user.click(screen.getByRole("button", { name: "Create Claim" }));

    const alert = screen.getByRole("alert");
    expect(alert).toHaveAttribute("data-slot", "alert");
    expect(alert).toHaveTextContent("Patient ID is required");
    expect(mutateAsync).not.toHaveBeenCalled();
  });

  it("adds and removes invoice rows with labelled buttons", async () => {
    const user = userEvent.setup({ delay: null });
    renderSheet();

    await user.click(screen.getByRole("button", { name: "Add Invoice" }));
    expect(screen.getByPlaceholderText("Invoice #2")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Remove invoice 2" }));
    expect(screen.queryByPlaceholderText("Invoice #2")).not.toBeInTheDocument();
  });

  it("creates the claim with the entered values", async () => {
    const user = userEvent.setup({ delay: null });
    mutateAsync.mockResolvedValueOnce(undefined);
    const { onOpenChange } = renderSheet();

    await user.type(screen.getByLabelText("Patient ID"), "p-1");
    await user.type(screen.getByLabelText("Insurance Policy ID"), "POL-1");
    await user.type(screen.getByLabelText("Claim Amount (₹)"), "250");
    await user.type(screen.getByPlaceholderText("Invoice #1"), "INV-9");
    await user.click(screen.getByRole("button", { name: "Create Claim" }));

    expect(mutateAsync).toHaveBeenCalledWith({
      patient_id: "p-1",
      insurance_policy_id: "POL-1",
      invoice_ids: ["INV-9"],
      claim_amount: 250,
      notes: undefined,
    });
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("shows a fixed message, never the server's text, when creating fails", async () => {
    const user = userEvent.setup({ delay: null });
    const raw = 'insert on table "claims" violates foreign key constraint claims_policy_fk';
    mutateAsync.mockRejectedValueOnce(new Error(raw));
    const { onOpenChange } = renderSheet();

    await user.type(screen.getByLabelText("Patient ID"), "p-1");
    await user.type(screen.getByLabelText("Insurance Policy ID"), "POL-1");
    await user.type(screen.getByLabelText("Claim Amount (₹)"), "250");
    await user.type(screen.getByPlaceholderText("Invoice #1"), "INV-9");
    await user.click(screen.getByRole("button", { name: "Create Claim" }));

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Couldn't create the claim. Try again.");
    expect(alert).not.toHaveTextContent("claims_policy_fk");
    expect(onOpenChange).not.toHaveBeenCalledWith(false);
  });
});
