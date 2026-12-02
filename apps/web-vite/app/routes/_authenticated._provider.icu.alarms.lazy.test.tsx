import type { ComponentType } from "react";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { toastManager } from "@khanect/ui";

vi.mock("@tanstack/react-router", async () => {
  const actual =
    await vi.importActual<typeof import("@tanstack/react-router")>("@tanstack/react-router");
  return {
    ...actual,
    // Expose the route options so the page component can be rendered directly.
    createLazyFileRoute: vi.fn(() => (options: unknown) => ({ options })),
  };
});

vi.mock("@/lib/server-fns/icu", () => ({
  listIcuAlarmsServerFn: vi.fn(),
  acknowledgeAlarmServerFn: vi.fn(),
}));

import { acknowledgeAlarmServerFn, listIcuAlarmsServerFn } from "@/lib/server-fns/icu";
import { Route } from "./_authenticated._provider.icu.alarms.lazy";

const ALARMS = [
  {
    id: "a1",
    createdAt: "2026-11-10T08:00:00Z",
    patientId: "patient-0001-xyz",
    vitalType: "heart_rate",
    vitalValue: 140,
    thresholdType: "max",
    thresholdValue: 120,
    severity: "critical",
    status: "active",
  },
  {
    id: "a2",
    createdAt: "2026-11-10T09:00:00Z",
    patientId: "patient-0002-xyz",
    vitalType: "spo2",
    vitalValue: 88,
    thresholdType: "min",
    thresholdValue: 90,
    severity: "warning",
    status: "acknowledged",
  },
];

function renderAlarms() {
  const Page = (Route as unknown as { options: { component: ComponentType } }).options.component;
  return render(<Page />);
}

function getCardTable(container: HTMLElement) {
  const frame = container.querySelector<HTMLElement>('[data-slot="card-frame"]');
  expect(frame).not.toBeNull();
  const tableContainer = frame!.querySelector<HTMLElement>('[data-slot="table-container"]');
  expect(tableContainer).not.toBeNull();
  // coss members page: the card table is a direct child of the frame, no Card panel around it.
  expect(tableContainer!.parentElement).toBe(frame);
  expect(tableContainer).toHaveAttribute("data-variant", "card");
  expect(tableContainer).toHaveClass("overflow-x-auto");
  expect(frame!.querySelector('[data-slot="card-panel"]')).toBeNull();
  return within(tableContainer!);
}

