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
