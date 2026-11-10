import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { renderWithProviders } from "@/test/utils";
import { ConsentManager } from "./ConsentManager";

const { updateConsent, consents } = vi.hoisted(() => ({
  updateConsent: vi.fn(() => Promise.resolve({})),
  consents: {
    error: null as Error | null,
    value: [
      {
        id: "consent-1",
        patient_id: "aaaaaaaa-1111-2222-3333-444444444444",
        purpose: "Data Sharing",
        status: "granted",
        granted_at: "2026-10-01T00:00:00.000Z",
      },
      {
        id: "consent-2",
        patient_id: "bbbbbbbb-1111-2222-3333-444444444444",
        purpose: "Telemedicine",
        status: "revoked",
        granted_at: "2026-09-01T00:00:00.000Z",
      },
    ] as Array<Record<string, string>>,
  },
}));

vi.mock("@/lib/server-fns/compliance-extended", () => ({
  allConsentsQueryOptions: () => ({
    queryKey: ["compliance", "consents"],
    queryFn: () =>
      consents.error ? Promise.reject(consents.error) : Promise.resolve({ consents: consents.value }),
  }),
  updateConsentServerFn: updateConsent,
}));

describe("ConsentManager", () => {
  beforeEach(() => {
    updateConsent.mockClear();
    consents.error = null;
  });

  it("shows a safe load-error message, never the raw error (SafeMessage)", async () => {
    consents.error = new Error("relation consents does not exist (SQLSTATE 42P01)");
    renderWithProviders(<ConsentManager />);

    expect(await screen.findByText("Failed to load consents. Refresh the page or try again later.")).toBeInTheDocument();
    expect(screen.queryByText(/SQLSTATE/)).toBeNull();
  });

  it("shows consents in a coss card table inside a CardFrame", async () => {
    renderWithProviders(<ConsentManager />);

    const table = await screen.findByRole("table");
    const container = table.closest('[data-slot="table-container"]');
    expect(container).toHaveAttribute("data-variant", "card");
    expect(container!.closest('[data-slot="card-frame"]')).not.toBeNull();
    expect(screen.getByText("Patient Consents").closest('[data-slot="card-frame"]')).toBe(
      container!.closest('[data-slot="card-frame"]'),
    );
  });

  it("keeps red only for withdrawn consents (stock Badge variants)", async () => {
    renderWithProviders(<ConsentManager />);

    const withdrawn = await screen.findByText("withdrawn");
    expect(withdrawn).toHaveAttribute("data-slot", "badge");
    expect(withdrawn).toHaveClass("text-destructive-foreground");

    const active = screen.getByText("active");
    expect(active).toHaveAttribute("data-slot", "badge");
    expect(active.className).not.toMatch(/bg-primary\/10/);
  });

  it("revokes an active consent", async () => {
    const user = userEvent.setup();
    renderWithProviders(<ConsentManager />);

    const row = (await screen.findByText("Data Sharing")).closest("tr")!;
    await user.click(within(row).getByRole("button", { name: "Revoke" }));
    expect(updateConsent).toHaveBeenCalledWith({
      data: { id: "consent-1", input: { status: "revoked" } },
    });
  });

  it("shows a filtered-out list in coss Empty with a clear action", async () => {
    const user = userEvent.setup();
    renderWithProviders(<ConsentManager />);

    await user.type(await screen.findByPlaceholderText("Search by patient name..."), "zzz");
    const empty = screen.getByText("No consents match your filters.").closest('[data-slot="empty"]');
    expect(empty).not.toBeNull();

    await user.click(within(empty as HTMLElement).getByRole("button", { name: "Clear filters" }));
    expect(screen.getByText("Data Sharing")).toBeInTheDocument();
  });
});
