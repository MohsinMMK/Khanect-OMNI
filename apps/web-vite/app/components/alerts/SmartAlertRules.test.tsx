import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vite-plus/test";
import { SmartAlertRules } from "./SmartAlertRules";

describe("SmartAlertRules rule dialog", () => {
  it("composes Header > Panel > Footer inside one form (coss DialogPopup has no padding)", async () => {
    const user = userEvent.setup();
    render(<SmartAlertRules />);

    await user.click(screen.getAllByRole("button", { name: /Add Rule/ })[0]!);

    const dialog = await screen.findByRole("dialog");
    const threshold = screen.getByLabelText(/Threshold/);
    const submit = screen
      .getAllByRole("button", { name: "Add Rule" })
      .find((b) => dialog.contains(b))!;

    expect(threshold.closest('[data-slot="dialog-panel"]')).not.toBeNull();
    expect(submit.closest('[data-slot="dialog-footer"]')).not.toBeNull();
    expect(submit.closest("form")).not.toBeNull();
    expect(submit.closest("form")).toBe(threshold.closest("form"));
  });
});