describe("ICU alarm panel", () => {
  beforeEach(() => {
    vi.mocked(listIcuAlarmsServerFn).mockReset();
    vi.mocked(acknowledgeAlarmServerFn).mockReset();
    vi.restoreAllMocks();
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it("puts the alarms card table directly in the DataCard frame, newest first", async () => {
    vi.mocked(listIcuAlarmsServerFn).mockResolvedValue(ALARMS as never);
    const { container } = renderAlarms();
    const table = getCardTable(container);

    await waitFor(() => expect(table.getAllByRole("row")).toHaveLength(3));
    const [, newest, oldest] = table.getAllByRole("row");
    expect(newest).toHaveTextContent("spo2");
    expect(oldest).toHaveTextContent("heart_rate");
    expect(table.getByRole("columnheader", { name: "Actions" })).toHaveClass("text-right");
  });

  it("acknowledges an active alarm from its row", async () => {
    const user = userEvent.setup();
    vi.mocked(listIcuAlarmsServerFn).mockResolvedValue(ALARMS as never);
    vi.mocked(acknowledgeAlarmServerFn).mockResolvedValue(undefined as never);
    const { container } = renderAlarms();
    const table = getCardTable(container);

    const button = await table.findByRole("button", { name: "Acknowledge" });
    await user.click(button);

    expect(acknowledgeAlarmServerFn).toHaveBeenCalledWith({ data: { id: "a1", notes: "" } });
    await waitFor(() => expect(table.queryByRole("button", { name: "Acknowledge" })).toBeNull());
  });

  it("filters by severity from the header filter", async () => {
    const user = userEvent.setup();
    vi.mocked(listIcuAlarmsServerFn).mockResolvedValue(ALARMS as never);
    const { container } = renderAlarms();
    const table = getCardTable(container);
    await waitFor(() => expect(table.getAllByRole("row")).toHaveLength(3));

    const trigger = screen.getByRole("combobox", { name: "Filter by severity" });
    expect(trigger).toHaveAttribute("data-slot", "select-trigger");
    expect(trigger).toHaveTextContent("All");

    await user.click(trigger);
    const listbox = await screen.findByRole("listbox");
    for (const label of ["All", "Critical", "Warning"]) {
      expect(within(listbox).getByRole("option", { name: label })).toBeInTheDocument();
    }
    await user.click(within(listbox).getByRole("option", { name: "Critical" }));

    // The trigger shows the label, never the raw value.
    await waitFor(() => expect(trigger).toHaveTextContent("Critical"));
    expect(trigger).not.toHaveTextContent("critical");
    expect(table.getAllByRole("row")).toHaveLength(2);
    expect(table.getByText("heart_rate")).toBeInTheDocument();

    await user.click(trigger);
    await user.click(
      within(await screen.findByRole("listbox")).getByRole("option", { name: "Warning" }),
    );
    await waitFor(() => expect(trigger).toHaveTextContent("Warning"));
    expect(table.getAllByRole("row")).toHaveLength(2);
    expect(table.getByText("spo2")).toBeInTheDocument();
  });

  it("shows the empty state as a full-width row of the card table", async () => {
    vi.mocked(listIcuAlarmsServerFn).mockResolvedValue([] as never);
    const { container } = renderAlarms();
    const table = getCardTable(container);

    const cell = await table.findByText("No active alarms.");
    expect(cell.closest("td")).toHaveAttribute("colspan", "8");
  });

  it("shows a safe error Alert (not the empty state) when alarms fail to load", async () => {
    vi.mocked(listIcuAlarmsServerFn).mockRejectedValue(
      new Error('relation "icu_alarms" does not exist'),
    );
    renderAlarms();

    const alert = await screen.findByTestId("alarms-load-error");
    expect(alert).toHaveAttribute("data-slot", "alert");
    expect(alert.className).toContain("border-destructive");
    expect(alert).toHaveTextContent("Couldn't load ICU alarms.");
    expect(screen.queryByText(/icu_alarms/)).toBeNull();
    expect(screen.queryByText("No active alarms.")).toBeNull();
  });

  it("clears the load error once a refresh succeeds", async () => {
    vi.mocked(listIcuAlarmsServerFn)
      .mockRejectedValueOnce(new Error("timeout"))
      .mockResolvedValue(ALARMS as never);
    const user = userEvent.setup();
    renderAlarms();

    await screen.findByTestId("alarms-load-error");
    await user.click(await screen.findByRole("button", { name: "Refresh" }));

    await waitFor(() => expect(screen.queryByTestId("alarms-load-error")).toBeNull());
    expect(await screen.findByText("heart_rate")).toBeInTheDocument();
  });

  it("toasts a fixed error and keeps the alarm active when acknowledging fails", async () => {
    const addToast = vi.spyOn(toastManager, "add").mockReturnValue("toast-id");
    vi.mocked(listIcuAlarmsServerFn).mockResolvedValue(ALARMS as never);
    vi.mocked(acknowledgeAlarmServerFn).mockRejectedValue(
      new Error("permission denied for table icu_alarms"),
    );
    const user = userEvent.setup();
    renderAlarms();

    await user.click(await screen.findByRole("button", { name: "Acknowledge" }));

    await waitFor(() =>
      expect(addToast).toHaveBeenCalledWith({
        type: "error",
        title: "Couldn't acknowledge the alarm. Try again.",
      }),
    );
    expect(JSON.stringify(addToast.mock.calls)).not.toContain("permission denied");
    expect(screen.getByRole("button", { name: "Acknowledge" })).toBeInTheDocument();
  });
});
