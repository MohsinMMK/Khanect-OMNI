import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vite-plus/test";
import { PatientBreadcrumb } from "./PatientBreadcrumb";

function renderBreadcrumb() {
  const onBack = vi.fn();
  const onOpenPalette = vi.fn();
  render(<PatientBreadcrumb patientName="Arjun Reddy" onBack={onBack} onOpenPalette={onOpenPalette} />);
  return { onBack, onOpenPalette };
}

describe("PatientBreadcrumb", () => {
  it("shows the trail as a coss Breadcrumb with the patient as the current page", () => {
    renderBreadcrumb();

    const nav = screen.getByRole("navigation", { name: "breadcrumb" });
    expect(within(nav).getByText("Patients")).toBeInTheDocument();
    expect(within(nav).getByText("Arjun Reddy")).toHaveAttribute("aria-current", "page");
  });

  it("shows the palette shortcut as a coss KbdGroup of two keys", () => {
    renderBreadcrumb();

    const search = screen.getByRole("button", { name: /Search record/ });
    const group = search.querySelector("[data-slot=kbd-group]");
    expect(group).not.toBeNull();
    expect([...group!.querySelectorAll("[data-slot=kbd]")].map((k) => k.textContent)).toEqual(["⌘", "K"]);
  });

  it("goes back from the back button", async () => {
    const user = userEvent.setup();
    const { onBack } = renderBreadcrumb();

    await user.click(screen.getByRole("button", { name: "Patients" }));

    expect(onBack).toHaveBeenCalledTimes(1);
  });

  it("opens the palette from both search buttons", async () => {
    const user = userEvent.setup();
    const { onOpenPalette } = renderBreadcrumb();

    await user.click(screen.getByRole("button", { name: /Search record/ }));
    await user.click(screen.getByRole("button", { name: "Open command palette" }));

    expect(onOpenPalette).toHaveBeenCalledTimes(2);
  });
});
