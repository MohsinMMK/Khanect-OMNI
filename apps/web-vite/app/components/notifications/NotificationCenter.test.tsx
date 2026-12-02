import { QueryClient, QueryClientProvider, queryOptions } from "@tanstack/react-query";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vite-plus/test";

const alertsState = vi.hoisted(() => ({ alerts: [] as unknown[], fail: false }));

vi.mock("@/lib/server-fns/alerts", () => ({
  alertsListQueryOptions: queryOptions({
    queryKey: ["alerts", "list", "test"],
    queryFn: async () => {
      if (alertsState.fail) throw new Error("boom");
      return alertsState.alerts;
    },
    retry: false,
  }),
}));

import { NotificationCenter } from "./NotificationCenter";

function renderCenter() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <NotificationCenter />
    </QueryClientProvider>,
  );
}

const now = new Date().toISOString();

describe("NotificationCenter", () => {
  it("shows the unread count as a small destructive coss Badge on the trigger", async () => {
    alertsState.fail = false;
    alertsState.alerts = [
      { id: "a1", title: "Low SpO2", message: "Bed 4", severity: "critical", created_at: now },
      { id: "a2", title: "Claim due", message: null, severity: "warning", created_at: now },
    ];
    renderCenter();
    const trigger = screen.getByRole("button", { name: "Notifications" });
    const count = await within(trigger).findByText("2");
    expect(count).toHaveAttribute("data-slot", "badge");
    expect(count.classList).toContain("bg-destructive");
    expect(count.className).not.toMatch(/text-\[\d+px\]/);
  });

  it("lists today's notifications and marks all read with a coss Button", async () => {
    const user = userEvent.setup();
    alertsState.fail = false;
    alertsState.alerts = [{ id: "a1", title: "Low SpO2", message: "Bed 4", severity: "critical", created_at: now }];
    renderCenter();
    const trigger = screen.getByRole("button", { name: "Notifications" });
    await within(trigger).findByText("1");
    await user.click(trigger);

    expect(await screen.findByText("Low SpO2")).toBeInTheDocument();
    expect(screen.getByText("Today")).toBeInTheDocument();
    const markAll = screen.getByRole("button", { name: "Mark all read" });
    expect(markAll).toHaveAttribute("data-slot", "button");
    await user.click(markAll);
    expect(within(trigger).queryByText("1")).toBeNull();
  });

  it("shows an empty inbox as a coss Empty", async () => {
    const user = userEvent.setup();
    alertsState.fail = false;
    alertsState.alerts = [];
    const { baseElement } = renderCenter();
    await user.click(screen.getByRole("button", { name: "Notifications" }));
    const message = await screen.findByText("No notifications");
    expect(message.closest('[data-slot="empty"]')).not.toBeNull();
    expect(baseElement.querySelector('[data-slot="empty"]')).not.toBeNull();
  });

  it("shows a load failure as a coss error Alert", async () => {
    const user = userEvent.setup();
    alertsState.fail = true;
    renderCenter();
    await user.click(screen.getByRole("button", { name: "Notifications" }));
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveAttribute("data-slot", "alert");
    expect(alert).toHaveTextContent("Failed to load notifications.");
  });
});
