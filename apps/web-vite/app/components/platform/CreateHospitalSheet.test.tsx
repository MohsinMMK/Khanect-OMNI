import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vite-plus/test";

const createHospital = vi.hoisted(() => vi.fn());
/**
 * A server failure is returned outside the spy: a vi.fn whose result is a rejected promise
 * fails the test even though the mutation handles the rejection.
 */
const serverFailure = vi.hoisted(() => ({ error: null as Error | null }));

vi.mock("@/lib/server-fns/platform", () => ({
  createPlatformHospitalServerFn: (input: unknown) =>
    serverFailure.error ? Promise.reject(serverFailure.error) : createHospital(input),
}));

import { CreateHospitalSheet } from "./CreateHospitalSheet";

function renderSheet(onOpenChange = vi.fn()) {
  const client = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <CreateHospitalSheet open onOpenChange={onOpenChange} />
    </QueryClientProvider>,
  );
  return { onOpenChange };
}

describe("CreateHospitalSheet", () => {
  beforeEach(() => {
    createHospital.mockReset();
    serverFailure.error = null;
  });

  it("is a right coss Drawer with labelled coss Fields", () => {
    renderSheet();
    const drawer = screen.getByRole("dialog", { name: "Add Hospital" });
    expect(drawer).toHaveAttribute("data-slot", "drawer-popup");

    const name = within(drawer).getByLabelText("Hospital Name");
    expect(name.closest('[data-slot="field"]')).not.toBeNull();
    const slug = within(drawer).getByLabelText("Slug");
    expect(slug.closest('[data-slot="field"]')).not.toBeNull();
    expect(slug).toHaveAccessibleDescription("Auto-suggested from name. Edit to override.");
    expect(within(drawer).getByRole("combobox", { name: "Plan Type" })).toHaveTextContent("Active");
  });

  it("suggests the slug from the name until the slug is edited", async () => {
    const user = userEvent.setup();
    renderSheet();
    await user.type(screen.getByLabelText("Hospital Name"), "Apollo Care 2");
    expect(screen.getByLabelText("Slug")).toHaveValue("apollo-care-2");

    await user.type(screen.getByLabelText("Slug"), "x");
    expect(screen.getByLabelText("Slug")).toHaveAccessibleDescription(
      "Manual override active. Auto-suggestion disabled until you clear this field.",
    );
  });

  it("shows validation failures in a coss error Alert and does not submit", async () => {
    const user = userEvent.setup();
    renderSheet();
    await user.click(screen.getByRole("button", { name: "Create Hospital" }));
    const alert = screen.getByRole("alert");
    expect(alert).toHaveAttribute("data-slot", "alert");
    expect(alert).toHaveTextContent("Hospital name is required");
    expect(createHospital).not.toHaveBeenCalled();

    await user.type(screen.getByLabelText("Hospital Name"), "Apollo");
    await user.clear(screen.getByLabelText("Slug"));
    await user.type(screen.getByLabelText("Slug"), "Bad Slug");
    await user.click(screen.getByRole("button", { name: "Create Hospital" }));
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Slug must contain only lowercase letters, numbers, and hyphens",
    );
  });

  it("creates the hospital with the trimmed values and closes", async () => {
    const user = userEvent.setup();
    createHospital.mockResolvedValue({ id: "h1" });
    const { onOpenChange } = renderSheet();
    await user.type(screen.getByLabelText("Hospital Name"), "Apollo");
    await user.click(screen.getByRole("button", { name: "Create Hospital" }));
    await vi.waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false));
    expect(createHospital).toHaveBeenCalledWith({
      data: { name: "Apollo", slug: "apollo", planType: "active" },
    });
  });

  it("shows a fixed message, never the server's text, when creating fails", async () => {
    const user = userEvent.setup();
    const raw = "Failed to create hospital: duplicate key value violates unique constraint tenants_slug_key";
    serverFailure.error = new Error(raw);
    renderSheet();
    await user.type(screen.getByLabelText("Hospital Name"), "Apollo");
    await user.click(screen.getByRole("button", { name: "Create Hospital" }));
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Couldn't create the hospital. Try again.");
    expect(alert).not.toHaveTextContent("tenants_slug_key");
    expect(alert).not.toHaveTextContent(raw);
  });

  it("keeps the server function's own duplicate-slug message", async () => {
    const user = userEvent.setup();
    serverFailure.error = new Error("A hospital with this slug already exists");
    renderSheet();
    await user.type(screen.getByLabelText("Hospital Name"), "Apollo");
    await user.click(screen.getByRole("button", { name: "Create Hospital" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "A hospital with this slug already exists",
    );
  });
});
