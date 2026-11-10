import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vite-plus/test";
import { AIChatPanel } from "./AIChatPanel";

vi.mock("@/lib/server-fns/ai", () => ({
  queryAiServerFn: vi.fn(() => Promise.resolve({ session_id: "s-1", content: "Hi there" })),
}));

describe("AIChatPanel clear confirmation", () => {
  it("asks in an AlertDialog and clears the conversation on confirm", async () => {
    const user = userEvent.setup();
    render(<AIChatPanel />);

    await user.type(screen.getByLabelText("Message input"), "Hello");
    await user.click(screen.getByRole("button", { name: "Send message" }));
    expect(await screen.findByText("Hi there")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Clear" }));

    const confirm = await screen.findByRole("alertdialog", { name: "Clear conversation?" });
    const action = within(confirm).getByRole("button", { name: "Clear conversation" });
    expect(action.closest('[data-slot="alert-dialog-footer"]')).not.toBeNull();

    await user.click(action);
    expect(screen.queryByText("Hi there")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Clear" })).not.toBeInTheDocument();
  });
});

describe("AIChatPanel coss composition", () => {
  it("offers prompt templates as keyboard-reachable coss Buttons that fill the input", async () => {
    const user = userEvent.setup();
    render(<AIChatPanel />);

    const template = screen.getByRole("button", { name: "Bed occupancy" });
    expect(template).toHaveAttribute("data-slot", "button");

    template.focus();
    await user.keyboard("{Enter}");
    expect(screen.getByLabelText("Message input")).toHaveValue(
      "What is the current bed occupancy rate across all wards?",
    );
  });

  it("shows the assistant with a coss Avatar", () => {
    render(<AIChatPanel />);

    const greeting = screen.getByText("Hello! I'm your AI assistant. How can I help you today?");
    const row = greeting.parentElement!;
    expect(row.querySelector('[data-slot="avatar"]')).not.toBeNull();
  });

  it("shows a failed request in a coss error Alert with a Retry action", async () => {
    const { queryAiServerFn } = await import("@/lib/server-fns/ai");
    vi.mocked(queryAiServerFn).mockRejectedValueOnce(new Error("AI service unavailable"));
    const user = userEvent.setup();
    render(<AIChatPanel />);

    await user.type(screen.getByLabelText("Message input"), "Hello");
    await user.click(screen.getByRole("button", { name: "Send message" }));

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveAttribute("data-slot", "alert");
    expect(alert).toHaveTextContent("AI service unavailable");
    const retry = within(alert).getByRole("button", { name: "Retry" });
    expect(retry.closest('[data-slot="alert-action"]')).not.toBeNull();

    await user.click(retry);
    expect(await screen.findByText("Hi there")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
