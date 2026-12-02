import type { ComponentType } from "react";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { screen } from "@testing-library/react";
import { renderWithProviders } from "@/test/utils";

const navigate = vi.fn();
/**
 * A server failure is returned outside a spy: a vi.fn whose result is a rejected promise fails
 * the test even though the mutation handles the rejection.
 */
const serverFailure = vi.hoisted(() => ({ error: null as Error | null }));

vi.mock("@tanstack/react-router", async () => {
  const actual =
    await vi.importActual<typeof import("@tanstack/react-router")>("@tanstack/react-router");
  return {
    ...actual,
    // Expose the route options so the page component renders directly.
    createLazyFileRoute: vi.fn(() => (options: unknown) => ({ options })),
    useNavigate: () => navigate,
  };
});

vi.mock("../lib/server-fns/patients", () => ({
  createPatientServerFn: () =>
    serverFailure.error ? Promise.reject(serverFailure.error) : Promise.resolve({ id: "p-1" }),
}));

import { Route } from "./_authenticated._admin.patients.new.lazy";

const Page = (Route as unknown as { options: { component: ComponentType } }).options.component;

afterEach(() => {
  serverFailure.error = null;
  navigate.mockReset();
});

describe("new patient page", () => {
  it("shows a fixed message, never the server's text, when creating the patient fails", async () => {
    const raw =
      "Failed to create patient: duplicate key value violates unique constraint patients_tenant_id_phone_key";
    serverFailure.error = new Error(raw);
    const { user } = renderWithProviders(<Page />);

    await user.type(screen.getByLabelText("First Name"), "Asha");
    await user.type(screen.getByLabelText("Last Name"), "Rao");
    await user.click(screen.getByRole("button", { name: "Create Patient" }));

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveAttribute("data-slot", "alert");
    expect(alert).toHaveTextContent("Couldn't create the patient. Check the details and try again.");
    expect(screen.queryByText(raw, { exact: false })).not.toBeInTheDocument();
    expect(screen.queryByText(/patients_tenant_id_phone_key/)).not.toBeInTheDocument();
    expect(navigate).not.toHaveBeenCalled();
  });

  it("goes to the patient list once the patient is created", async () => {
    const { user } = renderWithProviders(<Page />);

    await user.type(screen.getByLabelText("First Name"), "Asha");
    await user.type(screen.getByLabelText("Last Name"), "Rao");
    await user.click(screen.getByRole("button", { name: "Create Patient" }));

    await vi.waitFor(() => expect(navigate).toHaveBeenCalledWith({ to: "/patients" }));
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
